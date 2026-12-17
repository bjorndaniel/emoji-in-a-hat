# 🎩 Emoji in a Hat

Slide a top hat left/right, catch the falling emoji. Pick which emoji falls (or random). Drops speed up over time. Catch the gold-ringed power-ups (bigger hat, faster hat, slow-mo, extra life, double points, magnet) for a short boost. Online high-score leaderboard.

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

Leaderboard auto-detects: if `/api/scores` is unreachable (e.g. opened as a file), the UI degrades gracefully and shows "Leaderboard unavailable right now.".

## Deploy to Azure

Cheap stack: **Static Web App (Free tier)** + **Table Storage** (pay-per-use, fractions of a cent).

Everything is driven by GitHub Actions. The workflow signs in to Azure with OIDC
federation (no client secret) using an identity that is Contributor on one
resource group only. Do the one-time setup below **before** you open a PR, or the
PR's own run fails at login.

1. **Create the resource group and the deploy identity** (bash, `az` and `gh`
   logged in):

```bash
SUBSCRIPTION_ID=<SUBSCRIPTION_ID>
REPO=$(gh repo view --json nameWithOwner -q .nameWithOwner)
RG=rg-emoji-in-a-hat

az account set --subscription "$SUBSCRIPTION_ID"

# The deploy identity cannot register providers itself
az provider register --namespace Microsoft.Web
az provider register --namespace Microsoft.Storage

az group create --name "$RG" --location swedencentral

APP_ID=$(az ad app create --display-name emoji-hat-github --query appId -o tsv)
az ad sp create --id "$APP_ID"

# Use the object id: the new principal may not have replicated to Graph yet
SP_OBJECT_ID=$(az ad sp show --id "$APP_ID" --query id -o tsv)
az role assignment create \
  --assignee-object-id "$SP_OBJECT_ID" \
  --assignee-principal-type ServicePrincipal \
  --role Contributor \
  --scope "/subscriptions/$SUBSCRIPTION_ID/resourceGroups/$RG"
```

2. **Allow GitHub to sign in as that identity.** The double-quoted JSON expands
   `$REPO`; the subjects must read `repo:<owner>/<repo>:ref:refs/heads/main` and
   `repo:<owner>/<repo>:pull_request`. First check that the repo uses the default
   subject format (`use_default` must be `true`):

```bash
gh api "repos/$REPO/actions/oidc/customization/sub" --jq .use_default

az ad app federated-credential create --id "$APP_ID" --parameters "{
  \"name\": \"github-main\",
  \"issuer\": \"https://token.actions.githubusercontent.com\",
  \"subject\": \"repo:$REPO:ref:refs/heads/main\",
  \"audiences\": [\"api://AzureADTokenExchange\"]
}"

az ad app federated-credential create --id "$APP_ID" --parameters "{
  \"name\": \"github-pull-request\",
  \"issuer\": \"https://token.actions.githubusercontent.com\",
  \"subject\": \"repo:$REPO:pull_request\",
  \"audiences\": [\"api://AzureADTokenExchange\"]
}"
```

3. **Save the identifiers as GitHub secrets** (they are IDs, not credentials):

```bash
gh secret set AZURE_CLIENT_ID --body "$APP_ID"
gh secret set AZURE_TENANT_ID --body "$(az account show --query tenantId -o tsv)"
gh secret set AZURE_SUBSCRIPTION_ID --body "$SUBSCRIPTION_ID"
```

4. **Push to `main`.** The workflow (`.github/workflows/azure-static-web-apps.yml`):
   - logs in with OIDC (`AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`)
   - runs `az deployment group create` on `infra/main.bicep` into the existing
     resource group — storage + `scores`/`ratelimit` tables and the Static Web
     App, and injects `AZURE_STORAGE_CONNECTION_STRING` into SWA app settings
   - pulls the SWA deploy token and uploads the frontend + `/api`

   No deploy-token secret to manage — it's fetched at run time. PRs from forks
   get no token and do not deploy.

### Moving from the old `AZURE_CREDENTIALS` secret

Only after the first green deploy on `main`, remove the old subscription-wide
service principal and its secret. The block deletes nothing unless it finds
exactly that principal, and it removes only its Contributor role on the
subscription:

```bash
SUBSCRIPTION_ID=<SUBSCRIPTION_ID>
OLD_FILTER="displayName eq 'emoji-hat-deployer'"
OLD_OBJECT_ID=$(az ad sp list --filter "$OLD_FILTER" --query "[0].id" -o tsv)
OLD_APP_ID=$(az ad sp list --filter "$OLD_FILTER" --query "[0].appId" -o tsv)

if [ -z "$SUBSCRIPTION_ID" ] || [ -z "$OLD_OBJECT_ID" ] || [ -z "$OLD_APP_ID" ]; then
  echo "emoji-hat-deployer not found or SUBSCRIPTION_ID empty: nothing deleted in Azure"
else
  az role assignment delete \
    --assignee-object-id "$OLD_OBJECT_ID" \
    --role Contributor \
    --scope "/subscriptions/$SUBSCRIPTION_ID"
  az ad app delete --id "$OLD_APP_ID"
fi

gh secret delete AZURE_CREDENTIALS
```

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
