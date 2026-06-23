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

Game + API (needs Azure Functions Core Tools v4, Node 18, and Azurite):

```powershell
cd api
copy local.settings.json.example local.settings.json
npm install
npm start            # starts http://localhost:7071
# serve index.html and proxy /api with the SWA CLI:
npm i -g @azure/static-web-apps-cli
swa start . --api-location api
```

Leaderboard auto-detects: if `/api/scores` is unreachable (e.g. opened as a file), the UI degrades gracefully and shows "offline".

## Deploy to Azure

Cheap stack: **Static Web App (Free tier)** + **Table Storage** (pay-per-use, fractions of a cent).

1. Provision infra:

```powershell
az group create -n emoji-hat-rg -l westeurope
az deployment group create -g emoji-hat-rg -f infra/main.bicep
```

   Bicep creates the storage account, the `scores` table, the Static Web App, and
   injects `AZURE_STORAGE_CONNECTION_STRING` into the SWA app settings.

2. Grab the deployment token from the deployment output (`deploymentToken`) — or:

```powershell
az staticwebapp secrets list -n emojihat-swa -g emoji-hat-rg --query "properties.apiKey" -o tsv
```

3. Add it as a GitHub repo secret named `AZURE_STATIC_WEB_APPS_API_TOKEN`.

4. Push to `main`. The workflow in `.github/workflows/azure-static-web-apps.yml`
   builds and uploads the frontend + API. Done.

## API

| Method | Route          | Body                      | Returns                                |
|--------|----------------|---------------------------|----------------------------------------|
| GET    | `/api/scores`  | —                         | Top 10 `[{rowKey,name,score}]`         |
| POST   | `/api/scores`  | `{ "name", "score" }`     | `{ rowKey, top: [...] }` (201)         |

Names capped at 16 chars, score clamped `0..1,000,000`, both sanitized server-side.
