<div align="center">

<img src="docs/media/banner.svg" alt="HireIQ. Find what gets your resume passed over, and fix it before you apply." width="100%">

HireIQ reads your resume the way hiring software and a recruiter would, then helps you fix it.<br>
Five tools, made for computer science students and early-career developers.

[![CI](https://github.com/Neerad079/AI-Resume-Analyzer/actions/workflows/ci.yml/badge.svg)](https://github.com/Neerad079/AI-Resume-Analyzer/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-r187-101315?style=flat-square&logo=threedotjs&logoColor=white)
![Spring Boot 3.3](https://img.shields.io/badge/Spring_Boot-3.3-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![Java 17](https://img.shields.io/badge/Java-17-007396?style=flat-square&logo=openjdk&logoColor=white)
![Postgres on Neon](https://img.shields.io/badge/Postgres-Neon-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![NVIDIA NIM](https://img.shields.io/badge/AI-NVIDIA_NIM-76B900?style=flat-square&logo=nvidia&logoColor=white)
![Docker Compose](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)
![MIT license](https://img.shields.io/badge/License-MIT-101315?style=flat-square)

<img src="docs/media/hero.gif" alt="The landing page: 240 resumes drop into a pile, and the yellow one, yours, slides out when the pointer reaches for Check my resume" width="100%">

**[Try it](https://hireiq.neerad.tech)** · [See it working](#see-it-working) · [How it works](#how-it-works) · [Quick start](#quick-start) · [Reference](#reference)

</div>

## See it working

### Recruiter match

Paste a job post. You get a score out of 100, a verdict, what to fix before you send it, and the skills the post asks for that your page leaves out.

<img src="docs/media/match.gif" alt="Recruiter match: the job post is filled in, Check the match is pressed, the pen reads down the resume, then the result lands with 72 ringed in red and the fixes listed" width="100%">

### Diagnose

No job post needed. One mark for how software reads the page and one for how a recruiter would, a fix beside each problem, and your weakest lines rewritten.

<img src="docs/media/diagnose.gif" alt="Diagnose: marks of 7 and 4 out of 10, the problems to fix first, and three weak lines rewritten with yellow gaps for real numbers" width="100%">

### Polish bullets

Every bullet graded from D to S, then rewritten. A yellow gap marks where your real number goes, because only you know it.

<img src="docs/media/polish.gif" alt="Polish bullets: an overall grade of C ringed in red, then each bullet with its own grade, the problem, and a rewrite with yellow gaps" width="100%">

### Interview prep

A doubtful interviewer with your resume and the job post in front of them: the questions your page invites, why they get asked, and a weak and a strong answer to each.

<img src="docs/media/interview.gif" alt="Interview prep: confidence in hiring you, 6 out of 10, medium risk, then the questions to expect with a weak and a strong answer" width="100%">

### Outreach

A LinkedIn note counted against LinkedIn's 300-character limit, a cold email and a cover letter paragraph, written for one job from what's on your resume.

<img src="docs/media/outreach.gif" alt="Outreach: a LinkedIn note, an email and a cover letter paragraph side by side, and the LinkedIn note being copied" width="100%">

### Your desk and history

Your resume with the last mark it got, the last result from every tool, what to fix first, and every result you saved, kept with the resume it read.

<img src="docs/media/desk.gif" alt="The desk: the yellow resume ringed 72, the last mark from each tool, the fixes that matter most, then History and one saved result opening" width="100%">

<sub>The GIFs use a made-up resume and sample results, the same sample as the landing page. A real run can take a minute, so the waits are cut short.</sub>

## How it works

<img src="docs/media/request-flow.svg" alt="Animated diagram: one Recruiter match goes from the browser through Spring Security, the controller, AnalysisService and AiService to NVIDIA NIM, and the answer comes back to the page" width="100%">

- **One prompt per tool.** `AnalysisService` writes each tool's prompt and reads the answer back into that tool's result. `AiService` only makes the call.
- **Any OpenAI-style model.** The server posts to `{AI_BASE_URL}/chat/completions`, so NVIDIA NIM is a setting, not a dependency. Every prompt gets today's date, because the model's training ends before today.
- **Thinking is off.** `AI_REASONING_EFFORT=none` is the default. Without it, about one long run in three spent all 8,192 tokens thinking and failed.
- **Answers are cleaned before they're read.** `<think>` tags, code fences and stray text around the JSON are dropped first.
- **Sign in with email or Google.** Passwords are hashed with BCrypt. Either way the server hands back a JWT that lasts 24 hours.
- **A run keeps going when you change pages.** Runs live in `DeskProvider`, above the pages, so one tool can work while you read another.

<img src="docs/media/run-states.svg" alt="Animated state diagram of one run in the browser: FORM, WORKING, RESULT and SAVED, or FAILED, with Cancel and Change it and run again going back to the form" width="100%">

<img src="docs/media/where-it-runs.svg" alt="Animated diagram of where HireIQ runs: the site on Vercel, the server on Render, the database on Neon Postgres, the AI on NVIDIA NIM, and Google for sign-in" width="100%">

<details>
<summary><b>What each tool needs, and the rules the pages keep</b></summary>

| Tool | Reads | Must have | Route |
|---|---|---|---|
| Recruiter match | resume, job title, company, job post | resume, job post | `POST /api/analysis/match` |
| Diagnose | resume, target role | resume | `POST /api/analysis/diagnose` |
| Polish bullets | resume, job post | resume | `POST /api/analysis/rewrite/bullets` |
| Interview prep | resume, company, job post | resume, job post | `POST /api/analysis/interview-prep` |
| Outreach | resume, job title, company, job post | resume, job title, company | `POST /api/outreach/generate` |

- The job you type is shared by every tool, so you fill it in once.
- A saved result is filed under the resume it read. Text you pasted becomes one of your resumes.
- Yellow only ever means yours: your resume, or words taken from it.
- Red pen only means HireIQ marked it: scores, grades, short notes and errors.
- Everything else is ink on white paper over a grey desk.
- With reduced motion on, nothing moves, and the 3D pile on the landing page becomes still pictures.
- The logo and how to use it: [design/logo/GUIDE.md](design/logo/GUIDE.md).

</details>

## Quick start

You need Docker, an NVIDIA NIM API key from [build.nvidia.com](https://build.nvidia.com), and a Google OAuth client for Google sign-in.

1. Copy the settings and fill them in. Give `MYSQL_PASSWORD` the same value as `MYSQL_ROOT_PASSWORD`, because the server signs in to MySQL as root.

   ```bash
   cp .env.example .env
   ```

2. Build and start the database, the server and the site:

   ```bash
   docker compose up
   ```

3. Open http://localhost:5173. The server is on http://localhost:8080 and MySQL on port 3308.

To test, run `./mvnw test` in `backend/` (29 tests), then `npm run lint` and `npm run build` in `frontend/`. GitHub Actions runs the same on every push to `main`.

<details>
<summary><b>Run the server and the site without Docker</b></summary>

MySQL still runs in Docker. The server reads `.env` from the repo root.

```bash
docker compose up mysql -d
cd backend && ./mvnw spring-boot:run
cd frontend && npm install && npm run dev
```

</details>

## Reference

<details>
<summary><b>Configuration</b></summary>

Set these in `.env`, starting from [.env.example](.env.example). On Render, [render.yaml](render.yaml) asks for them.

| Variable | What it does | Default |
|---|---|---|
| `AI_API_KEY` | Key for the AI service | none |
| `AI_BASE_URL` | Any OpenAI-style API | `https://integrate.api.nvidia.com/v1` |
| `AI_MODEL` | The model | `nvidia/nemotron-3.5-super-vl-120b-a12b` |
| `AI_REASONING_EFFORT` | `none`, `low`, `medium` or `high`. Blank leaves it out | `none` |
| `AI_PROVIDER` | A name for the logs | `nvidia` |
| `JWT_SECRET` | Signs logins. At least 256 bits | none |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in. The server won't start if they're empty | none |
| `FRONTEND_URL` | Where Google sign-in sends you back to | none |
| `CORS_ORIGINS` | Sites allowed to call the server, comma-separated | `http://localhost:5173,http://localhost:3000` |
| `DATABASE_URL` | A `postgresql://` or `mysql://` URL, such as Neon's pooled one | none |
| `SPRING_DATASOURCE_URL` | A JDBC URL. Wins over `DATABASE_URL` | MySQL on `localhost:3308` |
| `MYSQL_USER`, `MYSQL_PASSWORD` | The server's MySQL login | `root`, `root` |
| `MYSQL_ROOT_PASSWORD` | The password Docker gives MySQL | none |
| `DB_POOL_SIZE` | Database connections | `5` |
| `PORT` | The server's port | `8080` |
| `VITE_API_URL` | The server's address, read when the site is built | `http://localhost:8080/api` |
| `SITE_URL` | The site's address for shared links, `robots.txt` and the sitemap. Vercel fills it in | none |

</details>

<details>
<summary><b>API</b></summary>

| Method | Route | Signed in | What it does |
|---|---|---|---|
| `POST` | `/api/auth/register` | no | Makes an account and returns a JWT |
| `POST` | `/api/auth/login` | no | Returns a JWT |
| `POST` | `/api/auth/google` | no | Swaps a Google ID token for a JWT |
| `GET` | `/oauth2/authorization/google` | no | Starts Google sign-in, which ends back on the site with a JWT |
| `POST` | `/api/analysis/match` | no | Recruiter match |
| `POST` | `/api/analysis/diagnose` | no | Diagnose |
| `POST` | `/api/analysis/rewrite/bullets` | no | Polish bullets |
| `POST` | `/api/analysis/interview-prep` | no | Interview prep |
| `POST` | `/api/outreach/generate` | no | Outreach |
| `GET`, `POST` | `/api/resumes` | yes | Lists your resumes, or adds one |
| `PUT`, `DELETE` | `/api/resumes/{id}` | yes | Changes or deletes one |
| `POST` | `/api/resumes/parse` | yes | Reads a PDF, DOCX or TXT and returns its text |
| `POST` | `/api/resumes/upload` | yes | Reads a file and keeps it as a resume |
| `GET` | `/api/history/profiles` | yes | Every resume with its saved results |
| `GET`, `DELETE` | `/api/history/profiles/{resumeId}` | yes | One resume's results, or deletes the resume and its results |
| `POST` | `/api/history/save` | yes | Saves a result |
| `DELETE` | `/api/history/results/{resultId}` | yes | Deletes a saved result |
| `GET`, `POST` | `/api/history` | yes | Results in the older format, from before they were kept by resume |
| `DELETE` | `/api/history/{id}` | yes | Deletes one of those |
| `GET` | `/api/health` | no | `{"status": "UP", ...}` |

Send the JWT as `Authorization: Bearer <token>`. Without a valid one, the routes marked yes answer 401. Errors come back as `{"error": "..."}`, and a missing field as a 400 that names it.

```bash
curl -X POST http://localhost:8080/api/analysis/diagnose \
  -H "Content-Type: application/json" \
  -d '{"resumeText": "Asha Menon\nData Analyst Intern, Northwind Retail\n...", "targetRole": "Data Analyst"}'
```

```json
{
  "atsScore": 7,
  "recruiterScore": 4,
  "hirabilitySignal": "Moderate",
  "criticalIssues": ["Phone icon is read as text → Fix: delete the icon and keep the number"],
  "keywordGaps": [{ "keyword": "A/B testing", "status": "Missing" }],
  "topRewrites": [{ "original": "...", "rewritten": "Cut weekly sales reporting from [X hours] to [Y minutes]..." }]
}
```

</details>

<details>
<summary><b>Database</b></summary>

Hibernate makes and updates the tables on start. It's Postgres on Neon when live and MySQL locally.

```mermaid
erDiagram
    users ||--o{ resumes : has
    resumes ||--o{ saved_tool_results : "results of"
    users ||--o{ saved_tool_results : saved
    users ||--o{ analysis_history : "older results"
    users {
        bigint id PK
        varchar full_name
        varchar email UK
        varchar password "BCrypt hash"
        timestamp created_at
        timestamp updated_at
    }
    resumes {
        bigint id PK
        bigint user_id FK
        varchar title
        text resume_text
        boolean is_default
        timestamp created_at
        timestamp updated_at
    }
    saved_tool_results {
        bigint id PK
        bigint resume_id FK
        bigint user_id FK
        varchar tool_type "RECRUITER_MATCH, DIAGNOSER, POLISH_BULLETS, INTERVIEW_PREP or OUTREACH"
        varchar job_title
        varchar company_name
        text job_description
        int score
        text result_data "the tool's answer, as JSON"
        timestamp created_at
        timestamp updated_at
    }
    analysis_history {
        bigint id PK
        bigint user_id FK
        varchar job_title
        int match_score
        text resume_text
        timestamp created_at
    }
```

`analysis_history` holds results from the older format and has a few more text columns than shown.

</details>

<details>
<summary><b>Code layout</b></summary>

```
backend/src/main/java/com/hireiq/
  config/        security, JWT, Google sign-in, DATABASE_URL conversion
  controller/    the REST routes
  dto/           what each tool takes and gives back
  service/       AnalysisService (prompts, reading answers), AiService (the model call),
                 history, resumes and reading files
  model/, repository/   JPA entities and Spring Data repositories
frontend/src/
  lib/tools.js            the five tools in one list
  lib/requests.js         what each tool sends, and how a result is saved
  lib/results.js          reads the AI's answers
  components/ToolPage.jsx, components/results/   the tool pages and their results
  context/DeskProvider.jsx   resumes, the job and the runs, shared by every page
  pile/                   the 3D pile on the landing page
  index.css               colours, buttons, fields and the pen
design/logo/       the logo kit and its guide
docker-compose.yml MySQL, the server and the site, for running it locally
render.yaml, frontend/vercel.json, DEPLOY.md   deploying
```

</details>

<details>
<summary><b>Deploying</b></summary>

The full steps are in [DEPLOY.md](DEPLOY.md). In short:

1. **Neon:** copy the pooled connection string.
2. **Render:** New > Blueprint, then pick this repo. [render.yaml](render.yaml) asks for the values above and makes `JWT_SECRET` for you.
3. **Google:** add `https://<your-service>.onrender.com/login/oauth2/code/google` as a redirect URI.
4. **Vercel:** set the root directory to `frontend` and `VITE_API_URL` to `https://<your-service>.onrender.com/api`.

After that, a push to `main` redeploys the site, and the server too when `backend/` or `render.yaml` changed.

</details>

## License

MIT. See [LICENSE](LICENSE).

Made by **Neerad S Ramesh**, B.Tech CSE at NIT Srinagar. [GitHub](https://github.com/Neerad079)
