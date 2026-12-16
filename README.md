# 🎩 Emoji in a Hat

Slide a top hat left/right, catch the falling emoji. Pick which emoji falls (or random). Drops speed up over time. Online high-score leaderboard.

## Project layout

```
index.html                         # the whole game (HTML/CSS/Canvas JS)
staticwebapp.config.json           # SWA routing + Node runtime
api/                               # Azure Functions (managed API)
  host.json
  package.json
  src/functions/scores.js          # GET/POST /api/scores -> Table Storage
infra/main.bicep                   # Static Web App + Storage + scores table
.github/workflows/                 # GitHub Actions deploy to Azure SWA
```

## Run locally

Just the game (no leaderboard):

```powershell
start index.html
```

Game + API (needs Azure Functions Core Tools v4, Node 22, and Azurite):

```powershell
cd api
copy local.settings.json.example local.settings.json
npm ci
npm start            # starts http://localhost:7071
# serve index.html and proxy /api with the SWA CLI:
npm i -g @azure/static-web-apps-cli
swa start . --api-location api
```

`api/package-lock.json` is committed and `npm ci` installs from it. Use `npm install` only to change dependencies, then commit the updated lockfile.

Leaderboard auto-detects: if `/api/scores` is unreachable (e.g. opened as a file), the UI degrades gracefully and shows "offline".

## Deploy to Azure

Cheap stack: **Static Web App (Free tier)** + **Table Storage** (pay-per-use, fractions of a cent).

Everything is driven by GitHub Actions — one secret, then push.

1. **Create a service principal** with Contributor at the *subscription* scope
   (the deployment creates the resource group `rg-emoji-in-a-hat` itself):

```bash
az ad sp create-for-rbac \
  --name "emoji-hat-deployer" \
  --role contributor \
  --scopes /subscriptions/<SUBSCRIPTION_ID> \
  --json-auth
```

2. Save the entire JSON output as a GitHub repo secret named **`AZURE_CREDENTIALS`**:

```bash
gh secret set AZURE_CREDENTIALS < creds.json
```

3. **Push to `main`.** The workflow (`.github/workflows/azure-static-web-apps.yml`):
   - logs in with `AZURE_CREDENTIALS`
   - runs `az deployment sub create` on `infra/main.bicep` — creates the RG (in
     `swedencentral`), storage + `scores`/`ratelimit` tables, and the Static Web
     App, and injects `AZURE_STORAGE_CONNECTION_STRING` into SWA app settings
   - pulls the SWA deploy token and uploads the frontend + `/api`

   No deploy-token secret to manage — it's fetched at run time.

Find your URL after the run:

```bash
az staticwebapp show -n emojihat-swa -g rg-emoji-in-a-hat --query defaultHostname -o tsv
```

## API

| Method | Route          | Body                      | Returns                                |
|--------|----------------|---------------------------|----------------------------------------|
| GET    | `/api/scores`  | —                         | Top 10 `[{rowKey,name,score}]`         |
| POST   | `/api/scores`  | `{ "name", "score" }`     | `{ rowKey, top: [...] }` (201)         |

Names capped at 16 chars, score clamped `0..1,000,000`, both sanitized server-side.
