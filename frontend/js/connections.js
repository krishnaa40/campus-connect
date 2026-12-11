requireAuth();
document.getElementById("topbar").innerHTML = topbar("Connections");
document.getElementById("sidebar").innerHTML = shellNav("connections");
loadNotificationDot();

function showConnectionMessage(text, type) { const box=document.getElementById("connectionMessage"); box.textContent=text; box.className=`message ${type}`; }
async function loadPeople(query="") {
  try {
    const data=await api(`/api/users?q=${encodeURIComponent(query)}&page=1&limit=20`);
    document.getElementById("peopleGrid").innerHTML=data.users.map(user=>`<article class="card person-card"><div class="avatar">${escapeHtml(user.name[0])}</div><h3>${escapeHtml(user.name)}</h3><p>${escapeHtml(user.branch)} · Year ${escapeHtml(user.studyYear)}</p><p>${escapeHtml((user.skills||[]).slice(0,4).join(", "))}</p><button class="btn btn-small" onclick="sendRequest('${user._id}')">Connect</button></article>`).join("")||'<p class="muted">No students found.</p>';
  } catch(error){showConnectionMessage(error.message,"error")}
}
async function sendRequest(userId){try{await api(`/api/connections/${userId}`,{method:"POST",body:"{}"});showConnectionMessage("Connection request sent.","success");await loadConnections()}catch(error){showConnectionMessage(error.message,"error")}}
async function respond(connectionId,status){try{await api(`/api/connections/${connectionId}`,{method:"PATCH",body:JSON.stringify({status})});showConnectionMessage(`Request ${status}.`,"success");await loadConnections()}catch(error){showConnectionMessage(error.message,"error")}}
async function loadConnections(){
  try{
    const data=await api("/api/connections");
    document.getElementById("connectionsList").innerHTML=data.map(c=>{const other=c.requester._id===currentUser.id?c.receiver:c.requester;const mine=c.requester._id===currentUser.id;return`<div class="list-item"><strong>${escapeHtml(other.name)}</strong> · <span class="status ${c.status==="accepted"?"approved":"pending"}">${escapeHtml(c.status)}</span>${c.status==="pending"&&!mine?`<div class="connection-actions"><button class="btn btn-small" onclick="respond('${c._id}','accepted')">Accept</button><button class="btn ghost btn-small" onclick="respond('${c._id}','rejected')">Reject</button></div>`:""}${c.status==="accepted"?`<a class="btn btn-small" style="margin-left:10px" href="/messages.html?user=${other._id}">Message</a>`:""}</div>`}).join("")||'<div class="list-item muted">No connections yet.</div>';
  }catch(error){showConnectionMessage(error.message,"error")}
}
document.getElementById("searchBtn").addEventListener("click",()=>loadPeople(document.getElementById("searchInput").value));
document.getElementById("searchInput").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();loadPeople(e.currentTarget.value)}});
loadPeople();loadConnections();
