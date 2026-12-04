const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector("#nav");
menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
document.querySelector("#year").textContent = new Date().getFullYear();

const dateInput = document.querySelector('input[name="date"]');
dateInput.min = new Date().toISOString().slice(0, 10);

async function sendForm(form, endpoint, messageEl, transform) {
  const button = form.querySelector('button[type="submit"]');
  const original = button.textContent;
  button.disabled = true;
  button.textContent = "Enviando...";
  messageEl.textContent = "";
  try {
    const payload = transform(Object.fromEntries(new FormData(form).entries()));
    const response = await fetch(endpoint, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Não foi possível enviar.");
    messageEl.textContent = data.message;
    form.reset();
    if (form.id === "booking-form") dateInput.min = new Date().toISOString().slice(0, 10);
  } catch (error) {
    messageEl.textContent = error.message || "Erro de conexão. Tente novamente.";
  } finally {
    button.disabled = false;
    button.textContent = original;
  }
}
document.querySelector("#booking-form").addEventListener("submit", e => {
  e.preventDefault();
  sendForm(e.currentTarget, "/api/appointments", document.querySelector("#booking-message"), x => x);
});
document.querySelector("#contact-form").addEventListener("submit", e => {
  e.preventDefault();
  sendForm(e.currentTarget, "/api/messages", document.querySelector("#contact-message"), x => x);
});
