# DEVCARD — Your live GitHub dashboard

Look up any public GitHub username to inspect their developer ID card, top 6 non-fork repositories (sortable by stars, recently updated, or name), and most used languages by repository count.

Built with Vite, React, TypeScript, plain CSS design tokens, Lucide icons, and a Netlify Function proxy to the GitHub REST API so an optional `GITHUB_TOKEN` never touches the browser or the repository.

## Features

- Username search with trimming, optional leading `@`, validation, Enter to submit, and shareable `?user=` URLs with working browser Back/Forward.
- Tall editorial ID card on the left showing avatar, name, username, bio, followers, following, public repository count, optional metadata (company, location, website, join date), and GitHub profile link. Empty fields are hidden.
- Fetches up to 3 pages (100 public repositories per page), excludes forks, and displays the top 6 with a custom accessible sort dropdown (Stars, Recently updated, Name).
- Single segmented language bar with text legend and percentages, labeled **by repository count**.
- Full states for empty (with 3 clickable examples), layout-matched loading skeletons with screen-reader announcements, no repositories / no languages, and tailored error views (404, rate limit with reset time, network failure, and server error).
- `AbortController` protection so slow earlier searches never overwrite newer ones.
- Dark theme by default, light theme following system `prefers-color-scheme`.

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. (Optional) Copy `.env.example` to `.env` and add a GitHub Personal Access Token for a higher rate limit (5,000 requests/hour instead of 60/hour). No scopes are required for public data.

   ```bash
   cp .env.example .env
   ```

3. Run locally with Netlify CLI so the `/.netlify/functions/github` proxy runs alongside Vite:

   ```bash
   npx netlify-cli dev
   ```

   Open `http://localhost:8888`. (Running `npm run dev` alone starts only the Vite frontend without the Netlify Function.)

## Deploy to Netlify (beginner steps)

> **Important:** Do **not** drag and drop the `dist/` folder into Netlify. Drag-and-drop deploys only static files and skips building `netlify/functions/github.ts`.

1. **Push this project to GitHub**
   - Create a new empty repository on GitHub (for example, `devcard`).
   - Make sure `.env` is **not** committed (it is already listed in `.gitignore`).
   - From the project folder, run:

     ```bash
     git init
     git add .
     git commit -m "Initial DEVCARD app"
     git branch -M main
     git remote add origin https://github.com/<your-username>/devcard.git
     git push -u origin main
     ```

2. **Import the repository in Netlify**
   - Sign in at [app.netlify.com](https://app.netlify.com).
   - Click **Add new site** → **Import an existing project**.
   - Choose **GitHub** and select your `devcard` repository.
   - Netlify reads `netlify.toml` automatically:
     - Build command: `npm run build`
     - Publish directory: `dist`
     - Functions directory: `netlify/functions`

3. **Add `GITHUB_TOKEN` (optional, recommended)**
   - In GitHub: go to **Settings → Developer settings → Personal access tokens → Fine-grained tokens** (or Tokens classic), create a token with **no extra permissions** (public repositories are read-only by default), and copy it.
   - In Netlify: open your site's **Site configuration → Environment variables** → **Add a variable**.
   - Key: `GITHUB_TOKEN`
   - Value: paste your token.
   - Scopes: leave default (or select **Functions**). Do **not** prefix it with `VITE_`.

4. **Deploy**
   - Click **Deploy site** (or trigger a new deploy under **Deploys → Trigger deploy** if you added the token after the first deploy).

5. **Test the live URL**
   - Open your `https://<your-site>.netlify.app` URL.
   - Search `octocat` and `torvalds`.
   - Open `https://<your-site>.netlify.app/?user=octocat` directly to verify shareable links.
   - Search a username that does not exist (e.g. `this-user-definitely-does-not-exist-987654`) to confirm the 404 message appears.
   - Verify the network tab only calls `/.netlify/functions/github` and never sends your token to the browser.

## Proxy function details

`netlify/functions/github.ts`:

- Accepts only `GET` requests.
- Allows only two upstream GitHub endpoints:
  - `/?type=user&username=<user>` → `/users/{username}`
  - `/?type=repos&username=<user>&page=<1..3>&per_page=<1..100>` → `/users/{username}/repos`
- Validates `username`, `page` (1–3), `per_page` (1–100), and rejects unexpected query parameters.
- Passes through GitHub status codes and rate-limit headers (`x-ratelimit-limit`, `x-ratelimit-remaining`, `x-ratelimit-reset`, `x-ratelimit-used`, `retry-after`).
- Caches successful responses with `Cache-Control: public, max-age=180, s-maxage=300, stale-while-revalidate=60` and disables caching on error responses.
