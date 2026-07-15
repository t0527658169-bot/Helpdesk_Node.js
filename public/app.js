// ===== משתנים גלובליים =====
const API   = '/api';
let token   = localStorage.getItem('token') || '';
let curUser = JSON.parse(localStorage.getItem('user') || 'null');
let socket  = null;
let curTicketId = null;
let notifCount  = 0;

// ===== כלי עזר — קריאות לשרת =====
async function req(method, url, body, isForm) {
  const opts = {
    method,
    headers: { Authorization: `Bearer ${token}` }
  };
  if (body && !isForm) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  if (isForm) opts.body = body;

  const res  = await fetch(API + url, opts);
  const data = await res.json();
  return { ok: res.ok, data };
}

// ===== הצגת מסך =====
function show(id) {
  document.querySelectorAll('.auth-box').forEach(el => el.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
}

// ===== הצגת עמוד בתוך האפליקציה =====
function showPage(name) {
  document.querySelectorAll('.page').forEach(el => el.classList.add('hidden'));
  const el = document.getElementById('page-' + name);
  if (el) el.classList.remove('hidden');

  // טעינת נתונים לפי העמוד הנבחר
  if (name === 'dashboard')     loadDashboard();
  if (name === 'tickets')       loadTickets();
  if (name === 'users')         loadUsers();
  if (name === 'notifs')        loadNotifs();
}

// ===== אתחול האפליקציה =====
function initApp() {
  document.getElementById('auth-wrap').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');

  // הצגת שם משתמש בניווט
  document.getElementById('nav-name').textContent = curUser.name;

  // הצגת/הסתרת פריטי ניווט לפי תפקיד
  if (curUser.role === 'worker') {
    document.getElementById('nav-new').classList.remove('hidden');
  }
  if (curUser.role === 'admin') {
    document.getElementById('nav-users').classList.remove('hidden');
  }

  // חיבור לסוקט
  connectSocket();

  showPage('dashboard');
}

// ===== חיבור Socket.IO =====
function connectSocket() {
  socket = io();

  // הצטרפות לחדר אישי לקבלת התראות
  socket.emit('join-user', curUser._id);

  // התראה על קריאה חדשה
  socket.on('new-ticket', (data) => {
    if (curUser.role !== 'worker') {
      addNotifBadge();
      showToast(`קריאה חדשה: ${data.title}`);
    }
  });

  // התראה על שינוי סטטוס
  socket.on('status-changed', (data) => {
    showToast(`סטטוס קריאה השתנה ל-${data.status}`);
    addNotifBadge();
  });

  // התראה אישית
  socket.on('notification', (data) => {
    showToast(data.message);
    addNotifBadge();
  });

  // הודעת צ'אט חדשה בקריאה הפתוחה
  socket.on('new-reply', (reply) => {
    if (curTicketId) appendReply(reply);
  });
}

// ===== הוספת ספירה לפעמון =====
function addNotifBadge() {
  notifCount++;
  const el = document.getElementById('notif-count');
  el.textContent = notifCount;
  el.classList.remove('hidden');
}

// ===== טוסט הודעה =====
function showToast(msg) {
  const t = document.createElement('div');
  t.textContent = msg;
  Object.assign(t.style, {
    position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%)',
    background: '#333', color: '#fff', padding: '12px 24px',
    borderRadius: '8px', zIndex: 9999, fontSize: '0.95rem',
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
  });
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

// ===== התחברות =====
async function login() {
  const email = document.getElementById('l-email').value.trim();
  const pass  = document.getElementById('l-pass').value;
  const errEl = document.getElementById('l-err');
  errEl.textContent = '';

  const { ok, data } = await req('POST', '/auth/login', { email, password: pass });
  if (!ok) return (errEl.textContent = data.message);

  token    = data.token;
  curUser  = data.user;
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(curUser));
  initApp();
}

// ===== הרשמה =====
async function register() {
  const name  = document.getElementById('r-name').value.trim();
  const email = document.getElementById('r-email').value.trim();
  const pass  = document.getElementById('r-pass').value;
  const phone = document.getElementById('r-phone').value.trim();
  const errEl = document.getElementById('r-err');
  errEl.textContent = '';

  const { ok, data } = await req('POST', '/auth/register', { name, email, password: pass, phone });
  if (!ok) return (errEl.textContent = data.message);

  // לאחר הרשמה — התחברות אוטומטית
  token = data.token;
  const me = await req('GET', '/auth/me');
  curUser = me.data.user;
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(curUser));
  initApp();
}

// ===== יציאה =====
function logout() {
  localStorage.clear();
  if (socket) socket.disconnect();
  location.reload();
}

// ===== דשבורד =====
async function loadDashboard() {
  const { ok, data } = await req('GET', '/tickets');
  if (!ok) return;

  const tickets = data.data;
  document.getElementById('d-total').textContent = tickets.length;
  document.getElementById('d-open').textContent  = tickets.filter(t => t.status === 'open').length;
  document.getElementById('d-prog').textContent  = tickets.filter(t => t.status === 'in-progress').length;
  document.getElementById('d-done').textContent  = tickets.filter(t => t.status === 'resolved').length;
}

// ===== רשימת כרטיסים =====
async function loadTickets() {
  const status   = document.getElementById('f-status')?.value   || '';
  const priority = document.getElementById('f-priority')?.value || '';

  const { ok, data } = await req('GET', '/tickets');
  if (!ok) return;

  let tickets = data.data;

  // פילטור בצד לקוח
  if (status)   tickets = tickets.filter(t => t.status === status);
  if (priority) tickets = tickets.filter(t => t.priority === priority);

  const list = document.getElementById('ticket-list');
  if (!tickets.length) {
    list.innerHTML = '<p style="color:#888;padding:20px">לא נמצאו קריאות</p>';
    return;
  }

  // בניית שורות הכרטיסים
  list.innerHTML = tickets.map(t => `
    <div class="ticket-row ${t.priority}" onclick="openTicket('${t._id}')">
      <div>
        <div class="ticket-title">${t.title}</div>
        <div class="ticket-meta">
          נפתח ע"י ${t.worker?.name || '—'} | 
          ${new Date(t.createdAt).toLocaleDateString('he-IL')}
          ${t.tech ? ` | טכנאי: ${t.tech.name}` : ''}
        </div>
      </div>
      <div class="ticket-badges">
        <span class="badge ${t.priority}">${priorityHe(t.priority)}</span>
        <span class="badge ${t.status}">${statusHe(t.status)}</span>
      </div>
    </div>
  `).join('');
}

// ===== תרגום סטטוס ועדיפות לעברית =====
function statusHe(s) {
  return { open: 'פתוח', 'in-progress': 'בטיפול', resolved: 'נפתר', closed: 'סגור' }[s] || s;
}
function priorityHe(p) {
  return { low: 'נמוכה', medium: 'בינונית', high: 'גבוהה', urgent: 'דחוף' }[p] || p;
}

// ===== פתיחת עמוד קריאה בודדת =====
async function openTicket(id) {
  curTicketId = id;
  showPage('ticket-detail');

  const { ok, data } = await req('GET', `/tickets/${id}`);
  if (!ok) return;
  const t = data.data;

  // כותרת ופרטי הקריאה
  document.getElementById('td-header').innerHTML = `
    <h2>${t.title}</h2>
    <p style="margin:10px 0;color:#bbb">${t.desc}</p>
    <div class="meta">
      <span>סטטוס: <strong>${statusHe(t.status)}</strong></span>
      <span>עדיפות: <strong>${priorityHe(t.priority)}</strong></span>
      <span>פתח: ${t.worker?.name || '—'}</span>
      ${t.tech ? `<span>טכנאי: ${t.tech.name}</span>` : ''}
      <span>${new Date(t.createdAt).toLocaleDateString('he-IL')}</span>
      ${t.file ? `<span><a href="/uploads/${t.file}" target="_blank">📎 קובץ מצורף</a></span>` : ''}
    </div>
  `;

  // הצגת אפשרויות עדכון לטכנאי ומנהל בלבד
  const ctrl    = document.getElementById('td-controls');
  const techSel = document.getElementById('td-tech');
  if (curUser.role === 'tech' || curUser.role === 'admin') {
    ctrl.classList.remove('hidden');
    document.getElementById('td-status').value   = t.status;
    document.getElementById('td-priority').value = t.priority;
    // מנהל בלבד יכול להקצות טכנאי
    if (curUser.role === 'admin') {
      techSel.classList.remove('hidden');
      await loadTechOptions(techSel, t.tech?._id || '');
    } else {
      techSel.classList.add('hidden');
    }
  } else {
    ctrl.classList.add('hidden');
  }

  // טעינת תגובות הצ'אט
  loadReplies(id);

  // הצטרפות לחדר הסוקט של הכרטיס
  if (socket) socket.emit('join-ticket', id);
}

// ===== טעינת רשימת טכנאים לדרופדאון =====
async function loadTechOptions(sel, curTechId) {
  const { ok, data } = await req('GET', '/users');
  if (!ok) return;
  const techs = data.data.filter(u => u.role === 'tech');
  sel.innerHTML = '<option value="">— הקצה טכנאי —</option>' +
    techs.map(u => `<option value="${u._id}" ${u._id === curTechId ? 'selected' : ''}>${u.name}</option>`).join('');
}

// ===== עדכון קריאה =====
async function updateTicket() {
  const status   = document.getElementById('td-status').value;
  const priority = document.getElementById('td-priority').value;
  const techEl   = document.getElementById('td-tech');
  const errEl    = document.getElementById('td-err');
  errEl.textContent = '';

  const body = { status, priority };
  // הקצאת טכנאי — מנהל בלבד
  if (curUser.role === 'admin' && techEl.value) body.tech = techEl.value;

  const { ok, data } = await req('PUT', `/tickets/${curTicketId}`, body);
  if (!ok) return (errEl.textContent = data.message);
  showToast('הקריאה עודכנה בהצלחה');
  openTicket(curTicketId);
}

// ===== יצירת קריאה חדשה =====
async function createTicket() {
  const title    = document.getElementById('nt-title').value.trim();
  const desc     = document.getElementById('nt-desc').value.trim();
  const priority = document.getElementById('nt-priority').value;
  const fileEl   = document.getElementById('nt-file');
  const errEl    = document.getElementById('nt-err');
  errEl.textContent = '';

  // שליחת טופס עם קובץ (multipart)
  const form = new FormData();
  form.append('title', title);
  form.append('desc', desc);
  form.append('priority', priority);
  if (fileEl.files[0]) form.append('file', fileEl.files[0]);

  const { ok, data } = await req('POST', '/tickets', form, true);
  if (!ok) return (errEl.textContent = data.message);

  showToast('הקריאה נפתחה בהצלחה!');
  document.getElementById('nt-title').value = '';
  document.getElementById('nt-desc').value  = '';
  fileEl.value = '';
  showPage('tickets');
}

// ===== טעינת תגובות צ'אט =====
async function loadReplies(id) {
  const { ok, data } = await req('GET', `/tickets/${id}/replies`);
  if (!ok) return;

  const box = document.getElementById('chat-messages');
  box.innerHTML = '';
  data.data.forEach(r => appendReply(r));
  box.scrollTop = box.scrollHeight;
}

// ===== הוספת הודעה לצ'אט =====
function appendReply(r) {
  const box  = document.getElementById('chat-messages');
  const mine = r.user?._id === curUser._id;
  const div  = document.createElement('div');
  div.className = `msg ${mine ? 'mine' : ''}`;
  div.innerHTML = `
    <div>
      <div class="msg-name">${r.user?.name || ''}</div>
      <div class="msg-bubble">${r.message}</div>
    </div>
  `;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

// ===== שליחת הודעה בצ'אט =====
async function sendReply() {
  const input = document.getElementById('chat-msg');
  const msg   = input.value.trim();
  if (!msg) return;
  input.value = '';

  const { ok, data } = await req('POST', `/tickets/${curTicketId}/replies`, { message: msg });
  if (!ok) return showToast(data.message);
}

// ===== ניהול משתמשים (מנהל) =====
async function loadUsers() {
  const { ok, data } = await req('GET', '/users');
  if (!ok) return;

  document.getElementById('users-list').innerHTML = data.data.map(u => `
    <div class="user-row">
      <div class="user-info">
        <div class="name">${u.name}</div>
        <div class="email">${u.email} | ${u.phone || 'ללא טלפון'}</div>
      </div>
      <div class="user-actions">
        <select id="role-${u._id}">
          <option value="worker" ${u.role==='worker'?'selected':''}>עובד</option>
          <option value="tech"   ${u.role==='tech'?'selected':''}>טכנאי</option>
          <option value="admin"  ${u.role==='admin'?'selected':''}>מנהל</option>
        </select>
        <button onclick="setRole('${u._id}')">עדכן</button>
      </div>
    </div>
  `).join('');
}

// ===== עדכון תפקיד משתמש =====
async function setRole(userId) {
  const role = document.getElementById(`role-${userId}`).value;
  const { ok, data } = await req('PUT', `/users/${userId}/role`, { role });
  if (!ok) return showToast(data.message);
  showToast('התפקיד עודכן בהצלחה');
}

// ===== טעינת התראות =====
async function loadNotifs() {
  // איפוס ספירת ההתראות
  notifCount = 0;
  document.getElementById('notif-count').textContent = '';

  // בינתיים מציגים הודעה — ניתן לחבר ל-API התראות בהמשך
  document.getElementById('notifs-list').innerHTML =
    '<p style="color:#888;padding:20px">ההתראות מגיעות בזמן אמת דרך הסוקט</p>';
}

// ===== בדיקה בטעינה — אם המשתמש כבר מחובר =====
window.onload = () => {
  if (token && curUser) {
    initApp();
  }
};
