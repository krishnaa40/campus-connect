requireAuth();
document.getElementById("topbar").innerHTML = topbar("Profile");
document.getElementById("sidebar").innerHTML = shellNav("profile");
loadNotificationDot();

async function loadProfile() {
  try {
    const user = await api("/api/users/me");
    const form = document.getElementById("profileForm");
    for (const key of ["name","branch","studyYear","bio"]) form.elements[key].value = user[key] || "";
    form.elements.skills.value = (user.skills || []).join(", ");
  } catch (error) { showProfileMessage(error.message, "error"); }
}
function showProfileMessage(text, type) { const box = document.getElementById("profileMessage"); box.textContent = text; box.className = `message ${type}`; }
document.getElementById("profileForm").addEventListener("submit", async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));
  data.studyYear = Number(data.studyYear);
  try { await api("/api/users/me", { method: "PATCH", body: JSON.stringify(data) }); showProfileMessage("Profile saved.", "success"); }
  catch (error) { showProfileMessage(error.message, "error"); }
});
loadProfile();
