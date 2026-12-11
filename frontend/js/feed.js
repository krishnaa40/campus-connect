requireAuth();
document.getElementById("topbar").innerHTML = topbar("Feed");
document.getElementById("sidebar").innerHTML = shellNav("dashboard");
loadNotificationDot();

async function loadProfileMini() {
  try {
    const user = await api("/api/users/me");
    document.getElementById("miniProfile").innerHTML = `<div class="avatar">${escapeHtml((user.name || "S")[0]).toUpperCase()}</div><h3>${escapeHtml(user.name)}</h3><p>${escapeHtml(user.branch)} · Year ${escapeHtml(user.studyYear)}</p><div class="skill-list">${(user.skills || []).map(s => `<span>${escapeHtml(s)}</span>`).join("")}</div>${user.verificationStatus !== "approved" ? '<p class="status pending">Pending approval</p>' : ""}`;
  } catch (error) {}
}

async function loadFeed() {
  try {
    const data = await api("/api/posts");
    document.getElementById("feed").innerHTML = data.posts.map(post => {
      const comments = data.comments.filter(c => c.post === post._id);
      const liked = post.likes.some(id => id === currentUser?.id);
      return `<article class="card post" data-post="${post._id}">
        <div class="post-header"><div class="post-author"><div class="avatar">${escapeHtml(post.author.name[0])}</div><div><strong>${escapeHtml(post.author.name)}</strong><small>${escapeHtml(post.author.branch)} · ${new Date(post.createdAt).toLocaleString()}</small></div></div><button class="icon-btn" title="Report post" onclick="reportPost('${post._id}')">⋯</button></div>
        ${post.text ? `<p class="post-text">${escapeHtml(post.text)}</p>` : ""}${post.imageUrl ? `<img class="post-image" src="${escapeHtml(post.imageUrl)}" alt="Post image">` : ""}
        <div class="post-actions"><button onclick="toggleLike('${post._id}')">${liked ? "♥" : "♡"} <span>${post.likes.length}</span></button></div>
        <div class="comments">${comments.map(c => `<div class="comment"><strong>${escapeHtml(c.author.name)}</strong><span>${escapeHtml(c.text)}</span></div>`).join("")}<form class="comment-form" onsubmit="commentPost(event,'${post._id}')"><input name="text" maxlength="1000" placeholder="Write a comment..." required><button class="btn btn-small" type="submit">Send</button></form></div>
      </article>`;
    }).join("") || '<div class="card" style="padding:20px">No posts yet. Start the conversation.</div>';
  } catch (error) {
    document.getElementById("feed").innerHTML = `<div class="card" style="padding:20px">${escapeHtml(error.message)}</div>`;
  }
}

document.getElementById("postForm").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector("button");
  submit.disabled = true;
  try {
    const body = new FormData(form);
    await api("/api/posts", { method: "POST", body });
    form.reset();
    await loadFeed();
  } catch (error) {
    const box = document.getElementById("feedMessage");
    box.textContent = error.message; box.className = "message error";
  }
  submit.disabled = false;
});

async function toggleLike(id) { try { await api(`/api/posts/${id}/like`, { method: "POST", body: "{}" }); await loadFeed(); } catch (e) { alert(e.message); } }
async function commentPost(event, id) { event.preventDefault(); const input = event.currentTarget.elements.text; try { await api(`/api/posts/${id}/comments`, { method: "POST", body: JSON.stringify({ text: input.value }) }); await loadFeed(); } catch (e) { alert(e.message); } }
async function reportPost(id) { const reason = prompt("Why are you reporting this post?"); if (!reason) return; try { await api(`/api/posts/${id}/report`, { method: "POST", body: JSON.stringify({ reason }) }); alert("Report submitted"); } catch (e) { alert(e.message); } }

loadProfileMini();
loadFeed();
