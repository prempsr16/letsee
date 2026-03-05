'use strict';

/* ══════════════════════════════════════════════
   CONSTANTS
══════════════════════════════════════════════ */
const ADMIN_PASSWORD = 'admin123';
const STORAGE_KEY    = 'aptitest_data';
const POINTS_PER_Q   = 10;

/* ══════════════════════════════════════════════
   QUESTION BANK
══════════════════════════════════════════════ */
const QUESTIONS = [
  { section:'Section A', question:'The average of 8 numbers is 42. If one number 56 is replaced by 72, the new average becomes?', options:['43','44','45','46'], correct:1 },
  { section:'Section A', question:'A train 180 meters long crosses a 420-meter platform in 20 seconds. Its speed is?', options:['90 km/h','108 km/h','72 km/h','120 km/h'], correct:1 },
  { section:'Section A', question:'If A can do a work in 15 days and B in 20 days, how long will they take working together?', options:['8 days','8.57 days','9 days','7.5 days'], correct:1 },
  { section:'Section A', question:'Find the next number in the series:\n3, 7, 15, 31, 63, ?', options:['95','127','99','121'], correct:1 },
  { section:'Section A', question:'The ratio of present ages of A and B is 5:7. After 6 years, the ratio becomes 7:9. What is the present age of A?', options:['20','25','30','35'], correct:2 },
  { section:'Section A', question:'A number is increased by 25% and then decreased by 20%. What is the net change?', options:['No change','5% increase','5% decrease','2% increase'], correct:0 },
  { section:'Section A', question:'If the simple interest on a sum for 2 years at 10% is ₹400, what is the principal?', options:['₹2000','₹2500','₹3000','₹3500'], correct:0 },
  { section:'Section B', question:'If in a code, MANGO = 13114715, then APPLE = ?', options:['11616125','116161215','1616125','116125'], correct:0 },
  { section:'Section B', question:'Find the odd one out.', options:['Stack','Queue','Array','Tree'], correct:2 },
  { section:'Section B', question:'If all programmers are logical and some logical people are gamers, which must be true?', options:['All gamers are programmers','Some gamers are programmers','Some programmers are gamers','None of these'], correct:3 },
  { section:'Section B', question:'Find the missing number in the series:\n5, 9, 17, 33, ?', options:['49','57','65','63'], correct:2 },
  { section:'Section B', question:'A clock shows 4:20. What is the angle between the hour and minute hand?', options:['10°','20°','30°','40°'], correct:0 },
  { section:'Section B', question:'If in a certain language CLOUD = GNPWF, then RAIN = ?', options:['VCJP','VCKP','VCLP','VCJQ'], correct:0 },
  { section:'Section C', question:'What is the output of the following C code?\n\nint x = 5;\nprintf("%d %d", x++, ++x);', options:['5 6','5 7','6 7','Undefined behavior'], correct:3 },
  { section:'Section C', question:'Which data structure is most suitable for implementing recursion?', options:['Queue','Stack','Linked List','Heap'], correct:1 },
  { section:'Section C', question:'Which of the following has time complexity O(log n)?', options:['Linear Search','Binary Search','Bubble Sort','Selection Sort'], correct:1 },
  { section:'Section C', question:'Which normal form removes transitive dependency?', options:['1NF','2NF','3NF','BCNF'], correct:2 },
  { section:'Section C', question:'Which protocol is used for secure data transfer over the web?', options:['HTTP','FTP','SMTP','HTTPS'], correct:3 },
  { section:'Section D', question:'A and B together complete a work in 6 days. A alone takes 10 days. In how many days will B alone complete it?', options:['12','15','20','18'], correct:1 },
  { section:'Section D', question:'In a group of 100 students:\n• 60 know Java\n• 50 know Python\n• 30 know C++\n• 20 know both Java & Python\n• 15 know Java & C++\n• 10 know Python & C++\n• 5 know all three\n\nHow many know none?', options:['10','15','20','25'], correct:3 }
];
const TOTAL = QUESTIONS.length;

/* ══════════════════════════════════════════════
   DATA STORE  (localStorage)
   Schema:
   {
     rooms: [ { id, name, code, status:'active'|'closed', createdAt } ],
     results: [ { studentName, roomCode, score, correct, accuracy, submittedAt } ]
   }
══════════════════════════════════════════════ */
function loadData() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { rooms:[], results:[] }; }
  catch { return { rooms:[], results:[] }; }
}
function saveData(d) { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); }

/* ══════════════════════════════════════════════
   TEST STATE
══════════════════════════════════════════════ */
let testState = {
  studentName: '',
  roomCode: '',
  currentIndex: 0,
  selectedOption: null,
  correctCount: 0
};

/* ══════════════════════════════════════════════
   UTILITIES
══════════════════════════════════════════════ */
const $ = id => document.getElementById(id);

function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.style.display = 'none';
  });
  const el = $('screen-' + name);
  el.style.display = 'flex';
  void el.offsetWidth;
  el.classList.add('active');
}

function generateCode() {
  const words = ['APEX','BOLT','CORE','DASH','ECHO','FLUX','GRIT','HALO','IRIS','JADE','KITE','LYNX','MAZE','NOVA','ORBS','PIKE','QUIZ','RUST','SYNC','TIDE','ULTRA','VOLT','WAVE','XRAY','YOKE','ZETA'];
  const w = words[Math.floor(Math.random() * words.length)];
  const n = Math.floor(1000 + Math.random() * 9000);
  return `${w}-${n}`;
}

function formatDate(ts) {
  return new Date(ts).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* ══════════════════════════════════════════════
   WELCOME SCREEN — TAB SWITCH
══════════════════════════════════════════════ */
window.switchTab = function(role) {
  $('tab-student').classList.toggle('active', role === 'student');
  $('tab-admin').classList.toggle('active', role === 'admin');
  $('panel-student').style.display = role === 'student' ? 'block' : 'none';
  $('panel-admin').style.display   = role === 'admin'   ? 'block' : 'none';
};

/* ══════════════════════════════════════════════
   STUDENT — JOIN ROOM
══════════════════════════════════════════════ */
$('btn-join').addEventListener('click', () => {
  const name = $('student-name').value.trim();
  const code = $('room-code-input').value.trim().toUpperCase();
  const errEl = $('student-error');

  if (!name) { errEl.textContent = 'Please enter your name.'; return; }
  if (!code)  { errEl.textContent = 'Please enter a room code.'; return; }

  const data = loadData();
  const room = data.rooms.find(r => r.code === code);
  if (!room) { errEl.textContent = 'Room not found. Check the code and try again.'; return; }
  if (room.status === 'closed') { errEl.textContent = 'This room is closed. Contact your instructor.'; return; }

  errEl.textContent = '';
  testState.studentName = name;
  testState.roomCode = code;
  testState.currentIndex = 0;
  testState.selectedOption = null;
  testState.correctCount = 0;

  showScreen('test');
  renderQuestion();
});

$('student-name').addEventListener('keydown', e => { if(e.key==='Enter') $('room-code-input').focus(); });
$('room-code-input').addEventListener('keydown', e => { if(e.key==='Enter') $('btn-join').click(); });
$('room-code-input').addEventListener('input', function() { this.value = this.value.toUpperCase(); });
$('student-name').addEventListener('input', () => { $('student-error').textContent = ''; });
$('room-code-input').addEventListener('input', () => { $('student-error').textContent = ''; });

/* ══════════════════════════════════════════════
   ADMIN LOGIN
══════════════════════════════════════════════ */
$('btn-admin-login').addEventListener('click', () => {
  const pass = $('admin-pass').value;
  const errEl = $('admin-error');
  if (pass !== ADMIN_PASSWORD) { errEl.textContent = 'Incorrect password. Try "admin123".'; return; }
  errEl.textContent = '';
  $('admin-pass').value = '';
  showScreen('admin');
  adminTab('rooms', document.querySelector('.sb-item[data-tab="rooms"]'));
  renderAdminRooms();
});

$('admin-pass').addEventListener('keydown', e => { if(e.key==='Enter') $('btn-admin-login').click(); });
$('admin-pass').addEventListener('input', () => { $('admin-error').textContent = ''; });

window.adminLogout = function() {
  showScreen('welcome');
};

/* ══════════════════════════════════════════════
   ADMIN — TAB SWITCH
══════════════════════════════════════════════ */
window.adminTab = function(tabName, btnEl) {
  document.querySelectorAll('.a-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.sb-item').forEach(b => b.classList.remove('active'));
  $('atab-' + tabName).classList.add('active');
  if (btnEl) btnEl.classList.add('active');

  if (tabName === 'rooms')       renderAdminRooms();
  if (tabName === 'leaderboard') { populateRoomFilters(); renderLeaderboard(); }
  if (tabName === 'students')    { populateRoomFilters(); renderStudents(); }
};

/* ══════════════════════════════════════════════
   ADMIN — ROOMS
══════════════════════════════════════════════ */
$('btn-create-room').addEventListener('click', () => {
  const form = $('create-room-form');
  form.style.display = form.style.display === 'none' ? 'block' : 'none';
  if (form.style.display === 'block') $('room-name-input').focus();
});

$('btn-cancel-create').addEventListener('click', () => {
  $('create-room-form').style.display = 'none';
  $('room-name-input').value = '';
});

$('btn-confirm-create').addEventListener('click', () => {
  const name = $('room-name-input').value.trim();
  if (!name) { $('room-name-input').focus(); return; }

  const data = loadData();
  const room = {
    id: Date.now().toString(),
    name,
    code: generateCode(),
    status: 'active',
    createdAt: Date.now()
  };
  data.rooms.unshift(room);
  saveData(data);

  $('room-name-input').value = '';
  $('create-room-form').style.display = 'none';
  renderAdminRooms();
});

$('room-name-input').addEventListener('keydown', e => { if(e.key==='Enter') $('btn-confirm-create').click(); });

function renderAdminRooms() {
  const data = loadData();
  const container = $('rooms-list');

  if (!data.rooms.length) {
    container.innerHTML = `
      <div class="empty-state" id="no-rooms-msg">
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none"><rect x="5" y="5" width="26" height="26" rx="5" stroke="rgba(255,255,255,0.1)" stroke-width="1.8"/><path d="M18 11v14M11 18h14" stroke="rgba(255,255,255,0.18)" stroke-width="1.8" stroke-linecap="round"/></svg>
        <p>No rooms yet. Create your first room above.</p>
      </div>`;
    return;
  }

  const grid = document.createElement('div');
  grid.className = 'rooms-grid';

  data.rooms.forEach(room => {
    const studentCount = data.results.filter(r => r.roomCode === room.code).length;
    const statusClass = room.status === 'active' ? 'status-active' : 'status-closed';
    const statusLabel = room.status === 'active' ? 'Active' : 'Closed';

    const card = document.createElement('div');
    card.className = 'room-card';
    card.innerHTML = `
      <div class="rc-top">
        <div>
          <div class="rc-name">${escHtml(room.name)}</div>
          <div class="rc-date">${formatDate(room.createdAt)}</div>
        </div>
        <span class="rc-status ${statusClass}">${statusLabel}</span>
      </div>
      <div class="rc-code-row">
        <span class="rc-code">${escHtml(room.code)}</span>
        <button class="btn-copy" id="copy-${room.id}" onclick="copyCode('${room.code}','${room.id}')">
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none"><rect x="1" y="3.5" width="6.5" height="6.5" rx="1.2" stroke="currentColor" stroke-width="1.2"/><path d="M3.5 3.5V2A1.2 1.2 0 0 1 4.7.8H9A1.2 1.2 0 0 1 10.2 2v4.3a1.2 1.2 0 0 1-1.2 1.2H7.5" stroke="currentColor" stroke-width="1.2"/></svg>
          Copy
        </button>
      </div>
      <div class="rc-stats">
        <span class="rc-stat">Students: <span>${studentCount}</span></span>
      </div>
      <div class="rc-actions">
        ${room.status === 'active'
          ? `<button class="btn-rc close-btn" onclick="closeRoom('${room.id}')">Close Room</button>`
          : `<button class="btn-rc" disabled style="opacity:.4;cursor:not-allowed">Closed</button>`
        }
        <button class="btn-rc reset-btn" onclick="resetRoom('${room.id}')">Reset Results</button>
        <button class="btn-rc" onclick="deleteRoom('${room.id}')" style="flex:0.6">Delete</button>
      </div>
    `;
    grid.appendChild(card);
  });

  container.innerHTML = '';
  container.appendChild(grid);
}

window.copyCode = function(code, id) {
  navigator.clipboard.writeText(code).then(() => {
    const btn = $('copy-' + id);
    if (btn) {
      btn.classList.add('copied');
      btn.innerHTML = `<svg width="11" height="11" viewBox="0 0 11 11" fill="none"><path d="M1.5 5.5l3 3 5-5.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg> Copied!`;
      setTimeout(() => {
        btn.classList.remove('copied');
        btn.innerHTML = `<svg width="11" height="11" viewBox="0 0 11 11" fill="none"><rect x="1" y="3.5" width="6.5" height="6.5" rx="1.2" stroke="currentColor" stroke-width="1.2"/><path d="M3.5 3.5V2A1.2 1.2 0 0 1 4.7.8H9A1.2 1.2 0 0 1 10.2 2v4.3a1.2 1.2 0 0 1-1.2 1.2H7.5" stroke="currentColor" stroke-width="1.2"/></svg> Copy`;
      }, 2000);
    }
  }).catch(() => {
    prompt('Copy this room code:', code);
  });
};

window.closeRoom = function(id) {
  if (!confirm('Close this room? Students will not be able to join.')) return;
  const data = loadData();
  const room = data.rooms.find(r => r.id === id);
  if (room) { room.status = 'closed'; saveData(data); renderAdminRooms(); }
};

window.resetRoom = function(id) {
  if (!confirm('Delete all student results for this room?')) return;
  const data = loadData();
  const room = data.rooms.find(r => r.id === id);
  if (room) {
    data.results = data.results.filter(r => r.roomCode !== room.code);
    saveData(data);
    renderAdminRooms();
  }
};

window.deleteRoom = function(id) {
  if (!confirm('Delete this room and all its results? This cannot be undone.')) return;
  const data = loadData();
  const room = data.rooms.find(r => r.id === id);
  if (room) {
    data.results = data.results.filter(r => r.roomCode !== room.code);
    data.rooms = data.rooms.filter(r => r.id !== id);
    saveData(data);
    renderAdminRooms();
  }
};

/* ══════════════════════════════════════════════
   ADMIN — ROOM FILTER DROPDOWNS
══════════════════════════════════════════════ */
function populateRoomFilters() {
  const data = loadData();
  ['lb-filter','st-filter'].forEach(selId => {
    const sel = $(selId);
    const prev = sel.value;
    sel.innerHTML = '<option value="all">All Rooms</option>';
    data.rooms.forEach(r => {
      const opt = document.createElement('option');
      opt.value = r.code;
      opt.textContent = `${r.name} (${r.code})`;
      sel.appendChild(opt);
    });
    sel.value = prev || 'all';
  });
}

/* ══════════════════════════════════════════════
   ADMIN — LEADERBOARD
══════════════════════════════════════════════ */
window.renderLeaderboard = function() {
  const data = loadData();
  const filter = $('lb-filter').value;
  let results = filter === 'all' ? [...data.results] : data.results.filter(r => r.roomCode === filter);
  results.sort((a,b) => b.score - a.score || b.accuracy - a.accuracy);

  const container = $('lb-list');
  if (!results.length) {
    container.innerHTML = `<div class="empty-state"><svg width="36" height="36" viewBox="0 0 36 36" fill="none"><path d="M18 4l2.6 8H28l-6.8 5 2.6 8-6.8-5-6.8 5 2.6-8L6 12h7.4z" stroke="rgba(255,255,255,0.12)" stroke-width="1.8" stroke-linejoin="round"/></svg><p>No results yet.</p></div>`;
    return;
  }

  const table = document.createElement('table');
  table.className = 'lb-table';
  table.innerHTML = `
    <thead>
      <tr>
        <th style="width:48px">Rank</th>
        <th>Student</th>
        <th>Room</th>
        <th>Score</th>
        <th>Accuracy</th>
        <th>Submitted</th>
      </tr>
    </thead>
    <tbody></tbody>`;

  const tbody = table.querySelector('tbody');
  results.forEach((r,i) => {
    const rank = i + 1;
    const rankClass = rank === 1 ? 'rank-1' : rank === 2 ? 'rank-2' : rank === 3 ? 'rank-3' : 'rank-n';
    const accPct = Math.round(r.accuracy);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span class="rank-badge ${rankClass}">${rank}</span></td>
      <td style="font-weight:600">${escHtml(r.studentName)}</td>
      <td><span class="room-tag-sm">${escHtml(r.roomCode)}</span></td>
      <td><span class="score-chip">${r.score} <span style="color:var(--t3);font-size:11px">/ ${TOTAL * POINTS_PER_Q}</span></span></td>
      <td>
        <div style="display:flex;align-items:center;gap:8px">
          <span class="acc-chip">${accPct}%</span>
          <div class="acc-bar-wrap"><div class="acc-bar-track"><div class="acc-bar-fill" style="width:${accPct}%"></div></div></div>
        </div>
      </td>
      <td class="mono-xs" style="color:var(--t3)">${formatDate(r.submittedAt)}</td>
    `;
    tbody.appendChild(tr);
  });

  container.innerHTML = '';
  container.appendChild(table);
};

/* ══════════════════════════════════════════════
   ADMIN — STUDENTS LIST
══════════════════════════════════════════════ */
window.renderStudents = function() {
  const data = loadData();
  const filter = $('st-filter').value;
  let results = filter === 'all' ? [...data.results] : data.results.filter(r => r.roomCode === filter);
  results.sort((a,b) => b.submittedAt - a.submittedAt);

  const container = $('st-list');
  if (!results.length) {
    container.innerHTML = `<div class="empty-state"><svg width="36" height="36" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="13" r="5" stroke="rgba(255,255,255,0.12)" stroke-width="1.8"/><path d="M6 32c0-6.627 5.373-12 12-12s12 5.373 12 12" stroke="rgba(255,255,255,0.12)" stroke-width="1.8" stroke-linecap="round"/></svg><p>No students have submitted yet.</p></div>`;
    return;
  }

  const table = document.createElement('table');
  table.className = 'lb-table';
  table.innerHTML = `
    <thead>
      <tr>
        <th>#</th>
        <th>Student Name</th>
        <th>Room</th>
        <th>Correct</th>
        <th>Score</th>
        <th>Accuracy</th>
        <th>Submitted</th>
      </tr>
    </thead>
    <tbody></tbody>`;

  const tbody = table.querySelector('tbody');
  results.forEach((r,i) => {
    const accPct = Math.round(r.accuracy);
    const accColor = accPct >= 75 ? 'var(--emerald)' : accPct >= 50 ? 'var(--violet)' : 'var(--rose)';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="mono-xs" style="color:var(--t3)">${i+1}</td>
      <td style="font-weight:600">${escHtml(r.studentName)}</td>
      <td><span class="room-tag-sm">${escHtml(r.roomCode)}</span></td>
      <td class="mono-xs">${r.correct} / ${TOTAL}</td>
      <td><span class="score-chip">${r.score}</span></td>
      <td><span style="font-family:var(--mono);font-size:12px;color:${accColor}">${accPct}%</span></td>
      <td class="mono-xs" style="color:var(--t3)">${formatDate(r.submittedAt)}</td>
    `;
    tbody.appendChild(tr);
  });

  container.innerHTML = '';
  container.appendChild(table);
};

/* ══════════════════════════════════════════════
   TEST — RENDER QUESTION
══════════════════════════════════════════════ */
function renderQuestion() {
  const q   = QUESTIONS[testState.currentIndex];
  const idx = testState.currentIndex;
  const pct = Math.round((idx / TOTAL) * 100);

  testState.selectedOption = null;

  $('t-section').textContent  = q.section;
  $('t-room-label').textContent = testState.roomCode;
  $('t-cur').textContent = idx + 1;
  $('t-tot').textContent = TOTAL;
  $('prog-bar').style.width = pct + '%';
  $('prog-pct').textContent = pct + '%';
  $('prog-rem').textContent  = (TOTAL - idx) + ' left';
  $('q-num').textContent = 'Q' + String(idx + 1).padStart(2,'0');
  $('q-body').textContent = q.question;

  const optsEl = $('opts-list');
  optsEl.innerHTML = '';
  ['A','B','C','D'].forEach((ltr, i) => {
    const btn = document.createElement('button');
    btn.className = 'opt';
    btn.innerHTML = `<span class="opt-ltr">${ltr}</span><span>${escHtml(q.options[i])}</span>`;
    btn.addEventListener('click', () => selectOption(i));
    optsEl.appendChild(btn);
  });

  $('btn-next').disabled = true;
  $('btn-next-lbl').textContent = idx === TOTAL - 1 ? 'Submit Test' : 'Next';
  $('hint').style.opacity = '1';
}

/* ══════════════════════════════════════════════
   TEST — SELECT OPTION
══════════════════════════════════════════════ */
function selectOption(i) {
  testState.selectedOption = i;
  $('opts-list').querySelectorAll('.opt').forEach((btn, j) => {
    btn.classList.toggle('selected', j === i);
  });
  $('btn-next').disabled = false;
  $('hint').style.opacity = '0';
}

/* ══════════════════════════════════════════════
   TEST — NEXT / SUBMIT
══════════════════════════════════════════════ */
$('btn-next').addEventListener('click', () => {
  if (testState.selectedOption === null) return;

  const q = QUESTIONS[testState.currentIndex];
  if (testState.selectedOption === q.correct) testState.correctCount++;
  testState.currentIndex++;

  if (testState.currentIndex >= TOTAL) {
    submitTest();
  } else {
    renderQuestion();
  }
});

function submitTest() {
  const correct  = testState.correctCount;
  const score    = correct * POINTS_PER_Q;
  const accuracy = (correct / TOTAL) * 100;

  const data = loadData();
  data.results.push({
    studentName: testState.studentName,
    roomCode:    testState.roomCode,
    score,
    correct,
    accuracy,
    submittedAt: Date.now()
  });
  saveData(data);

  // Show thank you screen — no score shown to student
  $('ty-name').textContent = `Well done, ${testState.studentName}!`;
  $('ty-room').textContent  = testState.roomCode;
  showScreen('thankyou');
}

/* ══════════════════════════════════════════════
   THANK YOU — BACK HOME
══════════════════════════════════════════════ */
window.backToHome = function() {
  $('student-name').value  = '';
  $('room-code-input').value = '';
  showScreen('welcome');
  switchTab('student');
};

/* ══════════════════════════════════════════════
   INIT
══════════════════════════════════════════════ */
showScreen('welcome');
switchTab('student');
