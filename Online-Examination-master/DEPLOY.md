# Deploy ExamGuard

Deploy **frontend** (Vercel) + **backend** (Render) + **database** (MongoDB Atlas).

---

## Step 1 — MongoDB Atlas (free database)

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas) and create a free account.
2. Create a **free cluster** (M0).
3. Database Access → Add user (username + password).
4. Network Access → Add IP → **Allow access from anywhere** (`0.0.0.0/0`) for cloud deploy.
5. Connect → Drivers → copy connection string, e.g.:
   ```
   mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/examguard
   ```

---

## Step 2 — Deploy backend on Render

1. Push your project to **GitHub**.
2. Go to [render.com](https://render.com) → New → **Web Service**.
3. Connect your repo, set:
   - **Root directory:** `backend`
   - **Build command:** `npm install`
   - **Start command:** `npm start`
4. Add **Environment variables:**

   | Key | Value |
   |---|---|
   | `MONGODB_URI` | Your Atlas connection string |
   | `JWT_SECRET` | Long random string (e.g. 32+ chars) |
   | `CLIENT_URL` | Your Vercel URL (set after step 3), e.g. `https://examguard.vercel.app` |

5. Deploy. Copy your API URL, e.g. `https://examguard-api.onrender.com`

Test: open `https://YOUR-API.onrender.com/api/health` — should return `{"status":"ok"}`.

---

## Step 3 — Deploy frontend on Vercel

1. Go to [vercel.com](https://vercel.com) → Add New → **Project**.
2. Import your GitHub repo.
3. Set:
   - **Root directory:** `frontend`
   - **Framework:** Vite
4. Add **Environment variable:**

   | Key | Value |
   |---|---|
   | `VITE_API_URL` | `https://YOUR-API.onrender.com/api` |

5. Deploy. Copy your site URL, e.g. `https://examguard.vercel.app`

---

## Step 4 — Link frontend ↔ backend

1. In **Render** → your backend → Environment → update:
   ```
   CLIENT_URL=https://examguard.vercel.app
   ```
2. Redeploy backend (or it auto-restarts).

---

## Step 5 — Face detection models (important)

The file `frontend/public/models/tiny_face_detector_model.bin` must be in your repo for proctoring to work in production.

If missing, download it:
```powershell
Invoke-WebRequest -Uri "https://raw.githubusercontent.com/vladmandic/face-api/master/model/tiny_face_detector_model.bin" -OutFile "frontend/public/models/tiny_face_detector_model.bin"
```

Commit and push to GitHub before deploying.

---

## Local production test

```powershell
# Backend
cd backend
npm start

# Frontend (new terminal)
cd frontend
npm run build
npm run preview
```

Set `frontend/.env`:
```
VITE_API_URL=http://localhost:5000/api
```

---

## Troubleshooting

| Problem | Fix |
|---|---|
| CORS error | Set `CLIENT_URL` on Render to exact Vercel URL (no trailing slash) |
| API 404 on Vercel | `VITE_API_URL` must point to Render API with `/api` suffix |
| Login fails | Check MongoDB Atlas IP whitelist and `MONGODB_URI` |
| Face scan not working | Ensure `tiny_face_detector_model.bin` is deployed in `public/models/` |
| Render sleeps (free) | First request after idle takes ~30s — normal on free tier |

---

## URLs after deploy

- **Website:** `https://your-app.vercel.app`
- **API:** `https://your-api.onrender.com/api`
- **Health check:** `https://your-api.onrender.com/api/health`
