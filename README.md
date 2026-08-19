# FoodShare Campus 🍲

A simple full-stack web app where students can post surplus food (from hostels,
events, mess halls, club meetings) so others can claim it instead of it going
to waste.

- **Backend:** Node.js + Express (REST API, in-memory data store)
- **Frontend:** Vanilla HTML / CSS / JS (served by the same Express app)
- **Deployment:** Single Node web service — works on Render, Railway, or
  similar. (No separate frontend/backend deploy needed.)

---

## 1. Run it locally

```bash
npm install
npm start
```

Open **http://localhost:3000** in your browser.

### API endpoints
| Method | Route                     | Description                     |
|--------|---------------------------|----------------------------------|
| GET    | `/api/health`             | Health check                    |
| GET    | `/api/food`                | List all food (available first) |
| POST   | `/api/food`                 | Post new surplus food           |
| PATCH  | `/api/food/:id/claim`       | Claim a food item               |
| DELETE | `/api/food/:id`             | Remove a listing                |

---

## 2. Three-environment Git workflow (dev → test → main)

This sets up three branches representing three environments, then promotes
code between them.

### a) Create the GitHub repo
1. Go to GitHub → **New repository** → name it `foodshare-campus` → **Create**.
2. In this project folder, initialize git and push:

```bash
cd foodshare-campus
git init
git add .
git commit -m "Initial commit: FoodShare Campus app"
git branch -M main
git remote add origin https://github.com/<your-username>/foodshare-campus.git
git push -u origin main
```

### b) Create the dev and test branches
```bash
git checkout -b dev
git push -u origin dev

git checkout -b test
git push -u origin test

git checkout main
```

You now have three branches on GitHub: `dev`, `test`, `main`.

### c) Make changes on `dev` and commit
```bash
git checkout dev
# ... make a small change, e.g. edit public/index.html or style.css ...
git add .
git commit -m "Add feature / fix on dev"
git push origin dev
```

### d) Promote dev → test
```bash
git checkout test
git merge dev
git push origin test
```

Deploy/preview the `test` branch somewhere (or just review it) to verify
things work before going to production.

### e) Promote test → main (production)
```bash
git checkout main
git merge test
git push origin main
```

`main` now contains the verified production-ready code.

---

## 3. Deploy from `main` (Render — recommended, free, simplest for Node)

1. Go to **https://render.com** → sign up / log in with GitHub.
2. Click **New +** → **Web Service**.
3. Connect your `foodshare-campus` GitHub repo.
4. Configure:
   - **Branch:** `main`  ⬅️ (production branch)
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance type:** Free
5. Click **Create Web Service**.
6. Render builds and deploys automatically. When done, you'll get a URL like:
   `https://foodshare-campus.onrender.com`
7. Open that URL — your production app is live, deployed from `main`.

**Every future update:** merge `dev → test → main` as above, then `git push
origin main`. Render auto-redeploys `main` on every push (auto-deploy is on
by default).

### Alternative platforms
- **Railway** (railway.app): New Project → Deploy from GitHub repo → select
  `main` branch → it auto-detects Node and runs `npm start`.
- **Vercel**: works too, but since this is a traditional Express server (not
  serverless functions), Render/Railway is simpler — no code restructuring
  needed. If you must use Vercel, you'd need to wrap `server.js` as a
  serverless function or use Vercel's Node server preset.

---

## 4. Verify deployment

Visit your Render/Railway URL (e.g. `https://foodshare-campus.onrender.com`)
and confirm:
- The homepage loads with the "Share Surplus Food" form and listings.
- Posting a new food item shows up in "Available Food Near You".
- Clicking "Claim This Food" marks it claimed.
- `GET https://<your-url>/api/health` returns `{"status":"ok", ...}`.

That confirms the app is live and running from the `main` (production) branch.
