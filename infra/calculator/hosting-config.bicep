// ---------------------------------------------------------------------------
// Calculator — single-region static hosting configuration (TASK-001, proposed).
// Serves the static client-only calculator assets (HTML, CSS, JS) over HTTPS
// from a single Azure Static Web App resource in a single region. No
// application server, API, or data store is provisioned: calculation inputs,
// expressions and results are processed only in the browser after the
// static assets download, and are not sent to any server, API, or third
// party. Availability relies on the Azure hosting platform's built-in SLA;
// single-region hosting is an accepted risk for this release (CDN/multi-region
// hosting is a possible future option, out of scope today).
// ---------------------------------------------------------------------------
targetScope = 'resourceGroup'

@description('Environment name: dev | staging | production')
@allowed(['dev', 'staging', 'production'])
param environmentName string

@description('Azure region for the static hosting resource')
param location string = resourceGroup().location

@description('Base name used to derive the resource name')
param appBaseName string = 'smartserve-calculator'

@description('Static Web App SKU (Free is sufficient for a static client-only app)')
@allowed(['Free', 'Standard'])
param skuName string = 'Free'

var namePrefix = '${appBaseName}-${environmentName}'
var suffix = uniqueString(resourceGroup().id, environmentName)

// Single Azure Static Web App resource in a single region. No backend
// configuration, API integration, or linked data store is defined here.
resource calculatorStaticSite 'Microsoft.Web/staticSites@2023-12-01' = {
  name: take('${namePrefix}-${suffix}', 60)
  location: location
  sku: {
    name: skuName
    tier: skuName
  }
  properties: {
    // Static-assets-only build output; no API backend is attached.
    buildProperties: {
      appLocation: 'src/frontend/calculator'
      outputLocation: 'dist'
    }
  }
}

output calculatorHostName string = calculatorStaticSite.properties.defaultHostname
output calculatorResourceId string = calculatorStaticSite.id
