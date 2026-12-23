# Git Development & Deployment Workflow

This document outlines the beginner-safe contributor and release workflow for the **KERIS Website** repository (`kerisinitiative/keris2026`), using `dev` for active development/integration and `main` for production releases on Vercel (`https://www.kerismy.com`).

---

## Architecture Overview

```mermaid
flowchart LR
    subgraph Local["Local Machine"]
        WD["Working Directory"]
        LB["Local Branch (dev / feat)"]
    end

    subgraph Remote["GitHub (origin: kerisinitiative/keris2026)"]
        DevBranch["origin/dev (Development / Preview)"]
        MainBranch["origin/main (Production / www.kerismy.com)"]
    end

    WD -->|1. Commit| LB
    LB -->|2. Push to origin| DevBranch
    DevBranch -->|3. Pull Request (PR)| MainBranch
    MainBranch -.->|4. Sync back| DevBranch
```

| Remote / Branch | Purpose |
| :--- | :--- |
| **`origin`** | `https://github.com/kerisinitiative/keris2026.git` |
| **`dev`** | Active development and team integration branch (builds a Vercel Preview URL) |
| **`main`** | Production release branch (auto-deploys to `https://www.kerismy.com` on Vercel) |
| **`feat/*` / `fix/*`** | Optional short-lived branches merged into `dev` via Pull Request |

---

## First-Time Clone (Always Start on `dev`)

Always pass `-b dev` when cloning so you land on `dev` instead of `main`:

```powershell
git clone -b dev https://github.com/kerisinitiative/keris2026.git
cd keris2026
npm install
```

Verify your remote and branch tracking:

```powershell
git remote -v
git branch -vv
```

Expected output:

```text
origin  https://github.com/kerisinitiative/keris2026.git (fetch)
origin  https://github.com/kerisinitiative/keris2026.git (push)

* dev  <commit> [origin/dev] ...
```

---

## Part 1: For Teammates (`dev` Branch Only)

### Using VS Code Source Control (Recommended for Beginners)

1. **Check the branch name** in the **bottom-left corner** of VS Code:
   - It **must say `dev`** — **never `main`**.
   - If it says `main`, click it and select `dev` before editing anything.
2. **Pull latest changes** before you start:
   - Open the **Source Control** icon (branch icon on the left sidebar).
   - Click the **`...`** menu → **Pull**.
3. **Edit & test locally** in the VS Code terminal:

   ```powershell
   npm run dev
   ```

   When you finish editing, check that the production build succeeds:

   ```powershell
   npm run build
   ```

4. **Stage, commit & sync**:
   - In **Source Control**, review the changed files. **Never stage `.env`** or any secret keys.
   - Click **`+`** next to the files you want to include (or **Changes** `+` to stage all safe files).
   - Type a short commit message (e.g., `feat: update scholarship card spacing` or `fix: typo on landing page`).
   - Click **Commit**, then click **Sync Changes** to push to `origin/dev`.
5. **If you see a merge conflict**:
   - Do **not** panic and do **not** delete your folder.
   - VS Code will highlight conflicting files in **Merge Changes**. Either choose **Accept Incoming** / **Accept Current** / **Accept Both** inside the file and save, or **screenshot the message and ping the supervisor** before pushing.

### Using PowerShell Commands (Alternative)

```powershell
# 1. Sync dev before starting
git checkout dev
git pull --rebase origin dev

# 2. Test locally and check production build
npm run dev
npm run build

# 3. Stage, commit (never commit .env), and push to dev
git status
git add .
git commit -m "feat: implement scholarship search filters"
git pull --rebase origin dev
git push origin dev
```

> **Optional — Feature branch for larger changes:**
>
> ```powershell
> git checkout dev
> git pull --rebase origin dev
> git checkout -b feat/your-feature
> git add .
> git commit -m "feat: add your feature"
> git push -u origin feat/your-feature
> ```
>
> Then open a Pull Request on GitHub with **Base: `dev`** ← **Compare: `feat/your-feature`**.

---

## Part 2: For Supervisor & Trainees (Deploying `dev` → `main`)

Merging into `main` **immediately deploys to live production** (`https://www.kerismy.com`). Never push directly to `main`.

1. Open **[https://github.com/kerisinitiative/keris2026/pulls](https://github.com/kerisinitiative/keris2026/pulls)** and click **New pull request**.
2. Set the branches:
   - **Base**: `main`
   - **Compare**: `dev`
3. Fill out the automatic PR checklist (`.github/pull_request_template.md`):
   - Confirm the **GitHub Actions `build` check** is green (confirms `npm run build` passes and `.env` is not tracked).
   - Open the **Vercel Preview URL** (`keris2026-*-kerismy.vercel.app`) and smoke-test the changed pages (**read-only** — Preview shares the live Supabase database).
   - **Database check (if schema/RLS changed):** Confirm only **incremental SQL** (`ALTER` / `CREATE POLICY`) was applied to the live production Supabase project. **Never** run `DROP TABLE` from `supabase/schema.sql` on production.
4. Click **Merge pull request** to deploy to `https://www.kerismy.com`.
5. After merging, sync `dev` so it includes `main`'s merge commit:

   ```powershell
   git fetch origin
   git checkout dev
   git merge origin/main
   git push origin dev
   ```

---

## Part 3: One-Time 60-Second Manual Setup (GitHub Repo Owner)

To enforce these guardrails automatically on GitHub (per [GitHub Docs: Managing a branch protection rule](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule)), the `kerisinitiative` repository owner/admin should do this once:

1. Open **[https://github.com/kerisinitiative/keris2026/settings/branches](https://github.com/kerisinitiative/keris2026/settings/branches)**.
2. Click **Add classic branch protection rule** and set **Branch name pattern** to **`main`**.
3. Configure:
   - Check **Require a pull request before merging** (leave required approvals at **`0`** while one supervisor manages releases, or set to **`1`** once a second reviewer joins).
   - Check **Require status checks to pass before merging** and **Require branches to be up to date before merging** → search for and select **`build`** *(appears after `.github/workflows/ci.yml` runs once on GitHub)*.
   - Leave **Allow force pushes** and **Allow deletions** **unchecked**.
4. Click **Create**.
5. *(Optional)* Under **Settings → General**, change the **Default branch** to `dev` so fresh clones land on `dev` even without `-b dev`.

---

## Quick Command Cheat Sheet

| Action | Command (PowerShell) |
| :--- | :--- |
| **Clone straight onto `dev`** | `git clone -b dev https://github.com/kerisinitiative/keris2026.git` |
| **Check remotes** | `git remote -v` |
| **Check branches** | `git branch -vv` |
| **Check status** | `git status` |
| **Sync `dev` before work** | `git checkout dev; git pull --rebase origin dev` |
| **Test production build** | `npm run build` |
| **Stage & commit** | `git add .; git commit -m "feat: your message"` |
| **Push to `dev`** | `git push origin dev` |
| **Start a feature branch** | `git checkout -b feat/your-feature` |
| **Push a feature branch** | `git push -u origin feat/your-feature` |
| **Sync `dev` after `main` PR** | `git fetch origin; git checkout dev; git merge origin/main; git push origin dev` |
