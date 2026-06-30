// ============================================================
//  ADMIN PANEL JAVASCRIPT
// ============================================================

let currentUser = null;
let allRegs     = [];
let allMsgs     = [];
let allPhotos   = [];

/* ═══════════════════════════════════════════
   LOGIN
═══════════════════════════════════════════ */
async function doLogin() {
  const u   = document.getElementById('lu').value.trim();
  const p   = document.getElementById('lp').value;
  const err = document.getElementById('loginErr');
  const btn = document.getElementById('loginBtn');

  err.style.display = 'none';
  if (!u || !p) { err.textContent = 'Enter username and password.'; err.style.display = 'block'; return; }

  btn.disabled = true; btn.textContent = 'Signing in…';

  if (!CONFIG_READY) {
    // Allow demo login without Supabase
    if (u === 'admin' && p === 'academy2025') {
      showDemoMode();
      btn.disabled = false; btn.textContent = 'Sign In';
      return;
    }
    err.textContent = 'Configure Supabase first (js/config.js).';
    err.style.display = 'block';
    btn.disabled = false; btn.textContent = 'Sign In';
    return;
  }

  try {
    const settings = await SB.getSettings();
    const storedPass = settings['admin_password'] || 'academy2025';
    if (u === 'admin' && p === storedPass) {
      currentUser = u;
      document.getElementById('loginScreen').style.display = 'none';
      document.getElementById('adminApp').style.display = 'flex';
      document.getElementById('topbarUser').textContent = 'Admin';
      document.getElementById('dbUrl').textContent = SUPABASE_URL;
      startClock();
      await loadDashboard();
    } else {
      err.textContent = 'Incorrect username or password.';
      err.style.display = 'block';
    }
  } catch(e) {
    err.textContent = 'Connection failed. Check your Supabase config.';
    err.style.display = 'block';
    console.error(e);
  } finally {
    btn.disabled = false; btn.textContent = 'Sign In';
  }
}

function showDemoMode() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('adminApp').style.display = 'flex';
  document.getElementById('topbarUser').textContent = 'Demo Mode';
  document.getElementById('dbUrl').textContent = '⚠️ Not configured — demo mode only';
  startClock();
  toast('Running in demo mode. Configure Supabase to enable persistence.', '');
}

// Allow Enter key on login
document.getElementById('lu')?.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
document.getElementById('lp')?.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });

/* ═══════════════════════════════════════════
   NAVIGATION
═══════════════════════════════════════════ */
const panelLabels = {
  dashboard:'Dashboard', gallery:'Gallery', events:'Events',
  registrations:'Registrations', achievements:'Achievements',
  messages:'Messages', contactinfo:'Contact Info', settings:'Settings'
};

document.querySelectorAll('.sb-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const panel = btn.dataset.panel;
    document.querySelectorAll('.sb-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('panel-' + panel).classList.add('active');
    document.getElementById('topbarTitle').textContent = panelLabels[panel] || panel;
    // Close sidebar on mobile
    document.getElementById('sidebar').classList.remove('open');
    // Load panel data
    const loaders = {
      dashboard:     loadDashboard,
      gallery:       loadGallery,
      events:        loadEvents,
      registrations: loadRegistrations,
      achievements:  loadAchievements,
      messages:      loadMessages,
      contactinfo:   loadContactInfoForm,
    };
    if (loaders[panel]) loaders[panel]();
  });
});

// Mobile sidebar toggle
document.getElementById('sidebarToggle')?.addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

/* ═══════════════════════════════════════════
   CLOCK
═══════════════════════════════════════════ */
function startClock() {
  const el = document.getElementById('clock');
  const tick = () => { if (el) el.textContent = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }); };
  tick(); setInterval(tick, 1000);
}

/* ═══════════════════════════════════════════
   DASHBOARD
═══════════════════════════════════════════ */
async function loadDashboard() {
  if (!CONFIG_READY) { updateStatCards(0,0,0,0); return; }
  try {
    const [regs, evs, photos, msgs] = await Promise.all([
      SB.select('registrations', { select: 'id,full_name,sport,phone,status,created_at', order: 'created_at.desc', limit: 6 }),
      SB.select('events', { select: 'id' }),
      SB.select('gallery', { select: 'id' }),
      SB.select('messages', { select: 'id' })
    ]);
    updateStatCards(regs.length, evs.length, photos.length, msgs.length);
    renderDashRegs(regs);
  } catch(e) { console.error(e); }
}

function updateStatCards(r, e, p, m) {
  document.getElementById('ds-reg').textContent = r;
  document.getElementById('ds-ev').textContent  = e;
  document.getElementById('ds-ph').textContent  = p;
  document.getElementById('ds-msg').textContent = m;
}

function renderDashRegs(regs) {
  const body  = document.getElementById('dsRegBody');
  const empty = document.getElementById('dsRegEmpty');
  if (!regs.length) { body.innerHTML = ''; empty.style.display = 'block'; return; }
  empty.style.display = 'none';
  body.innerHTML = regs.map(r => `<tr>
    <td><strong>${r.full_name}</strong></td>
    <td>${r.sport}</td>
    <td>${r.phone}</td>
    <td>${fmtDate(r.created_at)}</td>
    <td><span class="badge ${badgeCls(r.status)}">${r.status}</span></td>
  </tr>`).join('');
}

function badgeCls(s) {
  return s === 'Approved' ? 'badge-appr' : s === 'Rejected' ? 'badge-rejc' : 'badge-pend';
}

/* ═══════════════════════════════════════════
   GALLERY
═══════════════════════════════════════════ */
async function loadGallery() {
  if (!CONFIG_READY) { toast('Configure Supabase to manage gallery.', 'err'); return; }
  try {
    allPhotos = await SB.select('gallery', { order: 'created_at.desc' });
    renderAdminGallery();
  } catch(e) { toast('Failed to load gallery.', 'err'); console.error(e); }
}

function filterAdminGallery() {
  const cat = document.getElementById('galFilter').value;
  const items = cat ? allPhotos.filter(p => p.category === cat) : allPhotos;
  renderAdminGalleryItems(items);
}

function renderAdminGallery() {
  document.getElementById('galCount').textContent = allPhotos.length;
  renderAdminGalleryItems(allPhotos);
}

function renderAdminGalleryItems(items) {
  const g  = document.getElementById('adminGallery');
  const em = document.getElementById('galEmpty');
  if (!items.length) { g.innerHTML = ''; em.style.display = 'block'; return; }
  em.style.display = 'none';
  g.innerHTML = items.map(p => `
    <div class="ag-item">
      <img src="${p.file_url}" alt="${p.caption || p.category}" loading="lazy"/>
      <div class="ag-cat">${p.category}</div>
      <div class="ag-overlay">
        <button class="ag-del" onclick="deletePhoto(${p.id},'${p.file_url}')">🗑 Delete</button>
      </div>
    </div>`).join('');
}

// ── Drag and drop ──
const uploadZone = document.getElementById('uploadZone');
uploadZone?.addEventListener('dragover', e => { e.preventDefault(); uploadZone.style.borderColor = 'var(--amber)'; });
uploadZone?.addEventListener('dragleave', () => { uploadZone.style.borderColor = ''; });
uploadZone?.addEventListener('drop', e => {
  e.preventDefault();
  uploadZone.style.borderColor = '';
  handleUpload({ files: e.dataTransfer.files });
});
document.getElementById('fileInput')?.addEventListener('change', function() { handleUpload(this); });

async function handleUpload(input) {
  const files = Array.from(input.files || []);
  if (!files.length) return;
  if (!CONFIG_READY) { toast('Configure Supabase to upload photos.', 'err'); return; }

  const cat  = document.getElementById('upCat').value;
  const cap  = document.getElementById('upCap').value.trim();
  const prog = document.getElementById('upProgress');
  const bar  = document.getElementById('progBar');
  const txt  = document.getElementById('upText');

  prog.style.display = 'block'; bar.style.width = '0%';
  let done = 0;
  const errors = [];

  for (const file of files) {
    txt.textContent = `Uploading ${done + 1} / ${files.length}…`;
    try {
      const ext  = file.name.split('.').pop();
      const path = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
      const url  = await SB.uploadImage(file, path);
      await SB.insert('gallery', { file_url: url, category: cat, caption: cap });
      done++;
      bar.style.width = (done / files.length * 100) + '%';
    } catch(e) {
      errors.push(file.name);
      console.error('Upload error:', e);
    }
  }

  setTimeout(() => { prog.style.display = 'none'; bar.style.width = '0%'; }, 800);
  if (errors.length) {
    toast(`${done} uploaded, ${errors.length} failed.`, 'err');
  } else {
    toast(`${done} photo(s) uploaded!`, 'ok');
  }
  document.getElementById('upCap').value = '';
  if (input.value !== undefined) input.value = '';
  await loadGallery();
}

async function deletePhoto(id, url) {
  if (!confirm('Delete this photo? This cannot be undone.')) return;
  try {
    // Extract storage path from URL
    const path = url.split('/object/public/' + STORAGE_BUCKET + '/')[1];
    if (path) await SB.deleteImage(path);
    await SB.delete('gallery', { id });
    allPhotos = allPhotos.filter(p => p.id !== id);
    renderAdminGallery();
    toast('Photo deleted.', 'ok');
  } catch(e) { toast('Delete failed.', 'err'); console.error(e); }
}

/* ═══════════════════════════════════════════
   EVENTS
═══════════════════════════════════════════ */
async function loadEvents() {
  if (!CONFIG_READY) return;
  try {
    const evs = await SB.select('events', { order: 'event_date.asc' });
    renderAdminEvents(evs);
  } catch(e) { toast('Failed to load events.', 'err'); }
}

function renderAdminEvents(evs) {
  const body  = document.getElementById('evBody');
  const empty = document.getElementById('evEmpty');
  const cnt   = document.getElementById('evCount');
  cnt.textContent = evs.length;
  if (!evs.length) { body.innerHTML = ''; empty.style.display = 'block'; return; }
  empty.style.display = 'none';
  body.innerHTML = evs.map(ev => `<tr>
    <td style="white-space:nowrap">${fmtDate(ev.event_date)}</td>
    <td><strong>${ev.title}</strong><br><span style="color:var(--gray);font-size:.76rem">${(ev.description||'').substring(0,60)}${(ev.description||'').length>60?'…':''}</span></td>
    <td>${ev.sport}</td>
    <td>${ev.venue}</td>
    <td><button class="tact red" onclick="deleteEvent(${ev.id})">Delete</button></td>
  </tr>`).join('');
}

async function addEvent() {
  const title = document.getElementById('evTitle').value.trim();
  const date  = document.getElementById('evDate').value;
  const sport = document.getElementById('evSport').value.trim() || 'General';
  const venue = document.getElementById('evVenue').value.trim() || 'TBD';
  const desc  = document.getElementById('evDesc').value.trim();
  if (!title || !date) { toast('Title and date are required.', 'err'); return; }
  if (!CONFIG_READY) { toast('Configure Supabase to save events.', 'err'); return; }
  try {
    await SB.insert('events', { title, event_date: date, sport, venue, description: desc });
    ['evTitle','evDate','evSport','evVenue','evDesc'].forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
    toast('Event added!', 'ok');
    await loadEvents();
  } catch(e) { toast('Failed to add event.', 'err'); console.error(e); }
}

async function deleteEvent(id) {
  if (!confirm('Delete this event?')) return;
  try {
    await SB.delete('events', { id });
    toast('Event deleted.', 'ok');
    await loadEvents();
  } catch(e) { toast('Delete failed.', 'err'); }
}

/* ═══════════════════════════════════════════
   REGISTRATIONS
═══════════════════════════════════════════ */
async function loadRegistrations() {
  if (!CONFIG_READY) return;
  try {
    allRegs = await SB.select('registrations', { order: 'created_at.desc' });
    renderRegs(allRegs);
  } catch(e) { toast('Failed to load registrations.', 'err'); }
}

function filterRegs() {
  const status = document.getElementById('regStatusFilter').value;
  const filtered = status ? allRegs.filter(r => r.status === status) : allRegs;
  renderRegs(filtered);
}

function renderRegs(regs) {
  const body  = document.getElementById('regBody');
  const empty = document.getElementById('regEmpty');
  const cnt   = document.getElementById('regCount');
  cnt.textContent = regs.length;
  if (!regs.length) { body.innerHTML = ''; empty.style.display = 'block'; return; }
  empty.style.display = 'none';
  body.innerHTML = regs.map(r => `<tr>
    <td><strong>${r.full_name}</strong></td>
    <td>${r.sport}</td>
    <td>${r.parent || '—'}</td>
    <td>${r.phone}</td>
    <td><a href="mailto:${r.email}" style="color:var(--amber);text-decoration:none;">${r.email}</a></td>
    <td style="white-space:nowrap">${fmtDate(r.created_at)}</td>
    <td><span class="badge ${badgeCls(r.status)}">${r.status}</span></td>
    <td><div class="tact-row">
      <button class="tact grn" onclick="updateRegStatus(${r.id},'Approved')">✓</button>
      <button class="tact red" onclick="updateRegStatus(${r.id},'Rejected')">✗</button>
      <button class="tact" onclick="deleteReg(${r.id})">🗑</button>
    </div></td>
  </tr>`).join('');
}

async function updateRegStatus(id, status) {
  try {
    await SB.update('registrations', { id }, { status });
    const r = allRegs.find(x => x.id === id);
    if (r) r.status = status;
    renderRegs(allRegs);
    toast(`Marked as ${status}.`, 'ok');
  } catch(e) { toast('Update failed.', 'err'); }
}

async function deleteReg(id) {
  if (!confirm('Delete this registration?')) return;
  try {
    await SB.delete('registrations', { id });
    allRegs = allRegs.filter(r => r.id !== id);
    renderRegs(allRegs);
    toast('Deleted.', 'ok');
  } catch(e) { toast('Delete failed.', 'err'); }
}

function exportCSV() {
  if (!allRegs.length) { toast('No registrations to export.', 'err'); return; }
  const header = ['Name','Sport','Parent','Phone','Email','DOB','Status','Date'];
  const rows = allRegs.map(r => [
    r.full_name, r.sport, r.parent||'', r.phone, r.email,
    r.dob||'', r.status, fmtDate(r.created_at)
  ].map(v => `"${(v||'').replace(/"/g,'""')}"`).join(','));
  const csv = [header.join(','), ...rows].join('\n');
  const a = document.createElement('a');
  a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
  a.download = 'registrations_' + new Date().toISOString().slice(0,10) + '.csv';
  a.click();
  toast('CSV exported!', 'ok');
}

/* ═══════════════════════════════════════════
   ACHIEVEMENTS
═══════════════════════════════════════════ */
async function loadAchievements() {
  if (!CONFIG_READY) return;
  try {
    const achs = await SB.select('achievements', { order: 'year.desc' });
    renderAdminAchs(achs);
  } catch(e) { toast('Failed to load achievements.', 'err'); }
}

function renderAdminAchs(achs) {
  document.getElementById('acBody').innerHTML = achs.map(a => `<tr>
    <td>${a.year}</td>
    <td><strong>${a.title}</strong><br><span style="color:var(--gray);font-size:.76rem">${(a.description||'').substring(0,60)}</span></td>
    <td>${a.badge || '—'}</td>
    <td>${a.is_default ? '<span class="badge badge-dflt">Default</span>' : ''}</td>
    <td>${!a.is_default ? `<button class="tact red" onclick="deleteAch(${a.id})">Delete</button>` : '—'}</td>
  </tr>`).join('');
}

async function addAchievement() {
  const title = document.getElementById('acTitle').value.trim();
  const year  = +document.getElementById('acYear').value;
  const desc  = document.getElementById('acDesc').value.trim();
  const badge = document.getElementById('acBadge').value.trim();
  if (!title || !year) { toast('Title and year are required.', 'err'); return; }
  if (!CONFIG_READY) { toast('Configure Supabase to save achievements.', 'err'); return; }
  try {
    await SB.insert('achievements', { title, year, description: desc, badge, is_default: false });
    ['acTitle','acYear','acDesc','acBadge'].forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
    toast('Achievement added!', 'ok');
    await loadAchievements();
  } catch(e) { toast('Failed to add.', 'err'); console.error(e); }
}

async function deleteAch(id) {
  if (!confirm('Delete this achievement?')) return;
  try {
    await SB.delete('achievements', { id });
    toast('Deleted.', 'ok');
    await loadAchievements();
  } catch(e) { toast('Delete failed.', 'err'); }
}

/* ═══════════════════════════════════════════
   MESSAGES
═══════════════════════════════════════════ */
async function loadMessages() {
  if (!CONFIG_READY) return;
  try {
    allMsgs = await SB.select('messages', { order: 'created_at.desc' });
    renderMsgs(allMsgs);
  } catch(e) { toast('Failed to load messages.', 'err'); }
}

function renderMsgs(msgs) {
  const body  = document.getElementById('msgBody');
  const empty = document.getElementById('msgEmpty');
  const cnt   = document.getElementById('msgCount');
  cnt.textContent = msgs.length;
  if (!msgs.length) { body.innerHTML = ''; empty.style.display = 'block'; return; }
  empty.style.display = 'none';
  body.innerHTML = msgs.map(m => `<tr>
    <td><strong>${m.name}</strong></td>
    <td><a href="mailto:${m.email}" style="color:var(--amber);text-decoration:none;">${m.email}</a></td>
    <td>${m.subject}</td>
    <td style="max-width:200px;word-break:break-word;color:var(--gray);font-size:.8rem">${m.message}</td>
    <td style="white-space:nowrap">${fmtDate(m.created_at)}</td>
    <td><button class="tact red" onclick="deleteMsg(${m.id})">🗑</button></td>
  </tr>`).join('');
}

async function deleteMsg(id) {
  if (!confirm('Delete this message?')) return;
  try {
    await SB.delete('messages', { id });
    allMsgs = allMsgs.filter(m => m.id !== id);
    renderMsgs(allMsgs);
    toast('Deleted.', 'ok');
  } catch(e) { toast('Delete failed.', 'err'); }
}

async function clearAllMsgs() {
  if (!confirm('Delete ALL messages? This cannot be undone.')) return;
  try {
    await SB.deleteAll('messages');
    allMsgs = []; renderMsgs([]);
    toast('All messages cleared.', 'ok');
  } catch(e) { toast('Failed.', 'err'); }
}

/* ═══════════════════════════════════════════
   CONTACT INFO
═══════════════════════════════════════════ */
async function loadContactInfoForm() {
  if (!CONFIG_READY) { toast('Configure Supabase to edit contact info.', 'err'); return; }
  try {
    const s = await SB.getSettings();
    const map = {
      ciName:'academy_name', ciTag:'tagline', ciA1:'address_line1', ciA2:'address_line2',
      ciPh1:'phone_primary', ciPh2:'phone_admissions', ciEm1:'email_general', ciEm2:'email_admissions',
      ciHrs:'working_hours', ciFb:'facebook_url', ciIg:'instagram_url', ciYt:'youtube_url', ciMap:'maps_embed'
    };
    Object.entries(map).forEach(([elId, key]) => {
      const el = document.getElementById(elId);
      if (el && s[key] !== undefined) el.value = s[key];
    });
  } catch(e) { toast('Failed to load settings.', 'err'); }
}

async function saveContactInfo() {
  if (!CONFIG_READY) { toast('Configure Supabase first.', 'err'); return; }
  const map = {
    ciName:'academy_name', ciTag:'tagline', ciA1:'address_line1', ciA2:'address_line2',
    ciPh1:'phone_primary', ciPh2:'phone_admissions', ciEm1:'email_general', ciEm2:'email_admissions',
    ciHrs:'working_hours', ciFb:'facebook_url', ciIg:'instagram_url', ciYt:'youtube_url', ciMap:'maps_embed'
  };
  try {
    await Promise.all(Object.entries(map).map(([elId, key]) => {
      const el = document.getElementById(elId);
      return el ? SB.setSetting(key, el.value.trim()) : Promise.resolve();
    }));
    toast('Contact info saved! Public site will show updates on next load.', 'ok');
  } catch(e) { toast('Save failed.', 'err'); console.error(e); }
}

/* ═══════════════════════════════════════════
   SETTINGS
═══════════════════════════════════════════ */
async function changePassword() {
  if (!CONFIG_READY) { toast('Configure Supabase first.', 'err'); return; }
  const cur = document.getElementById('sCur').value;
  const nw  = document.getElementById('sNew').value;
  const con = document.getElementById('sCon').value;

  try {
    const s = await SB.getSettings();
    const stored = s['admin_password'] || 'academy2025';
    if (cur !== stored)     { toast('Current password is incorrect.', 'err'); return; }
    if (nw.length < 8)      { toast('New password must be at least 8 characters.', 'err'); return; }
    if (nw !== con)         { toast('Passwords do not match.', 'err'); return; }
    await SB.setSetting('admin_password', nw);
    ['sCur','sNew','sCon'].forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
    toast('Password updated successfully!', 'ok');
  } catch(e) { toast('Update failed.', 'err'); console.error(e); }
}

async function clearTable(table) {
  const labels = { registrations:'all registrations', messages:'all messages', gallery:'all gallery photos and storage files' };
  if (!confirm(`Permanently delete ${labels[table]}? This cannot be undone.`)) return;
  if (!CONFIG_READY) { toast('Configure Supabase first.', 'err'); return; }
  try {
    if (table === 'gallery') {
      // Delete storage files first
      const photos = await SB.select('gallery');
      for (const p of photos) {
        const path = p.file_url.split('/object/public/' + STORAGE_BUCKET + '/')[1];
        if (path) await SB.deleteImage(path);
      }
    }
    await SB.deleteAll(table);
    toast(`Cleared all ${labels[table]}.`, 'ok');
    await loadDashboard();
  } catch(e) { toast('Operation failed.', 'err'); console.error(e); }
}
