# Blue‑Collar Safety Tracker

A lightweight web‑based daily safety checklist for blue‑collar workers. The app lets a worker fill a short form, sign with a finger‑style canvas, generates a PDF of the checklist, and (optionally) emails it to a supervisor.

## Features
- Ultra‑minimal UI with five checkboxes and a signature pad.
- Serverless function (`netlify/functions/submit.js`) generates a PDF using **pdf‑lib**.
- Email delivery via **SendGrid** (skipped locally if the API key is missing).
- Deploys for free on Netlify (static front‑end + serverless function).

## Getting Started (local development)
1. **Clone the repo** (if you haven't already):
   ```bash
   git clone https://github.com/Djeylani/blue-check.git
   cd blue-check
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Create a `.env` file** (do **not** commit this file):
   ```text
   SENDGRID_API_KEY=your_sendgrid_api_key   # optional for local email testing
   SUPERVISOR_EMAIL=supervisor@example.com
   ```
4. **Run the test script** to verify the serverless function works:
   ```bash
   node test_submit.js
   ```
   You should see a JSON response with `statusCode: 200`.
5. **Start Netlify Dev** to serve the front‑end and function locally:
   ```bash
   npx netlify dev
   ```
   Open the URL shown (usually `http://localhost:8888`) in a browser, fill the form, sign, and submit.

## Deploying to Netlify
1. Push the repository to GitHub (or another Git host).
2. In the Netlify dashboard, **Create a new site** → **Connect to Git** → select your repo.
3. Netlify will automatically run `npm install` and deploy.
4. Add the same environment variables (`SENDGRID_API_KEY` and `SUPERVISOR_EMAIL`) in **Site Settings → Build & Deploy → Environment**.
5. After the deploy finishes, visit the live URL and test the form.

## Project Structure
```
blue-check/
├─ index.html          # main page with the form
├─ style.css           # premium glass‑morphism styling
├─ app.js              # front‑end logic (signature pad, submit)
├─ netlify/
│   └─ functions/
│       └─ submit.js  # serverless function (PDF + email)
├─ netlify.toml        # Netlify configuration
├─ package.json        # dependencies (pdf-lib, node-fetch)
├─ test_submit.js      # local test script for the function
└─ .env (ignored)     # local environment variables
```

## License
This project is provided under the MIT License.

---
*Feel free to open an issue or submit a pull request if you find bugs or want to add features.*
