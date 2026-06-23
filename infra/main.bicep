// ---------------------------------------------------------------------------
// Emoji in a Hat — Azure Static Web App + Table Storage (cheap high-score store)
// Deploy:  az deployment group create -g <rg> -f infra/main.bicep
// ---------------------------------------------------------------------------

@description('Base name used to derive resource names.')
param namePrefix string = 'emojihat'

@description('Region for the storage account (where high scores live).')
param location string = 'swedencentral'

// Static Web Apps control plane is only offered in a limited set of regions;
// Sweden Central is NOT one of them. Content is still served from the global
// edge, so EU users are served fast regardless. westeurope is the nearest.
@description('Region for the Static Web App control plane (limited regions).')
@allowed([
  'westus2'
  'centralus'
  'eastus2'
  'westeurope'
  'eastasia'
])
param swaLocation string = 'westeurope'

// Storage account names: 3-24 chars, lowercase alphanumeric, globally unique.
var storageName = take(toLower('${namePrefix}${uniqueString(resourceGroup().id)}'), 24)

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: storageName
  location: location
  sku: {
    name: 'Standard_LRS'
  }
  kind: 'StorageV2'
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    supportsHttpsTrafficOnly: true
  }
}

resource tableService 'Microsoft.Storage/storageAccounts/tableServices@2023-05-01' = {
  parent: storage
  name: 'default'
}

resource scoresTable 'Microsoft.Storage/storageAccounts/tableServices/tables@2023-05-01' = {
  parent: tableService
  name: 'scores'
}

resource rateLimitTable 'Microsoft.Storage/storageAccounts/tableServices/tables@2023-05-01' = {
  parent: tableService
  name: 'ratelimit'
}

resource swa 'Microsoft.Web/staticSites@2023-12-01' = {
  name: '${namePrefix}-swa'
  location: swaLocation
  sku: {
    name: 'Free'
    tier: 'Free'
  }
  properties: {
    // No repository wired here — deployment happens via the GitHub Actions
    // workflow using the deployment token (output below).
    allowConfigFileUpdates: true
  }
}

var storageConn = 'DefaultEndpointsProtocol=https;AccountName=${storage.name};AccountKey=${storage.listKeys().keys[0].value};EndpointSuffix=${environment().suffixes.storage}'

// App settings exposed to the managed Functions API (read in scores.js).
resource swaAppSettings 'Microsoft.Web/staticSites/config@2023-12-01' = {
  parent: swa
  name: 'appsettings'
  properties: {
    AZURE_STORAGE_CONNECTION_STRING: storageConn
  }
}

output staticWebAppName string = swa.name
output staticWebAppHostname string = swa.properties.defaultHostname
output storageAccountName string = storage.name

@description('Paste this into the GitHub secret AZURE_STATIC_WEB_APPS_API_TOKEN.')
#disable-next-line outputs-should-not-contain-secrets
output deploymentToken string = swa.listSecrets().properties.apiKey
