// ============================================================
//  PUBLIC SITE JAVASCRIPT
// ============================================================

/* ── NAV ── */
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger?.addEventListener('click', () => mobileMenu.classList.toggle('open'));
mobileMenu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileMenu.classList.remove('open')));

/* ── HERO STAT COUNTER ── */
function animateCounters() {
  document.querySelectorAll('[data-target]').forEach(el => {
    const target = +el.dataset.target;
    let cur = 0;
    const step = Math.ceil(target / 55);
    const t = setInterval(() => {
      cur = Math.min(cur + step, target);
      el.textContent = cur.toLocaleString('en-IN') + (target >= 100 ? '+' : '');
      if (cur >= target) clearInterval(t);
    }, 22);
  });
}
new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) { animateCounters(); }
}, { threshold: 0.3 }).observe(document.getElementById('hero'));

/* ── LIGHTBOX ── */
const lightbox = document.getElementById('lightbox');
document.getElementById('lbClose')?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
function openLightbox(src, cap) {
  document.getElementById('lbImg').src = src;
  document.getElementById('lbCap').textContent = cap || '';
  lightbox.classList.add('open');
}
function closeLightbox() { lightbox.classList.remove('open'); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

/* ── GALLERY FILTER ── */
let allPhotos = [];
document.querySelectorAll('.gtab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.gtab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderPublicGallery(btn.dataset.cat);
  });
});

function renderPublicGallery(cat = 'All') {
  const g = document.getElementById('publicGallery');
  const items = cat === 'All' ? allPhotos : allPhotos.filter(p => p.category === cat);
  if (!items.length) {
    g.innerHTML = '<div class="gallery-empty">No photos in this category yet. Check back soon!</div>';
    return;
  }
  g.innerHTML = items.map(p => `
    <div class="gallery-item" onclick="openLightbox('${p.file_url}','${(p.caption||p.category).replace(/'/g,"\\'")}')">
      <img src="${p.file_url}" alt="${p.caption || p.category}" loading="lazy"/>
      <div class="glabel">${p.caption || p.category}</div>
    </div>`).join('');
}

/* ── REGISTRATION FORM ── */
async function submitReg() {
  const fn     = document.getElementById('rFn').value.trim();
  const ln     = document.getElementById('rLn').value.trim();
  const dob    = document.getElementById('rDob').value;
  const sport  = document.getElementById('rSport').value;
  const parent = document.getElementById('rParent').value.trim();
  const phone  = document.getElementById('rPhone').value.trim();
  const email  = document.getElementById('rEmail').value.trim();
  const exp    = document.getElementById('rExp').value.trim();
  const errEl  = document.getElementById('regErr');
  const okEl   = document.getElementById('regOk');
  const btn    = document.getElementById('regBtn');

  errEl.classList.remove('show'); okEl.classList.remove('show');
  if (!fn || !ln || !dob || !sport || !parent || !phone || !email) {
    errEl.textContent = 'Please fill in all required fields.';
    errEl.classList.add('show'); return;
  }

  btn.disabled = true; btn.textContent = 'Submitting…';
  try {
    await SB.insert('registrations', {
      full_name: `${fn} ${ln}`, dob, sport, parent, phone, email, experience: exp
    });
    okEl.classList.add('show');
    ['rFn','rLn','rDob','rSport','rParent','rPhone','rEmail','rExp'].forEach(id => {
      const el = document.getElementById(id); if (el) el.value = '';
    });
  } catch (e) {
    errEl.textContent = 'Submission failed. Please try again or call us directly.';
    errEl.classList.add('show');
    console.error(e);
  } finally {
    btn.disabled = false; btn.textContent = 'Submit Enrollment';
  }
}

/* ── CONTACT FORM ── */
async function submitContact() {
  const name  = document.getElementById('cName').value.trim();
  const email = document.getElementById('cEmail').value.trim();
  const subj  = document.getElementById('cSubj').value.trim();
  const msg   = document.getElementById('cMsg').value.trim();
  const errEl = document.getElementById('ctErr');
  const okEl  = document.getElementById('ctOk');
  const btn   = document.getElementById('ctBtn');

  errEl.classList.remove('show'); okEl.classList.remove('show');
  if (!name || !email || !msg) {
    errEl.textContent = 'Please fill in Name, Email, and Message.';
    errEl.classList.add('show'); return;
  }

  btn.disabled = true; btn.textContent = 'Sending…';
  try {
    await SB.insert('messages', { name, email, subject: subj || 'General Enquiry', message: msg });
    okEl.classList.add('show');
    ['cName','cEmail','cSubj','cMsg'].forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
  } catch (e) {
    errEl.textContent = 'Could not send message. Please email us directly.';
    errEl.classList.add('show');
    console.error(e);
  } finally {
    btn.disabled = false; btn.textContent = 'Send Message';
  }
}

/* ── LOAD SETTINGS / CONTACT INFO ── */
async function loadSettings(s) {
  // Hero eyebrow
  const tag = document.getElementById('siteTagline');
  if (tag && s.tagline) tag.textContent = s.tagline;

  // Contact band
  const band = document.getElementById('bandGrid');
  if (band) {
    band.innerHTML = `
      <div class="band-item"><div class="band-icon">📍</div><div><h4>Address</h4><p>${s.address_line1 || ''}<br>${s.address_line2 || ''}</p></div></div>
      <div class="band-item"><div class="band-icon">📞</div><div><h4>Phone</h4><p>${s.phone_primary || ''}<br>${s.phone_admissions || ''}</p></div></div>
      <div class="band-item"><div class="band-icon">✉️</div><div><h4>Email</h4><p>${s.email_general || ''}<br>${s.email_admissions || ''}</p></div></div>
      <div class="band-item"><div class="band-icon">🕐</div><div><h4>Hours</h4><p>${s.working_hours || ''}</p></div></div>`;
  }

  // Contact section
  const det = document.getElementById('contactDetails');
  if (det) {
    det.innerHTML = `
      <div class="cd-item"><div class="cd-icon">📍</div><div><h4>Address</h4><p>${s.address_line1 || ''}, ${s.address_line2 || ''}</p></div></div>
      <div class="cd-item"><div class="cd-icon">📞</div><div><h4>Phone</h4><p>${s.phone_primary || ''} (General)<br>${s.phone_admissions || ''} (Admissions)</p></div></div>
      <div class="cd-item"><div class="cd-icon">✉️</div><div><h4>Email</h4><p>${s.email_general || ''}<br>${s.email_admissions || ''}</p></div></div>
      <div class="cd-item"><div class="cd-icon">🕐</div><div><h4>Hours</h4><p>${s.working_hours || ''}</p></div></div>
      <div class="cd-item"><div class="cd-icon">🌐</div><div><h4>Follow Us</h4>
        <div class="social-row">
          <a class="social-btn" href="${s.facebook_url||'#'}" target="_blank" title="Facebook">📘</a>
          <a class="social-btn" href="${s.instagram_url||'#'}" target="_blank" title="Instagram">📷</a>
          <a class="social-btn" href="${s.youtube_url||'#'}" target="_blank" title="YouTube">▶️</a>
        </div>
      </div></div>`;
  }

  // Reg phone
  const rph = document.getElementById('regPhone');
  if (rph && s.phone_primary) rph.textContent = '📞 ' + s.phone_primary;

  // Map
  const mw = document.getElementById('mapWrap');
  if (mw && s.maps_embed && s.maps_embed.includes('<iframe')) {
    mw.innerHTML = s.maps_embed;
    mw.style.border = 'none'; mw.style.background = 'transparent';
  }
}

/* ── RENDER ACHIEVEMENTS ── */
function renderAchievements(data) {
  const g = document.getElementById('achGrid');
  if (!data.length) { g.innerHTML = '<p style="color:var(--gray)">No achievements yet.</p>'; return; }
  g.innerHTML = data.map(a => `
    <div class="ach-card">
      <div class="ach-year">${a.year}</div>
      <h3>${a.title}</h3>
      <p>${a.description || ''}</p>
      ${a.badge ? `<div class="ach-badge">${a.badge}</div>` : ''}
    </div>`).join('');
}

/* ── RENDER EVENTS ── */
function renderEvents(data) {
  const el = document.getElementById('publicEvents');
  if (!data.length) { el.innerHTML = '<p class="ev-empty">No upcoming events. Check back soon!</p>'; return; }
  el.innerHTML = '<div class="ev-list">' + data.map(ev => {
    const d   = new Date(ev.event_date);
    const day = d.toLocaleDateString('en-IN', { day: '2-digit' });
    const mon = d.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase();
    return `<div class="ev-card">
      <div class="ev-date"><div class="ev-day">${day}</div><div class="ev-mon">${mon}</div></div>
      <div class="ev-body">
        <h3>${ev.title}</h3>
        <p>${ev.description || ''}</p>
        <div class="ev-tags">
          <span class="ev-tag">🏟️ ${ev.venue || 'TBD'}</span>
          <span class="ev-tag">🎯 ${ev.sport || 'General'}</span>
        </div>
      </div>
      <button class="ev-cta" onclick="document.getElementById('registration').scrollIntoView({behavior:'smooth'})">Register →</button>
    </div>`;
  }).join('') + '</div>';
}

/* ── BOOT ── */
async function boot() {
  if (!CONFIG_READY) {
    // Show demo mode with placeholders
    document.getElementById('achGrid').innerHTML = '<p class="ach-loading">⚠️ Configure Supabase in js/config.js to load live data.</p>';
    document.getElementById('publicGallery').innerHTML = '<div class="gallery-empty">⚠️ Configure Supabase in js/config.js to load photos.</div>';
    document.getElementById('publicEvents').innerHTML = '<p class="ev-loading">⚠️ Configure Supabase in js/config.js to load events.</p>';
    return;
  }

  try {
    const [settings, achievements, events, photos] = await Promise.all([
      SB.getSettings(),
      SB.select('achievements', { order: 'year.desc' }),
      SB.select('events',       { order: 'event_date.asc' }),
      SB.select('gallery',      { order: 'created_at.desc' })
    ]);

    loadSettings(settings);
    renderAchievements(achievements);
    renderEvents(events);
    allPhotos = photos;
    renderPublicGallery('All');
  } catch (e) {
    console.error('Failed to load data:', e);
    toast('Could not connect to database. Check your Supabase config.', 'err');
  }
}

boot();
