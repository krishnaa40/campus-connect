const app = document.getElementById("app");
let socket = null;
let activeChat = null;

function setHash(hash) { location.hash = hash; }
function formMessage(id, text, type = "error") { const box=document.getElementById(id); if(!box)return; box.textContent=text; box.className=`message ${type}`; }
function landingView() {
  app.innerHTML = `<nav class="site-nav"><a class="brand" href="#home">Campus<span>Connect</span></a><div class="nav-actions"><a href="#login" class="btn btn-outline">Sign in</a><a href="#signup" class="btn">Join now</a></div></nav>
  <main class="landing"><section class="hero"><div class="eyebrow">Professional student community</div><h1>Your campus.<br><span>Your career network.</span></h1><p>Connect with classmates and alumni, share projects, join communities, discover opportunities and grow together.</p><div class="hero-actions"><a class="btn btn-large" href="#signup">Join Campus Connect</a><a class="btn btn-outline btn-large" href="#login">Sign in</a></div></section>
  <section class="hero-card"><div class="preview-profile"><div class="avatar">AK</div><div><strong>Aarav Kumar</strong><small>Computer Science · Open to work</small></div></div><div class="preview-post"><strong>Looking for a hackathon team!</strong><p>Building an AI project with React and Node.js. Find teammates, learn and ship together.</p><div class="preview-tags"><span>React</span><span>AI</span><span>Hackathon</span></div></div><div class="preview-stats"><div><strong>250+</strong><small>Students</small></div><div><strong>80+</strong><small>Projects</small></div><div><strong>35</strong><small>Opportunities</small></div></div></section></main>`;
}

function authView(mode) {
  const signup = mode === "signup";
  app.innerHTML = `<main class="auth-page"><form id="authForm" class="auth-card"><a class="brand" href="#home">Campus<span>Connect</span></a><div class="form-heading"><h1>${signup ? "Join Campus Connect" : "Welcome back"}</h1><p>${signup ? "Create your professional college profile." : "Sign in to your campus network."}</p></div><div id="authMessage" class="message hidden"></div>
  ${signup ? `<label>Full name<input name="name" maxlength="80" required></label>` : ""}
  <label>College email<input type="email" name="email" autocomplete="email" required></label>
  ${signup ? `<div class="form-grid"><label>Branch / course<input name="branch" maxlength="80" required></label><label>Study year<input type="number" name="studyYear" min="1" max="8" required></label></div>` : ""}
  <label>Password<input type="password" name="password" minlength="${signup ? "8" : "1"}" autocomplete="${signup ? "new-password" : "current-password"}" required>${signup ? "<small>Minimum 8 characters</small>" : ""}</label>
  <button class="btn btn-full" type="submit">${signup ? "Create account" : "Sign in"}</button><p class="form-foot">${signup ? 'Already a member? <a href="#login">Sign in</a>' : 'New here? <a href="#signup">Join now</a>'}</p></form></main>`;

  document.getElementById("authForm").addEventListener("submit", async event => {
    event.preventDefault();
    const submit=event.currentTarget.querySelector("button");
    submit.disabled=true;
    try {
      const data=Object.fromEntries(new FormData(event.currentTarget));
      if(signup)data.studyYear=Number(data.studyYear);
      const result=await api(`/api/auth/${signup?"register":"login"}`,{method:"POST",body:JSON.stringify(data)});
      if(signup){formMessage("authMessage","Account created. Awaiting admin approval.","success");event.currentTarget.reset();}
      else{localStorage.setItem("campusToken",result.token);localStorage.setItem("campusUser",JSON.stringify(result.user));window.token=result.token;window.currentUser=result.user;setHash("home");}
    } catch(error){formMessage("authMessage",error.message,"error");}
    submit.disabled=false;
  });
}

function topbar(active="") {
  return `<header class="app-topbar"><div class="topbar-inner"><a class="brand" href="#home">Campus<span>Connect</span></a><div class="topbar-search"><input id="globalSearch" placeholder="Search" onkeydown="if(event.key==='Enter')globalExploreSearch(this.value)"></div><div class="topbar-actions">
    <a class="topbar-action ${active==="home"?"active":""}" href="#home">⌂<span>Home</span></a><a class="topbar-action ${active==="network"?"active":""}" href="#network">♧<span>Network</span></a><a class="topbar-action ${active==="jobs"?"active":""}" href="#jobs">▣<span>Jobs</span></a><a class="topbar-action ${active==="messages"?"active":""}" href="#messages">◇<span>Messaging</span></a><a class="topbar-action ${active==="notifications"?"active":""}" href="#notifications">♢<span>Notifications</span></a>
  </div></div></header>`;
}
function leftMenu(active) {
  const items=[["home","⌂","Home"],["profile","👤","My Profile"],["network","♧","My Network"],["messages","◇","Messages"],["notifications","♢","Notifications"],["explore","⌕","Explore"],["jobs","▣","Jobs & Internships"],["groups","♚","Groups"],["events","▦","Events"],["resources","▤","Resources"],["achievements","★","Achievements"],["settings","⚙","Settings"]];
  if(currentUser?.role==="admin")items.push(["admin","🛡","Admin"]);
  return `<div class="card left-menu">${items.map(([key,icon,label])=>`<a class="${active===key?"active":""}" href="#${key}">${icon} ${label}</a>`).join("")}</div>`;
}
function shell(active,main,right="") {
  app.innerHTML=`<div class="app-shell">${topbar(active)}<div class="app-layout"><aside class="left-column"><div class="sticky-side" id="leftProfile"></div>${leftMenu(active)}</aside><main class="main-column">${main}</main><aside class="right-column"><div class="sticky-side">${right||defaultRightbar()}</div></aside></div></div>`;
  loadLeftProfile();
  loadNotificationDot();
}
async function loadLeftProfile(){
  try{const u=await api("/api/users/me");document.getElementById("leftProfile").innerHTML=`<div class="card"><div class="profile-cover"></div><div class="profile-summary"><div class="avatar">${escapeHtml(u.name?.[0]||"S")}</div><h3>${escapeHtml(u.name)}</h3><p>${escapeHtml(u.headline||u.branch||"Campus student")}</p><p>${escapeHtml(u.college||"Your college")}</p></div><div class="profile-stat-row"><span>Connections</span><strong id="connectionCount">—</strong></div><div class="profile-stat-row"><span>Profile views</span><strong>Private</strong></div></div>`;api("/api/connections").then(cs=>{const el=document.getElementById("connectionCount");if(el)el.textContent=cs.filter(c=>c.status==="accepted").length}).catch(()=>{});}catch(_){}
}
function defaultRightbar(){
  return `<div class="card widget"><h3>Trending hashtags</h3><div class="hashtags"><span>#Hackathon</span><span>#CampusJobs</span><span>#Placements</span><span>#OpenSource</span></div></div><div class="card widget"><h3>College communities</h3><div class="widget-row"><div class="avatar small">CS</div><div><strong>Computer Science</strong><small>1.2k members</small></div></div><div class="widget-row"><div class="avatar small">AL</div><div><strong>Alumni Network</strong><small>860 members</small></div></div></div>`;
}

async function homeView(){
  if(!requireAuth())return;
  shell("home",`<section class="card composer"><form id="postForm"><div class="composer-main"><div class="avatar small">${escapeHtml(currentUser?.name?.[0]||"S")}</div><textarea name="text" maxlength="3000" placeholder="Start a post"></textarea></div><div class="composer-actions"><label class="composer-action">📷 Photo<input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/gif" hidden></label><button type="button" class="composer-action" onclick="setHash('resources')">📄 Document</button><button type="button" class="composer-action" onclick="setHash('events')">▦ Event</button><button class="composer-action" type="submit">Post</button></div></form></section><div id="feedMessage" class="message hidden"></div><section id="feed"></section>`);
  document.getElementById("postForm").addEventListener("submit",createPost);
  await loadFeed();
}
async function createPost(event){
  event.preventDefault();
  try{await api("/api/posts",{method:"POST",body:new FormData(event.currentTarget)});event.currentTarget.reset();await loadFeed();}
  catch(error){formMessage("feedMessage",error.message);}
}
async function loadFeed(){
  try{
    const data=await api("/api/posts");
    document.getElementById("feed").innerHTML=data.posts.map(post=>{
      const comments=data.comments.filter(c=>c.post===post._id);
      return `<article class="card post"><div class="post-header"><div class="post-author"><div class="avatar small">${escapeHtml(post.author.name?.[0]||"S")}</div><div><strong>${escapeHtml(post.author.name)}</strong><small>${escapeHtml(post.author.headline||post.author.branch||"Student")} · ${new Date(post.createdAt).toLocaleString()}</small></div></div><button class="composer-action" onclick="reportPost('${post._id}')">⋯</button></div>${post.text?`<p class="post-text">${escapeHtml(post.text)}</p>`:""}${post.imageUrl?`<img class="post-image" src="${escapeHtml(post.imageUrl)}" alt="Post image">`:""}<div class="post-actions"><button onclick="toggleLike('${post._id}')">♡ ${post.likes.length}</button><button onclick="focusComment('${post._id}')">Comment</button><button onclick="savePost('${post._id}')">Save</button></div><div class="comments">${comments.map(c=>`<div class="comment"><div class="avatar small">${escapeHtml(c.author.name?.[0]||"S")}</div><div><strong>${escapeHtml(c.author.name)}</strong>${escapeHtml(c.text)}</div></div>`).join("")}<form id="comment-${post._id}" class="comment-form" onsubmit="commentPost(event,'${post._id}')"><input name="text" maxlength="1000" placeholder="Add a comment" required><button type="submit">Post</button></form></div></article>`;
    }).join("")||`<div class="card" style="padding:18px">No posts yet. Share the first update with your campus.</div>`;
  }catch(error){document.getElementById("feed").innerHTML=`<div class="card" style="padding:18px">${escapeHtml(error.message)}</div>`;}
}
function focusComment(id){document.querySelector(`#comment-${id} input`)?.focus();}
async function toggleLike(id){try{await api(`/api/posts/${id}/like`,{method:"POST",body:"{}"});await loadFeed()}catch(e){alert(e.message)}}
async function commentPost(event,id){event.preventDefault();try{await api(`/api/posts/${id}/comments`,{method:"POST",body:JSON.stringify({text:event.currentTarget.elements.text.value})});await loadFeed()}catch(e){alert(e.message)}}
async function reportPost(id){const reason=prompt("Why are you reporting this post?");if(!reason)return;try{await api(`/api/posts/${id}/report`,{method:"POST",body:JSON.stringify({reason})});alert("Report submitted")}catch(e){alert(e.message)}}
function savePost(id){alert("Post saved for this session.");}

async function profileView(){
  if(!requireAuth())return;
  try{
    const u=await api("/api/users/me");
    shell("profile",`<section class="card"><div class="profile-page-cover"></div><div class="profile-page-body"><div class="avatar large">${escapeHtml(u.name?.[0]||"S")}</div><h1>${escapeHtml(u.name)}</h1><p>${escapeHtml(u.headline||u.branch||"Student")}</p><p>${escapeHtml(u.college||"College not added")} · ${escapeHtml(u.course||u.branch||"Course not added")}</p><div class="profile-actions"><a class="btn" href="#settings">Edit profile</a><button class="btn btn-outline" onclick="print()">Resume</button></div></div></section><section class="card" style="padding:18px"><h2>Skills</h2><div class="skill-list">${(u.skills||[]).map(s=>`<span class="skill-pill">${escapeHtml(s)}</span>`).join("")||'<span class="muted">No skills added</span>'}</div></section><section class="card" style="padding:18px"><h2>About</h2><p>${escapeHtml(u.bio||"No bio added yet.")}</p></section>`);
  }catch(error){shell("profile",`<div class="card" style="padding:18px">${escapeHtml(error.message)}</div>`);}
}

async function networkView(){
  if(!requireAuth())return;
  shell("network",`<div class="section-head"><h1>My Network</h1></div><div class="search-row"><input id="networkSearch" placeholder="Search people, branches or skills"><button class="btn" onclick="loadPeople(document.getElementById('networkSearch').value)">Search</button></div><div id="networkMessage" class="message hidden"></div><h3>People you may know</h3><div id="peopleGrid" class="user-grid"></div><h3>Connections and requests</h3><div id="connectionsList" class="card"></div>`);
  await loadPeople();await loadConnections();
}
async function loadPeople(q=""){
  try{const d=await api(`/api/users?q=${encodeURIComponent(q)}&page=1&limit=20`);document.getElementById("peopleGrid").innerHTML=d.users.map(u=>`<article class="card person-card"><div class="avatar">${escapeHtml(u.name?.[0]||"S")}</div><h3>${escapeHtml(u.name)}</h3><p>${escapeHtml(u.headline||u.branch||"Student")}</p><p>${escapeHtml((u.skills||[]).slice(0,4).join(" · "))}</p><button class="btn btn-outline btn-small" onclick="sendRequest('${u._id}')">Connect</button></article>`).join("")||'<p class="muted">No people found.</p>';}catch(e){formMessage("networkMessage",e.message);}
}
async function sendRequest(id){try{await api(`/api/connections/${id}`,{method:"POST",body:"{}"});formMessage("networkMessage","Connection request sent.","success");await loadConnections()}catch(e){formMessage("networkMessage",e.message)}}
async function respondConnection(id,status){try{await api(`/api/connections/${id}`,{method:"PATCH",body:JSON.stringify({status})});await loadConnections()}catch(e){formMessage("networkMessage",e.message)}}
async function loadConnections(){
  try{const d=await api("/api/connections");document.getElementById("connectionsList").innerHTML=d.map(c=>{const mine=c.requester._id===currentUser.id;const other=mine?c.receiver:c.requester;return`<div class="list-item"><strong>${escapeHtml(other.name)}</strong> · <span class="muted">${escapeHtml(c.status)}</span>${c.status==="pending"&&!mine?` <span class="connection-actions"><button class="btn btn-small" onclick="respondConnection('${c._id}','accepted')">Accept</button><button class="btn btn-outline btn-small" onclick="respondConnection('${c._id}','rejected')">Ignore</button></span>`:""}${c.status==="accepted"?` <a class="btn btn-outline btn-small" href="#messages/${other._id}">Message</a>`:""}</div>`}).join("")||'<div class="list-item muted">No connections yet.</div>';}catch(e){formMessage("networkMessage",e.message);}
}

async function notificationsView(){
  if(!requireAuth())return;
  try{const d=await api("/api/notifications");shell("notifications",`<div class="section-head"><h1>Notifications</h1><button class="btn btn-outline btn-small" onclick="markAllRead()">Mark all read</button></div><div class="card">${d.map(n=>`<div class="list-item">${n.read?"":"<strong>• </strong>"}${escapeHtml(n.message)}<br><small class="muted">${new Date(n.createdAt).toLocaleString()}</small></div>`).join("")||'<div class="list-item muted">No notifications yet.</div>'}</div>`);}catch(e){shell("notifications",`<div class="card" style="padding:18px">${escapeHtml(e.message)}</div>`);}
}
async function markAllRead(){try{const d=await api("/api/notifications");await Promise.all(d.filter(n=>!n.read).map(n=>api(`/api/notifications/${n._id}/read`,{method:"PATCH",body:"{}"})));await notificationsView()}catch(e){alert(e.message)}}

async function jobsView(){
  if(!requireAuth())return;
  shell("jobs",`<div class="section-head"><h1>Jobs & Internships</h1></div><form id="internshipForm" class="card" style="padding:16px"><div class="form-grid"><label>Role<input name="title" required></label><label>Company<input name="company" required></label></div><label>Description<textarea name="description" required></textarea></label><div class="form-grid"><label>Location<input name="location"></label><label>Deadline<input name="deadline" type="date"></label></div><label>Apply URL<input name="applyUrl" type="url"></label><button class="btn">Post opportunity</button></form><div id="jobsMessage" class="message hidden"></div><section id="internshipList"></section>`);
  document.getElementById("internshipForm").onsubmit=async e=>{e.preventDefault();try{await api("/api/internships",{method:"POST",body:JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))});e.currentTarget.reset();formMessage("jobsMessage","Opportunity posted.","success");await loadInternships()}catch(x){formMessage("jobsMessage",x.message)}};await loadInternships();
}
async function loadInternships(){try{const d=await api("/api/internships");document.getElementById("internshipList").innerHTML=d.map(i=>`<article class="card list-item"><h3>${escapeHtml(i.title)} · ${escapeHtml(i.company)}</h3><p>${escapeHtml(i.description)}</p><p class="muted">${escapeHtml(i.location||"Remote")}${i.deadline?` · Deadline ${new Date(i.deadline).toLocaleDateString()}`:""}</p>${i.applyUrl?`<a class="btn btn-small" href="${escapeHtml(i.applyUrl)}" target="_blank" rel="noopener">Apply</a>`:""}</article>`).join("")||'<div class="card" style="padding:16px">No opportunities posted.</div>'}catch(e){formMessage("jobsMessage",e.message)}}

async function groupsView(){
  if(!requireAuth())return;
  shell("groups",`<div class="section-head"><h1>Groups & Communities</h1></div><form id="groupForm" class="card" style="padding:16px"><div class="form-grid"><label>Community name<input name="name" required></label><label>Department<input name="department"></label></div><label>Description<textarea name="description" required></textarea></label><label>Visibility<select name="privacy"><option value="public">Public</option><option value="private">Private</option></select></label><button class="btn">Create community</button></form><div id="groupMessage" class="message hidden"></div><section id="groupList"></section>`);
  document.getElementById("groupForm").onsubmit=async e=>{e.preventDefault();try{await api("/api/groups",{method:"POST",body:JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))});e.currentTarget.reset();formMessage("groupMessage","Community created.","success");await loadGroups()}catch(x){formMessage("groupMessage",x.message)}};await loadGroups();
}
async function loadGroups(){try{const d=await api("/api/groups");document.getElementById("groupList").innerHTML=d.map(g=>`<article class="card list-item"><h3>${escapeHtml(g.name)}</h3><p>${escapeHtml(g.description)}</p><p class="muted">${escapeHtml(g.department||"College community")} · ${escapeHtml(g.privacy)}</p><button class="btn btn-outline btn-small" onclick="joinGroup('${g._id}')">Join</button></article>`).join("")||'<div class="card" style="padding:16px">No communities yet.</div>'}catch(e){formMessage("groupMessage",e.message)}}
async function joinGroup(id){try{await api(`/api/groups/${id}/join`,{method:"POST",body:"{}"});formMessage("groupMessage","Joined community.","success");await loadGroups()}catch(e){formMessage("groupMessage",e.message)}}

async function eventsView(){
  if(!requireAuth())return;
  shell("events",`<div class="section-head"><h1>Events</h1></div><form id="eventForm" class="card" style="padding:16px"><div class="form-grid"><label>Event title<input name="title" required></label><label>Type<select name="type"><option value="workshop">Workshop</option><option value="hackathon">Hackathon</option><option value="competition">Competition</option><option value="seminar">Seminar</option><option value="webinar">Webinar</option><option value="festival">Festival</option><option value="other">Other</option></select></label></div><label>Description<textarea name="description" required></textarea></label><div class="form-grid"><label>Location<input name="location"></label><label>Start date & time<input name="startAt" type="datetime-local" required></label></div><button class="btn">Create event</button></form><div id="eventMessage" class="message hidden"></div><section id="eventList"></section>`);
  document.getElementById("eventForm").onsubmit=async e=>{e.preventDefault();try{await api("/api/events",{method:"POST",body:JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))});e.currentTarget.reset();formMessage("eventMessage","Event created.","success");await loadEvents()}catch(x){formMessage("eventMessage",x.message)}};await loadEvents();
}
async function loadEvents(){try{const d=await api("/api/events");document.getElementById("eventList").innerHTML=d.map(e=>`<article class="card list-item"><h3>${escapeHtml(e.title)}</h3><p>${escapeHtml(e.description)}</p><p class="muted">${escapeHtml(e.location||"Campus")} · ${new Date(e.startAt).toLocaleString()}</p><button class="btn btn-small" onclick="registerEvent('${e._id}')">Register</button></article>`).join("")||'<div class="card" style="padding:16px">No upcoming events.</div>'}catch(e){formMessage("eventMessage",e.message)}}
async function registerEvent(id){try{await api(`/api/events/${id}/register`,{method:"POST",body:"{}"});formMessage("eventMessage","Registered for event.","success");await loadEvents()}catch(e){formMessage("eventMessage",e.message)}}

async function resourcesView(){
  if(!requireAuth())return;
  shell("resources",`<div class="section-head"><h1>Learning Resources</h1></div><form id="resourceForm" class="card" style="padding:16px"><div class="form-grid"><label>Title<input name="title" required></label><label>Type<select name="type"><option>notes</option><option>pdf</option><option>tutorial</option><option>article</option><option>course</option></select></label></div><label>Description<textarea name="description"></textarea></label><label>External URL<input name="externalUrl" type="url"></label><button class="btn">Share resource</button></form><div id="resourceMessage" class="message hidden"></div><section id="resourceList"></section>`);
  document.getElementById("resourceForm").onsubmit=async e=>{e.preventDefault();try{await api("/api/resources",{method:"POST",body:JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))});e.currentTarget.reset();formMessage("resourceMessage","Resource shared.","success");await loadResources()}catch(x){formMessage("resourceMessage",x.message)}};await loadResources();
}
async function loadResources(){try{const d=await api("/api/resources");document.getElementById("resourceList").innerHTML=d.map(r=>`<article class="card list-item"><h3>${escapeHtml(r.title)}</h3><p>${escapeHtml(r.description||"Shared learning resource")}</p><p class="muted">${escapeHtml(r.type)} · ${escapeHtml(r.owner?.name||"Student")}</p>${r.externalUrl?`<a class="text-link" href="${escapeHtml(r.externalUrl)}" target="_blank" rel="noopener">Open resource →</a>`:""}</article>`).join("")||'<div class="card" style="padding:16px">No resources shared yet.</div>'}catch(e){formMessage("resourceMessage",e.message)}}

async function achievementsView(){
  if(!requireAuth())return;
  shell("achievements",`<div class="section-head"><h1>Achievements</h1></div><form id="achievementForm" class="card" style="padding:16px"><div class="form-grid"><label>Achievement<input name="title" required></label><label>Organization<input name="organization"></label></div><label>Description<textarea name="description"></textarea></label><label>Date<input name="date" type="date"></label><button class="btn">Add achievement</button></form><div id="achievementMessage" class="message hidden"></div><section id="achievementList"></section>`);
  document.getElementById("achievementForm").onsubmit=async e=>{e.preventDefault();try{await api("/api/achievements",{method:"POST",body:JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))});e.currentTarget.reset();formMessage("achievementMessage","Achievement added.","success");await loadAchievements()}catch(x){formMessage("achievementMessage",x.message)}};await loadAchievements();
}
async function loadAchievements(){try{const d=await api("/api/achievements");document.getElementById("achievementList").innerHTML=d.map(a=>`<article class="card list-item"><h3>★ ${escapeHtml(a.title)}</h3><p>${escapeHtml(a.description||"")}</p><p class="muted">${escapeHtml(a.organization||"")}${a.date?` · ${new Date(a.date).toLocaleDateString()}`:""}</p></article>`).join("")||'<div class="card" style="padding:16px">No achievements added yet.</div>'}catch(e){formMessage("achievementMessage",e.message)}}

async function exploreView(q=""){
  if(!requireAuth())return;
  shell("explore",`<div class="section-head"><h1>Explore Campus Connect</h1></div><div class="search-row"><input id="exploreSearch" value="${escapeHtml(q)}" placeholder="Search people, jobs, groups and events"><button class="btn" onclick="runExplore()">Search</button></div><div id="exploreMessage" class="message hidden"></div><div id="exploreResults" class="card"></div>`);
  if(q)await runExplore();
}
function globalExploreSearch(q){setHash("explore");setTimeout(()=>document.getElementById("exploreSearch")&&(document.getElementById("exploreSearch").value=q),50);}
async function runExplore(){const q=document.getElementById("exploreSearch").value.trim();try{const [users,jobs,groups,events]=await Promise.all([api(`/api/users?q=${encodeURIComponent(q)}&limit=8`),api("/api/internships"),api("/api/groups"),api("/api/events")]);const jf=jobs.filter(x=>`${x.title} ${x.company}`.toLowerCase().includes(q.toLowerCase())).slice(0,5);const gf=groups.filter(x=>`${x.name} ${x.department}`.toLowerCase().includes(q.toLowerCase())).slice(0,5);const ef=events.filter(x=>`${x.title} ${x.location}`.toLowerCase().includes(q.toLowerCase())).slice(0,5);document.getElementById("exploreResults").innerHTML=`<div class="list-item"><h3>People</h3>${users.users.map(u=>`<p>${escapeHtml(u.name)} · ${escapeHtml(u.branch)}</p>`).join("")||'<p class="muted">No people found</p>'}</div><div class="list-item"><h3>Jobs & Internships</h3>${jf.map(x=>`<p>${escapeHtml(x.title)} · ${escapeHtml(x.company)}</p>`).join("")||'<p class="muted">No results</p>'}</div><div class="list-item"><h3>Communities</h3>${gf.map(x=>`<p>${escapeHtml(x.name)}</p>`).join("")||'<p class="muted">No results</p>'}</div><div class="list-item"><h3>Events</h3>${ef.map(x=>`<p>${escapeHtml(x.title)} · ${escapeHtml(x.location||"Campus")}</p>`).join("")||'<p class="muted">No results</p>'}</div>`}catch(e){formMessage("exploreMessage",e.message)}}

async function settingsView(){
  if(!requireAuth())return;
  try{const u=await api("/api/users/me");shell("settings",`<div class="section-head"><h1>Settings & Account</h1></div><form id="settingsForm" class="card" style="padding:18px"><div id="settingsMessage" class="message hidden"></div><label>Full name<input name="name" value="${escapeHtml(u.name)}" required></label><div class="form-grid"><label>Headline<input name="headline" value="${escapeHtml(u.headline||"")}"></label><label>College<input name="college" value="${escapeHtml(u.college||"")}"></label></div><div class="form-grid"><label>Branch / course<input name="branch" value="${escapeHtml(u.branch||"")}"></label><label>Passing year<input name="passingYear" type="number" value="${escapeHtml(u.passingYear||"")}"></label></div><label>Bio<textarea name="bio" maxlength="500">${escapeHtml(u.bio||"")}</textarea></label><label>Skills (comma separated)<input name="skills" value="${escapeHtml((u.skills||[]).join(", "))}"></label><label>Profile visibility<select name="visibility"><option value="campus" ${u.visibility==="campus"?"selected":""}>Campus members</option><option value="private" ${u.visibility==="private"?"selected":""}>Private</option></select></label><label><input name="openToWork" type="checkbox" ${u.openToWork?"checked":""}> Open to work</label><button class="btn">Save settings</button></form>`);document.getElementById("settingsForm").onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));d.openToWork=e.currentTarget.elements.openToWork.checked;d.passingYear=d.passingYear?Number(d.passingYear):undefined;try{await api("/api/users/me",{method:"PATCH",body:JSON.stringify(d)});formMessage("settingsMessage","Settings saved.","success")}catch(x){formMessage("settingsMessage",x.message)}}}catch(e){shell("settings",`<div class="card" style="padding:18px">${escapeHtml(e.message)}</div>`);}
}

async function messagesView(){
  if(!requireAuth())return;
  app.innerHTML=`<div class="app-shell">${topbar("messages")}<div class="chat-layout"><aside class="chat-list" id="chatList"></aside><main class="chat-thread"><div class="chat-thread-head"><h2 id="chatTitle">Select a connection</h2></div><div id="messages" class="messages"></div><form id="chatForm" class="chat-form"><input id="chatInput" placeholder="Write a message" maxlength="2000" required><button class="btn">Send</button></form></main></div></div>`;
  loadNotificationDot();
  if(!socket)socket=io({auth:{token}});
  socket.off("message:new");socket.on("message:new",()=>{if(activeChat)openChat(activeChat,document.getElementById("chatTitle").textContent)});
  await loadChats();
  document.getElementById("chatForm").addEventListener("submit",event=>{event.preventDefault();if(!activeChat)return alert("Select a connection first");const input=document.getElementById("chatInput");if(socket&&input.value.trim()){socket.emit("message:send",{receiverId:activeChat,text:input.value.trim()});input.value=""}});
}
async function loadChats(){
  try{const d=await api("/api/connections");const accepted=d.filter(c=>c.status==="accepted");document.getElementById("chatList").innerHTML=accepted.map(c=>{const other=c.requester._id===currentUser.id?c.receiver:c.requester;return`<button class="list-item" onclick="openChat('${other._id}','${escapeHtml(other.name)}')"><strong>${escapeHtml(other.name)}</strong><br><small class="muted">${escapeHtml(other.headline||other.branch||"Student")}</small></button>`}).join("")||'<div class="list-item muted">Accept a connection to start chatting.</div>';const hashId=location.hash.includes("/")?location.hash.split("/")[1]:null;if(hashId){const other=accepted.map(c=>c.requester._id===currentUser.id?c.receiver:c.requester).find(u=>u._id===hashId);if(other)openChat(other._id,other.name)}}catch(e){document.getElementById("chatList").innerHTML=`<div class="list-item">${escapeHtml(e.message)}</div>`}
}
async function openChat(id,name){activeChat=id;document.getElementById("chatTitle").textContent=name;try{const d=await api(`/api/messages/${id}`);document.getElementById("messages").innerHTML=d.map(m=>`<div class="bubble ${m.sender._id===currentUser.id?"mine":""}">${escapeHtml(m.text)}</div>`).join("")||'<p class="muted">No messages yet.</p>';document.getElementById("messages").scrollTop=document.getElementById("messages").scrollHeight}catch(e){document.getElementById("messages").innerHTML=escapeHtml(e.message)}}

async function adminView(){
  if(!requireAuth())return;if(currentUser.role!=="admin"){setHash("home");return}
  shell("admin",`<div class="section-head"><h1>Admin Dashboard</h1></div><div id="adminMessage" class="message hidden"></div><h2>Users</h2><div id="usersTable" class="table-wrap"></div><h2>Reports</h2><div id="reportsTable" class="table-wrap"></div>`);await loadAdminUsers();await loadAdminReports();
}
async function loadAdminUsers(){try{const d=await api("/api/admin/users");document.getElementById("usersTable").innerHTML=`<table class="admin-table"><thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead><tbody>${d.map(u=>`<tr><td>${escapeHtml(u.name)}</td><td>${escapeHtml(u.email)}</td><td><span class="status ${u.blocked?"blocked":u.verificationStatus}">${escapeHtml(u.blocked?"blocked":u.verificationStatus)}</span></td><td><button class="btn btn-small" onclick="setAdminUser('${u._id}','approved',false)">Approve</button> <button class="btn btn-outline btn-small" onclick="setAdminUser('${u._id}','rejected',false)">Reject</button> <button class="btn-danger btn btn-small" onclick="setAdminUser('${u._id}','${u.verificationStatus}',${!u.blocked})">${u.blocked?"Unblock":"Block"}</button></td></tr>`).join("")}</tbody></table>`}catch(e){formMessage("adminMessage",e.message)}}
async function setAdminUser(id,status,blocked){try{await api(`/api/admin/users/${id}/status`,{method:"PATCH",body:JSON.stringify({verificationStatus:status,blocked})});await loadAdminUsers()}catch(e){formMessage("adminMessage",e.message)}}
async function loadAdminReports(){try{const d=await api("/api/admin/reports");document.getElementById("reportsTable").innerHTML=`<table class="admin-table"><thead><tr><th>Reporter</th><th>Reason</th><th>Action</th></tr></thead><tbody>${d.map(r=>`<tr><td>${escapeHtml(r.reporter?.name||"Unknown")}</td><td>${escapeHtml(r.reason)}</td><td>${r.post?`<button class="btn btn-small" onclick="hideAdminPost('${r.post._id}')">Hide post</button>`:""}</td></tr>`).join("")}</tbody></table>`}catch(e){formMessage("adminMessage",e.message)}}
async function hideAdminPost(id){try{await api(`/api/admin/posts/${id}/moderate`,{method:"PATCH",body:JSON.stringify({hidden:true})});await loadAdminReports()}catch(e){formMessage("adminMessage",e.message)}}

async function route(){
  const hash=(location.hash.slice(1)||"home").split("/")[0];
  if(hash==="home"&&(token||!location.hash))return token?homeView():landingView();
  if(hash==="login")return authView("login");
  if(hash==="signup")return authView("signup");
  if(hash==="profile")return profileView();
  if(hash==="network")return networkView();
  if(hash==="notifications")return notificationsView();
  if(hash==="messages")return messagesView();
  if(hash==="jobs")return jobsView();
  if(hash==="groups")return groupsView();
  if(hash==="events")return eventsView();
  if(hash==="resources")return resourcesView();
  if(hash==="achievements")return achievementsView();
  if(hash==="explore")return exploreView();
  if(hash==="settings")return settingsView();
  if(hash==="admin")return adminView();
  if(hash==="home")return landingView();
  landingView();
}
window.addEventListener("hashchange",route);
route();
