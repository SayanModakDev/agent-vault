# 🚀 Deployment Guide: AgentVault

This guide explains how to deploy the **Python Backend** and **Next.js Frontend** for free using Render and Vercel.

---

## 🏗️ Prerequisites
1.  **GitHub Account:** Push your code to a GitHub repository.
2.  **Render Account:** [render.com](https://render.com) (For Python Backend).
3.  **Vercel Account:** [vercel.com](https://vercel.com) (For Next.js Frontend).

---

## 1️⃣ Deploy Backend (Python/Flask) on Render

We use Render because Vercel does not support long-running Python processes easily on the free tier.

1.  **Log in to Render** and click **New +** -> **Web Service**.
2.  **Connect GitHub:** Select your `agent-vault` repository.
3.  **Configure Settings:**
    * **Name:** `agent-vault-api`
    * **Root Directory:** `backend` (Important!)
    * **Runtime:** Python 3
    * **Build Command:** `pip install -r requirements.txt`
    * **Start Command:** `gunicorn app:app`
4.  **Click "Create Web Service".**
5.  **Wait for Deploy:** It will take 2-3 minutes.
6.  **Copy URL:** Once live, copy the URL (e.g., `https://agent-vault-api.onrender.com`).

**⚠️ Important:** In your local `backend/app.py`, we used `app.run()`. For production, Render needs `gunicorn`.
* **Action:** Add `gunicorn` to your `backend/requirements.txt`:
    ```text
    flask
    flask-cors
    gunicorn
    ```

---

## 2️⃣ Deploy Frontend (Next.js) on Vercel

1.  **Log in to Vercel** and click **"Add New..."** -> **Project**.
2.  **Import Git Repository:** Select `agent-vault`.
3.  **Configure Project:**
    * **Framework Preset:** Next.js
    * **Root Directory:** Click "Edit" and select `frontend`.
4.  **Environment Variables (Crucial):**
    * We need to tell the frontend where the backend lives.
    * Go to your code (`frontend/src/app/page.tsx`) and replace `http://127.0.0.1:5000` with your new **Render URL**.
    * *(Pro Tip: Use `process.env.NEXT_PUBLIC_API_URL` locally vs production).*
5.  **Click "Deploy".**

---

## 3️⃣ Final Polish (Connecting Them)

### Update Frontend Code for Production
In `frontend/src/app/page.tsx`, find the `fetch` calls.

**Replace:**
```javascript
fetch("[http://127.0.0.1:5000/api/analyze](http://127.0.0.1:5000/api/analyze)")