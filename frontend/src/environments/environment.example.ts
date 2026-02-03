export const environment = {
  production: false,
  msalConfig: {
    auth: {
      clientId: 'YOUR_CLIENT_ID_HERE', // Application (client) ID from Azure Portal
      authority: 'https://login.microsoftonline.com/YOUR_TENANT_ID_HERE', // Directory (tenant) ID
      redirectUri: 'http://localhost:4200',
    }
  },
  apiConfig: {
    // Custom API scope - replace with your actual scope name
    scopes: ['api://YOUR_CLIENT_ID_HERE/YOUR_SCOPE_NAME'],
    uri: 'http://localhost:5000/api'
  }
};
