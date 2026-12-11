const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

function showMessage(text, type) {
  const box = document.getElementById("formMessage");
  box.textContent = text;
  box.className = `message ${type}`;
}

if (loginForm) loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  const submit = loginForm.querySelector("button");
  submit.disabled = true;
  try {
    const data = Object.fromEntries(new FormData(loginForm));
    const result = await api("/api/auth/login", { method: "POST", body: JSON.stringify(data) });
    localStorage.setItem("campusToken", result.token);
    localStorage.setItem("campusUser", JSON.stringify(result.user));
    window.location.href = "/dashboard.html";
  } catch (error) { showMessage(error.message, "error"); submit.disabled = false; }
});

if (signupForm) signupForm.addEventListener("submit", async event => {
  event.preventDefault();
  const submit = signupForm.querySelector("button");
  submit.disabled = true;
  try {
    const data = Object.fromEntries(new FormData(signupForm));
    data.studyYear = Number(data.studyYear);
    await api("/api/auth/register", { method: "POST", body: JSON.stringify(data) });
    showMessage("Account created. It is pending admin approval.", "success");
    signupForm.reset();
  } catch (error) { showMessage(error.message, "error"); }
  submit.disabled = false;
});
