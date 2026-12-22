# Deploying HireIQ

Backend on **Render** (Docker), database on **Neon** (Postgres). The frontend is a static Vite build with a `vercel.json`, so these steps assume Vercel.

## 1. Neon

In the Neon console, open **Connect** and copy the **pooled** connection string (the host contains `-pooler`). Copy only the URL, starting at `postgresql://`. The tables are created on the backend's first start.

## 2. Render

Push to `main`, then in Render choose **New > Blueprint** and select this repo. [`render.yaml`](./render.yaml) sets everything up and asks for:

| Variable | Value |
|---|---|
| `DATABASE_URL` | The Neon URL from step 1 |
| `AI_API_KEY` | Your NVIDIA NIM key |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | From Google Cloud. The app won't start if these are empty |
| `FRONTEND_URL` | `https://<your-app>.vercel.app`, no trailing slash |
| `CORS_ORIGINS` | The same URL. Separate several with commas |

`JWT_SECRET` is generated for you. Don't set `SPRING_DATASOURCE_URL`, because it overrides `DATABASE_URL`.

Check that `https://<your-service>.onrender.com/api/health` returns `"status":"UP"`.

## 3. Google sign-in

In [Google Cloud credentials](https://console.cloud.google.com/apis/credentials), add this authorised redirect URI to the OAuth client:

```
https://<your-service>.onrender.com/login/oauth2/code/google
```

## 4. Frontend

In Vercel, set the root directory to `frontend` and add `VITE_API_URL=https://<your-service>.onrender.com/api`. Vite reads it at build time, so redeploy after changing it.

## Good to know

- Render's free plan sleeps after 15 minutes without traffic, so the next request waits for the app to start. To keep it awake, have a free service such as UptimeRobot or cron-job.org call `https://<your-service>.onrender.com/ping` every 10 minutes. Don't use `/actuator/health` for this: it queries the database, so Neon never sleeps and its free hours run out.
- Local development still uses MySQL from `docker-compose.yml`. A `DATABASE_URL` in `.env` is ignored by `./mvnw spring-boot:run`, so local runs don't touch the Neon database.
