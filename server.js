require("dotenv").config();
const express = require("express");
const path = require("path");
const { Pool } = require("pg");

const app = express();
app.use(express.json({ limit: "30kb" }));
app.use(express.static(path.join(__dirname, "public")));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS appointments (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      phone VARCHAR(30) NOT NULL,
      service VARCHAR(100) NOT NULL,
      appointment_date DATE NOT NULL,
      appointment_time VARCHAR(10) NOT NULL,
      notes TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
}

app.get("/api/health", async (_req, res) => {
  try { await pool.query("SELECT 1"); res.json({ status: "ok", database: "connected" }); }
  catch { res.status(500).json({ status: "error", database: "unavailable" }); }
});

app.post("/api/appointments", async (req, res) => {
  const { name, phone, service, date, time, notes = "" } = req.body || {};
  if (![name, phone, service, date, time].every(v => typeof v === "string" && v.trim())) {
    return res.status(400).json({ error: "Preencha nome, telefone, serviço, data e horário." });
  }
  if (name.length > 100 || phone.length > 30 || notes.length > 1000) {
    return res.status(400).json({ error: "Confira os limites dos campos." });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return res.status(400).json({ error: "Data inválida." });
  try {
    const result = await pool.query(
      `INSERT INTO appointments (name, phone, service, appointment_date, appointment_time, notes)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [name.trim(), phone.trim(), service.trim(), date, time, notes.trim()]
    );
    res.status(201).json({ ok: true, id: result.rows[0].id, message: "Solicitação recebida! Entraremos em contato para confirmar." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Não foi possível salvar. Tente novamente." });
  }
});

app.post("/api/messages", async (req, res) => {
  const { name, email, message } = req.body || {};
  if (![name, email, message].every(v => typeof v === "string" && v.trim()))
    return res.status(400).json({ error: "Preencha todos os campos." });
  if (name.length > 100 || email.length > 150 || message.length > 2000)
    return res.status(400).json({ error: "Texto muito longo." });
  try {
    await pool.query("INSERT INTO messages (name,email,message) VALUES ($1,$2,$3)",
      [name.trim(), email.trim(), message.trim()]);
    res.status(201).json({ ok: true, message: "Mensagem enviada com sucesso." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Falha ao enviar mensagem." });
  }
});

// Painel demonstrativo protegido por ADMIN_KEY. Não publique a chave no frontend.
app.get("/api/admin/appointments", async (req, res) => {
  if (!process.env.ADMIN_KEY || req.headers["x-admin-key"] !== process.env.ADMIN_KEY)
    return res.status(401).json({ error: "Não autorizado." });
  try {
    const result = await pool.query("SELECT * FROM appointments ORDER BY created_at DESC LIMIT 100");
    res.json(result.rows);
  } catch { res.status(500).json({ error: "Erro ao consultar agendamentos." }); }
});

const port = process.env.PORT || 3000;
initDb().then(() => app.listen(port, () => console.log(`Atelier Capilar rodando na porta ${port}`)))
  .catch(err => { console.error("Falha ao iniciar banco de dados:", err); process.exit(1); });
