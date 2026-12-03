const registrationForm = document.querySelector("#registrationForm");
const formMessage = document.querySelector("#formMessage");

registrationForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!registrationForm.checkValidity()) {
    registrationForm.reportValidity();
    return;
  }

  const formData = new FormData(registrationForm);
  const attendee = Object.fromEntries(formData.entries());

  // Demo behaviour: show a confirmation without sending data to a server.
  formMessage.textContent = `Thanks, ${attendee.fullName}! Your interest in ${attendee.event} has been recorded on this page.`;
  registrationForm.reset();
});

registrationForm.addEventListener("reset", () => {
  formMessage.textContent = "";
});
