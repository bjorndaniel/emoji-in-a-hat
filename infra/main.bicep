// ---------------------------------------------------------------------------
// Emoji in a Hat — subscription-scoped deployment.
// Creates the resource group, then storage + Static Web App inside it.
// Deploy:  az deployment sub create -l swedencentral -f infra/main.bicep
// ---------------------------------------------------------------------------

targetScope = 'subscription'

@description('Resource group name (must start with rg-).')
param resourceGroupName string = 'rg-emoji-in-a-hat'

@description('Region for the resource group + storage (where high scores live).')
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

@description('Base name used to derive resource names.')
param namePrefix string = 'emojihat'

resource rg 'Microsoft.Resources/resourceGroups@2024-03-01' = {
  name: resourceGroupName
  location: location
}

module resources 'resources.bicep' = {
  name: 'emojihat-resources'
  scope: rg
  params: {
    location: location
    swaLocation: swaLocation
    namePrefix: namePrefix
  }
}

output resourceGroupName string = rg.name
output staticWebAppName string = resources.outputs.staticWebAppName
output staticWebAppHostname string = resources.outputs.staticWebAppHostname
output storageAccountName string = resources.outputs.storageAccountName
