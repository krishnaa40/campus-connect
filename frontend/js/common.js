window.API_BASE = "";
window.token = localStorage.getItem("campusToken");
window.currentUser = JSON.parse(localStorage.getItem("campusUser") || "null");

async function api(path, options = {}) {
  const headers = options.headers ? { ...options.headers } : {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
  const response = await fetch(API_BASE + path, { ...options, headers });
  let data = {};
  try { data = await response.json(); } catch (_) {}
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}

function requireAuth() {
  if (!token) { window.location.hash = "login"; return false; }
  return true;
}

function logout() {
  localStorage.removeItem("campusToken");
  localStorage.removeItem("campusUser");
  window.location.hash = "login";
}

function shellNav(active) {
  return `<aside class="sidebar">
    <a class="${active === "dashboard" ? "active" : ""}" href="#dashboard">🏠 Feed</a>
    <a class="${active === "profile" ? "active" : ""}" href="#profile">👤 Profile</a>
    <a class="${active === "connections" ? "active" : ""}" href="#connections">👥 Connections</a>
    <a class="${active === "messages" ? "active" : ""}" href="#messages">💬 Messages</a>
    <a class="${active === "projects" ? "active" : ""}" href="#projects">🧩 Projects</a>
    <a class="${active === "internships" ? "active" : ""}" href="#internships">💼 Internships</a>
    ${currentUser?.role === "admin" ? `<a class="${active === "admin" ? "active" : ""}" href="#admin">🛡️ Admin</a>` : ""}
  </aside>`;
}

function topbar(title) {
  return `<header class="topbar"><a class="brand" href="#dashboard">Campus<span>Connect</span></a><div class="topbar-actions"><button class="icon-btn" id="notificationBtn" title="Notifications">🔔<span id="notificationDot" class="badge-dot hidden"></span></button><button class="btn btn-small" onclick="logout()">Logout</button></div></header>`;
}

async function loadNotificationDot() {
  if (!token) return;
  try {
    const items = await api("/api/notifications");
    if (items.some(item => !item.read)) document.getElementById("notificationDot")?.classList.remove("hidden");
    document.getElementById("notificationBtn")?.addEventListener("click", async () => {
      try {
        const latest = await api("/api/notifications");
        const lines = latest.slice(0, 8).map(item => item.message).join("\n");
        alert(lines || "No notifications yet");
        await Promise.all(latest.filter(item => !item.read).map(item => api(`/api/notifications/${item._id}/read`, { method: "PATCH", body: "{}" })));
        document.getElementById("notificationDot")?.classList.add("hidden");
      } catch (error) { alert(error.message); }
    });
  } catch (_) {}
}
