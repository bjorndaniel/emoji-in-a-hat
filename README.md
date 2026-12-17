# 🎩 Emoji in a Hat

Slide a top hat left/right, catch the falling emoji. Pick which emoji falls (or random). Drops speed up over time. Catch the gold-ringed power-ups (bigger hat, faster hat, slow-mo, extra life, double points, magnet) for a short boost. Online high-score leaderboard.

## Project layout

```
index.html                         # the whole game (HTML/CSS/Canvas JS)
staticwebapp.config.json           # SWA routing + Node runtime
icon.svg                           # app icon (source); the PNG/ICO set is rendered from it
favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png, icon-maskable-512.png
manifest.json                      # web app manifest (name, colours, icons)
api/                               # Azure Functions (managed API)
  host.json
  package.json
  src/functions/scores.js          # GET/POST /api/scores -> Table Storage
infra/main.bicep                   # entry point (resource-group scope)
infra/resources.bicep              # Static Web App + Storage + scores table
infra/main.bicepparam              # parameter values
.github/workflows/checks.yml       # API syntax, site files and Bicep checks (PRs, and before every deploy)
.github/workflows/deploy.yml       # checks, infra (when it changed), then deploy to Azure SWA
.github/scripts/stage-site.sh      # picks the files that are published
```

## Run locally

Just the game (no leaderboard):

```powershell
start index.html
```

Opening from a file logs a harmless manifest CORS error in the browser console (browsers block manifest loads over `file://`); the game and icons still work.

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
resource group only. Pull requests run only `checks.yml` (no Azure login, no
preview environments). Do the one-time setup below before your first push to `main`.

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

2. **Allow GitHub to sign in as that identity.** The subject must match what
   GitHub sends for this repo, which is one of two forms:
   - `repo:<owner>@<owner_id>/<repo>@<repo_id>:ref:refs/heads/main` for repos
     created after 2026-07-15 (or opted in);
   - `repo:<owner>/<repo>:ref:refs/heads/main` otherwise.

   The commands read GitHub's `sub_claim_prefix` and build the subject from it.
   First check that the repo uses the default subject format (`use_default` must
   be `true`; a custom subject template is not covered here: stop):

```bash
gh api "repos/$REPO/actions/oidc/customization/sub" --jq .use_default

SUB_PREFIX=$(gh api "repos/$REPO/actions/oidc/customization/sub" --jq '.sub_claim_prefix // empty')
SUBJECT="${SUB_PREFIX:-repo:$REPO}:ref:refs/heads/main"
echo "$SUBJECT"

az ad app federated-credential create --id "$APP_ID" --parameters "{
  \"name\": \"github-main\",
  \"issuer\": \"https://token.actions.githubusercontent.com\",
  \"subject\": \"$SUBJECT\",
  \"audiences\": [\"api://AzureADTokenExchange\"]
}"
```

3. **Save the identifiers as GitHub secrets** (they are IDs, not credentials):

```bash
gh secret set AZURE_CLIENT_ID --body "$APP_ID"
gh secret set AZURE_TENANT_ID --body "$(az account show --query tenantId -o tsv)"
gh secret set AZURE_SUBSCRIPTION_ID --body "$SUBSCRIPTION_ID"
```

4. **Push to `main`** (or run it by hand: `gh workflow run deploy.yml --ref main`).
   `.github/workflows/deploy.yml` runs these jobs:
   - `checks`: `checks.yml` (API syntax, site files, Bicep build and lint). If it
     fails, nothing deploys.
   - `infra`: only when files under `infra/` changed since the last successful
     run (always on a manual run). It logs in with OIDC (`AZURE_CLIENT_ID`,
     `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`), shows a `what-if`, and runs
     `az deployment group create` on `infra/main.bicep` with
     `infra/main.bicepparam` into the existing resource group: storage with the
     `scores`/`ratelimit` tables and the Static Web App, with
     `AZURE_STORAGE_CONNECTION_STRING` in its app settings. The what-if is printed
     only when it holds no storage key; otherwise the step fails with "it was not
     printed" and nothing is shown (`docs/security-model.md`, T6). The next push
     runs `infra` again while the last run failed, so fix the cause (or the
     workflow) before expecting a site-only push to deploy.
   - `deploy`: always after `infra`. It pulls the SWA deploy token, uploads the
     staged site files and `/api`, and smoke-tests the site.

   No deploy-token secret to manage: it is fetched at run time. There are no PR
   preview environments.

   **If Azure login fails with AADSTS700213**, the subject GitHub sent differs
   from the credential. The failed `azure/login` step's log quotes the presented
   subject (`repo:...:ref:refs/heads/main`). Check that it names your repo and
   ends in `:ref:refs/heads/main`, then set the credential to it, with the same
   JSON as step 2 and that subject:

```bash
az ad app federated-credential update --id "$APP_ID" --federated-credential-id github-main --parameters "{
  \"name\": \"github-main\",
  \"issuer\": \"https://token.actions.githubusercontent.com\",
  \"subject\": \"<presented subject>\",
  \"audiences\": [\"api://AzureADTokenExchange\"]
}"
```

   A repo renamed or transferred after 2026-07-15 switches to the immutable
   form, so its credential needs the same fix.

### What is published

Only the files listed in `SITE_FILES` in `.github/scripts/stage-site.sh` (today
`index.html` and `staticwebapp.config.json`) plus `api/`. Nothing else in the
repository (`docs/`, `infra/`, workflows) reaches the public site. When you add
a static file (icon, manifest, image), add it to that list. `checks.yml` fails
if a file the page loads is missing from it, and the smoke test checks that
`README.md`, `docs/` and the like are not served.

### Moving from the CHORE-006 setup

Run once, before the first run of the new workflow:

```bash
# The pull_request credential is no longer used
az ad app federated-credential delete --id "$APP_ID" --federated-credential-id github-pull-request

# Delete leftover preview environments (the SWA now has them disabled)
az staticwebapp environment list -n emojihat-swa -g rg-emoji-in-a-hat --query "[].name" -o tsv
# then, for each name that is not "default":
az staticwebapp environment delete -n emojihat-swa -g rg-emoji-in-a-hat --environment-name <name> --yes
```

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
