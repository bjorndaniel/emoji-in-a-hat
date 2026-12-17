// ---------------------------------------------------------------------------
// Emoji in a Hat — resource-group-scoped deployment.
// Creates storage + Static Web App in an existing resource group (created once
// by hand, see README).
// Deploy:  az deployment group create -g rg-emoji-in-a-hat -f infra/main.bicep -p infra/main.bicepparam
// ---------------------------------------------------------------------------

targetScope = 'resourceGroup'

@description('Region for storage (where high scores live).')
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

module resources 'resources.bicep' = {
  name: 'emojihat-resources'
  params: {
    location: location
    swaLocation: swaLocation
    namePrefix: namePrefix
  }
}

output resourceGroupName string = resourceGroup().name
output staticWebAppName string = resources.outputs.staticWebAppName
output staticWebAppHostname string = resources.outputs.staticWebAppHostname
output storageAccountName string = resources.outputs.storageAccountName
