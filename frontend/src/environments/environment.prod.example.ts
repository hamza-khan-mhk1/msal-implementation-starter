export const environment = {
  production: true,
  msalConfig: {
    auth: {
      clientId: 'YOUR_CLIENT_ID_HERE',
      authority: 'https://login.microsoftonline.com/YOUR_TENANT_ID_HERE',
      redirectUri: 'YOUR_PRODUCTION_URL',
    }
  },
  apiConfig: {
    scopes: ['api://YOUR_CLIENT_ID_HERE/YOUR_SCOPE_NAME'],
    uri: 'YOUR_PRODUCTION_API_URL/api'
  }
};
