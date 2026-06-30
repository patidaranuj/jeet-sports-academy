# Champions Sports Academy — Setup & Deployment Guide

This is a **complete website + admin panel**, backed by **Supabase** (free
cloud database + image storage), so data and photos are visible to
**anyone, from anywhere** — not just stored in your browser.

---

## 📁 What's in this ZIP

```
sports-academy/
├── index.html              ← Public website
├── admin.html               ← Admin panel (separate page)
├── supabase_setup.sql       ← Run this once in Supabase
├── css/
│   ├── style.css             (public site styling)
│   └── admin.css             (admin panel styling — no overlaps, clean grid)
├── js/
│   ├── config.js             ← YOU EDIT THIS (Supabase keys)
│   ├── supabase.js           (database/storage connector)
│   ├── public.js             (public site logic)
│   └── admin.js              (admin panel logic)
```

---

## 🚀 PART 1 — Create your free Supabase backend (10 minutes)

Supabase gives you a free PostgreSQL database + file storage + REST API.
Free tier: 500 MB database, 1 GB file storage, unlimited API requests.

### Step 1: Create account & project
1. Go to **https://supabase.com** → Sign up free (GitHub login is fastest)
2. Click **"New Project"**
3. Fill in:
   - **Name:** `champions-academy`
   - **Database password:** set a strong password (save it somewhere safe)
   - **Region:** pick closest to your users (e.g. Mumbai/Singapore for India)
4. Click **Create Project** — wait ~2 minutes for it to provision

### Step 2: Run the database setup script
1. In your Supabase project, click **SQL Editor** in the left sidebar
2. Click **New Query**
3. Open `supabase_setup.sql` from this ZIP, copy **all** of it
4. Paste into the SQL Editor and click **Run** (bottom right)
5. You should see "Success. No rows returned" — this created all your tables

### Step 3: Create the image storage bucket
1. Click **Storage** in the left sidebar
2. Click **New Bucket**
3. Name it exactly: `gallery`
4. Toggle **Public bucket** → **ON** (important — this lets images display on your site)
5. Click **Create Bucket**

### Step 4: Get your API credentials
1. Click the **⚙️ Settings** icon (bottom of left sidebar) → **API**
2. You'll see two values you need:
   - **Project URL** — looks like `https://abcdefgh.supabase.co`
   - **anon / public key** — a long string starting with `eyJ...`
3. Keep this tab open, you'll need to copy these next

---

## 🔧 PART 2 — Connect your website to Supabase

1. Open `js/config.js` in any text editor (Notepad, VS Code, etc.)
2. Replace the two placeholder lines:

```js
const SUPABASE_URL  = 'https://YOUR_PROJECT_ID.supabase.co';   // ← paste your Project URL
const SUPABASE_ANON = 'YOUR_ANON_KEY_HERE';                     // ← paste your anon key
```

3. Save the file. That's it — your site is now wired to your live database.

> 🔒 **Is it safe to put this key in client-side code?** Yes. The `anon` key
> is specifically designed to be public — it's protected by Row Level
> Security (RLS) rules, which the setup script already configured. Never
> use the `service_role` key in frontend code (we don't use it here).

---

## 💻 PART 3 — Test it locally before deploying

You can't just double-click `index.html` because browsers block some
features when run directly from disk. Use a simple local server instead:

**Option A — Python (most computers already have this):**
```bash
cd sports-academy
python3 -m http.server 8000
```
Then open: `http://localhost:8000`

**Option B — VS Code:**
Install the "Live Server" extension → right-click `index.html` → "Open with Live Server"

**Option C — Node.js:**
```bash
npx serve sports-academy
```

Test checklist:
- [ ] Homepage loads, hero stats animate
- [ ] Scroll to Gallery — should say "No photos in this category yet" (expected, empty so far)
- [ ] Fill out the Registration form → submit → check Supabase Dashboard → Table Editor → `registrations` table — your entry should appear
- [ ] Go to `/admin.html` → login with `admin` / `academy2025`
- [ ] Upload a test photo in Gallery tab → it should appear instantly on the public Gallery section
- [ ] Add a test Event → check it shows on public Events section

---

## 🌍 PART 4 — Deploy live (so anyone can access it)

Once local testing works, deploy with any of these **free** options:

### Option A: Netlify (easiest — drag & drop)
1. Go to **https://netlify.com** → sign up free
2. Drag your whole `sports-academy` folder onto the Netlify dashboard
3. Done! You get a live URL like `champions-academy.netlify.app`
4. To use your own domain: Site Settings → Domain Management → Add custom domain

### Option B: Vercel
1. Go to **https://vercel.com** → sign up free
2. Click "Add New Project" → "Upload" (or connect GitHub)
3. Upload the folder, deploy
4. Live instantly with HTTPS

### Option C: GitHub Pages (free, good for long-term)
1. Create a free GitHub account at **https://github.com**
2. Create a new repository, e.g. `champions-academy`
3. Upload all the files/folders from this ZIP into the repo
4. Go to repo **Settings → Pages**
5. Source: `Deploy from a branch` → `main` → `/ (root)` → Save
6. Live at: `https://yourusername.github.io/champions-academy`

### Option D: Traditional hosting (Hostinger, GoDaddy, Bluehost)
1. Buy hosting (~₹100–250/month) + domain (~₹800/year)
2. Login to **cPanel → File Manager → public_html**
3. Upload all files/folders from this ZIP, preserving the folder structure
4. Visit your domain — live!

> ⚠️ Whichever option you choose, make sure all 4 folders/files
> (`index.html`, `admin.html`, `css/`, `js/`) are uploaded together,
> keeping the same folder structure.

---

## 🔐 PART 5 — Secure your admin panel

**Change the default password immediately:**
1. Go to `yourdomain.com/admin.html`
2. Login with `admin` / `academy2025`
3. Click **Settings** in the sidebar
4. Enter current password, set a new strong password (8+ characters)
5. Click **Update Password**

This updates the password stored in your Supabase `settings` table — it
will be required for all future logins, from any device.

> 💡 **Optional extra security:** Right now anyone who finds
> `/admin.html` can attempt to log in. For a small academy this is
> usually fine since the password is private. If you want stronger
> protection later, you can add Supabase Auth (real user accounts) —
> let me know if you'd like this upgraded.

---

## 🖼️ PART 6 — Replacing placeholder content with real photos

### Hero background image
Open `css/style.css`, find `#hero {` and add a background image line:
```css
#hero {
  background-image: url('your-hero-photo.jpg');
  background-size: cover;
  background-position: center;
  /* keep the existing gradient as overlay by layering it: */
  background-image: linear-gradient(135deg, rgba(10,22,40,.75), rgba(30,45,69,.75)), url('your-hero-photo.jpg');
}
```
Upload your photo into a new `images/` folder and reference it as `url('images/hero.jpg')`.

### About section photo
In `index.html`, find the `.about-img-box` div and replace the placeholder SVG with:
```html
<img src="images/about.jpg" alt="Academy" style="width:100%;height:100%;object-fit:cover;"/>
```

### Gallery / Events / Achievements
All managed live from the **Admin Panel** — no code editing needed:
- **Gallery →** Upload Photos (drag & drop or click to browse)
- **Events →** Add New Event form
- **Achievements →** Add Achievement form

---

## 🛠️ Troubleshooting

| Problem | Fix |
|---|---|
| "Configure Supabase" warnings everywhere | You haven't edited `js/config.js` yet |
| Photos won't upload | Check the `gallery` bucket is set to **Public** in Supabase Storage |
| Registration form doesn't save | Open browser console (F12) for the error; check Supabase Table Editor → `registrations` has RLS policies (the setup script adds these automatically) |
| Admin login fails | Default is `admin` / `academy2025` unless you already changed it from Settings |
| Site looks unstyled | Make sure `css/` and `js/` folders are uploaded alongside `index.html`, not separately |
| CORS / fetch errors in console | Double check `SUPABASE_URL` has no trailing slash and starts with `https://` |

---

## 📊 Monitoring usage (Supabase free tier limits)

- **Database:** 500 MB (plenty — thousands of registrations/events fit easily)
- **Storage:** 1 GB (roughly 2,000–4,000 compressed photos)
- **Bandwidth:** 2 GB/month free egress

Check usage anytime: Supabase Dashboard → **Settings → Usage**

If you outgrow the free tier, Supabase Pro starts at $25/month with much higher limits.

---

## ✅ Quick-start checklist

- [ ] Created Supabase account + project
- [ ] Ran `supabase_setup.sql` in SQL Editor
- [ ] Created `gallery` storage bucket (set to Public)
- [ ] Copied Project URL + anon key into `js/config.js`
- [ ] Tested locally — registration form saves, admin login works
- [ ] Deployed to Netlify / Vercel / GitHub Pages / hosting provider
- [ ] Changed admin password from default
- [ ] Uploaded real photos via Admin → Gallery
- [ ] Updated Contact Info from Admin → Contact Info tab

You're live! 🎉
