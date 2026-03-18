# LUCY STUDIO 🎬

**AI Video Agent powered by Decart · Auth & Cloud powered by Supabase · Hosted on Cloudflare Pages**

Transform yourself in real-time using AI avatars — record, download or save to the cloud.

---

## ✨ Features

- 🎭 **27+ AI Avatars** — Cartoon, Anime, Personas categories
- 📸 **Custom Upload** — Use your own reference images
- ⏺️ **Recording** — Up to 10 min, up to 4K quality
- ☁️ **Cloud Saves** — Supabase Storage (requires account)
- 📂 **My Recordings** — View, download or delete your cloud recordings
- 👤 **Auth** — Email/password + Magic Link (Supabase Auth)
- 🌐 **PWA** — Installable app on mobile/desktop
- ⚙️ **Settings** — Camera selection, ratio, quality, background prompt

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/lucy-studio.git
cd lucy-studio
npm install
```

### 2. Set up Supabase

1. Go to [supabase.com](https://supabase.com) → Create new project
2. Open **SQL Editor** → paste and run `supabase/schema.sql`
3. Go to **Storage** → Create bucket named `recordings` (set to **Public**)
4. Add storage policies as described in the SQL file comments
5. Copy your project URL and anon key from **Settings > API**

### 3. Configure Environment

```bash
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
```

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run Locally

```bash
npm run dev
# Opens at http://localhost:5173
```

---

## 🌩️ Deploy to Cloudflare Pages

### Option A — CLI (recommended)

```bash
npm run build
npx wrangler pages deploy dist --project-name=lucy-studio
```

### Option B — GitHub Integration (auto-deploy on push)

1. Push this repo to GitHub
2. Go to [Cloudflare Dashboard](https://dash.cloudflare.com) → **Pages** → **Create a project**
3. Connect your GitHub repo → Select branch: `main`
4. Build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
5. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Click **Save and Deploy** ✅

---

## 📁 Project Structure

```
lucy-studio/
├── index.html          # Main HTML
├── src/
│   ├── main.js         # App logic (Decart AI + Supabase)
│   ├── supabase.js     # Supabase client & helpers
│   └── style.css       # All styles
├── public/
│   └── icons/          # PWA icons (add manually or generate)
├── supabase/
│   └── schema.sql      # DB schema, RLS policies, triggers
├── vite.config.js      # Vite + PWA config
├── wrangler.toml       # Cloudflare Pages config
├── package.json
├── .env.example
└── .gitignore
```

---

## 🔑 Tech Stack

| Layer | Technology |
|-------|-----------|
| AI Video | [Decart AI](https://decart.ai) — `lucy_2_rt` model |
| Auth & DB | [Supabase](https://supabase.com) (PostgreSQL + Auth) |
| Storage | [Supabase Storage](https://supabase.com/storage) |
| Hosting | [Cloudflare Pages](https://pages.cloudflare.com) |
| Build | [Vite](https://vitejs.dev) + PWA plugin |

---

## 🛡️ Security Notes

- The **Supabase anon key** is safe to expose in frontend (it's public by design)
- **Row Level Security (RLS)** is enabled — users can only access their own data
- The **Decart API key** in this build is already configured for your account
- Never commit `.env.local` to Git (it's in `.gitignore`)

---

## 📱 PWA — Install as App

On mobile: open in Chrome/Safari → **Add to Home Screen**  
On desktop: look for the install icon in the browser address bar

---

Made with ❤️ by ChetuStra · Powered by Decart AI
