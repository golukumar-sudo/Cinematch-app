# CineMatch v2 — Complete Deployment Guide

## Your live site: https://voluble-donut-af311e.netlify.app

## What's included
- `index.html` — Full frontend (Discover, Watchlist, Trending pages)
- `netlify/functions/recommend.js` — AI recommendations endpoint
- `netlify/functions/trending.js` — Trending/acclaimed films endpoint
- `netlify.toml` — Netlify build config

## Deploy in 3 steps

### Step 1 — Upload the new files
1. Go to your Netlify dashboard: https://app.netlify.com
2. Find your site **voluble-donut-af311e**
3. Go to **Deploys** tab → drag and drop this entire `cinematch-v2` folder

### Step 2 — Set your API key
1. In your Netlify site → **Site configuration** → **Environment variables**
2. Click **Add a variable**
3. Key: `ANTHROPIC_API_KEY`
4. Value: your key from https://console.anthropic.com/settings/keys
5. Click **Save**

### Step 3 — Redeploy
1. Go to **Deploys** tab
2. Click **Trigger deploy** → **Deploy site**
3. Wait ~30 seconds — your site is now fully live!

## Features
- 🔍 AI-powered movie search (natural language)
- 🎭 Genre filter chips (Action, Comedy, Drama, etc.)
- 💾 Persistent watchlist (localStorage)
- 📈 Trending page (Acclaimed / Hidden Gems / Recent)
- 🎬 Detail modal with IMDb link + YouTube trailer search
- ⭐ Real IMDb ratings and direct links
- 📱 Fully responsive
