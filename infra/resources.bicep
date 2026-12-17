// ---------------------------------------------------------------------------
// Resource-group-scoped resources for Emoji in a Hat.
// Storage (high-score + rate-limit tables) + Static Web App with API settings.
// ---------------------------------------------------------------------------

@description('Region for the storage account (where high scores live).')
param location string

@description('Region for the Static Web App control plane.')
param swaLocation string

@description('Base name used to derive resource names.')
param namePrefix string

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
    // Deployment happens via the GitHub Actions workflow using the deploy token.
    allowConfigFileUpdates: true
    // Only production is deployed; no PR preview environments (CHORE-008).
    stagingEnvironmentPolicy: 'Disabled'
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
