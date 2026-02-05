# Environment Variables Configuration for Azure Deployment

## Backend (ASP.NET API)

The backend automatically reads environment variables from Azure App Service Application Settings. No special configuration needed in the Dockerfile.

### How it works:
- ASP.NET Core automatically loads environment variables
- Azure App Service "Application settings" override `appsettings.json` values
- No code changes required

### Configure in Azure Portal:
1. Go to your App Service → **Configuration** → **Application settings**
2. Add the following environment variables:

```
ASPNETCORE_ENVIRONMENT=Production
AzureAd__Instance=https://login.microsoftonline.com/
AzureAd__TenantId=YOUR_TENANT_ID
AzureAd__ClientId=YOUR_CLIENT_ID
AzureAd__Audience=api://YOUR_CLIENT_ID
```

### Using Azure CLI:
```bash
az webapp config appsettings set --name <backend-app-name> --resource-group <resource-group> --settings \
  ASPNETCORE_ENVIRONMENT=Production \
  AzureAd__Instance="https://login.microsoftonline.com/" \
  AzureAd__TenantId="YOUR_TENANT_ID" \
  AzureAd__ClientId="YOUR_CLIENT_ID" \
  AzureAd__Audience="api://YOUR_CLIENT_ID"
```

---

## Frontend (Angular App)

The frontend uses **runtime environment variable injection**. Environment variables are replaced when the container starts.

### How it works:
1. Angular builds with placeholder values (e.g., `__MSAL_CLIENT_ID__`)
2. When the container starts, `env.sh` script replaces placeholders with actual values
3. NGINX serves the updated files

### Configure in Azure Portal:
1. Go to your App Service → **Configuration** → **Application settings**
2. Add the following environment variables:

```
MSAL_CLIENT_ID=87f9fdf7-b0b9-4a10-95bd-133c2950ea3a
MSAL_AUTHORITY=https://login.microsoftonline.com/YOUR_TENANT_ID
MSAL_REDIRECT_URI=https://your-frontend-app.azurewebsites.net
API_SCOPE=api://87f9fdf7-b0b9-4a10-95bd-133c2950ea3a/firms_api_access_as_user_dev
API_URI=https://your-backend-app.azurewebsites.net/api
```

### Using Azure CLI:
```bash
az webapp config appsettings set --name <frontend-app-name> --resource-group <resource-group> --settings \
  MSAL_CLIENT_ID="87f9fdf7-b0b9-4a10-95bd-133c2950ea3a" \
  MSAL_AUTHORITY="https://login.microsoftonline.com/YOUR_TENANT_ID" \
  MSAL_REDIRECT_URI="https://your-frontend-app.azurewebsites.net" \
  API_SCOPE="api://87f9fdf7-b0b9-4a10-95bd-133c2950ea3a/firms_api_access_as_user_dev" \
  API_URI="https://your-backend-app.azurewebsites.net/api"
```

---

## Testing Locally with Docker

### Backend:
```bash
docker build -t msal-backend ./backend
docker run -p 5000:80 \
  -e ASPNETCORE_ENVIRONMENT=Production \
  -e AzureAd__TenantId=YOUR_TENANT_ID \
  -e AzureAd__ClientId=YOUR_CLIENT_ID \
  msal-backend
```

### Frontend:
```bash
docker build -t msal-frontend ./frontend
docker run -p 4200:80 \
  -e MSAL_CLIENT_ID=YOUR_CLIENT_ID \
  -e MSAL_AUTHORITY=https://login.microsoftonline.com/YOUR_TENANT_ID \
  -e MSAL_REDIRECT_URI=http://localhost:4200 \
  -e API_SCOPE=api://YOUR_CLIENT_ID/access_as_user \
  -e API_URI=http://localhost:5000/api \
  msal-frontend
```

---

## Deployment to Azure

### Build and Push Images:
```bash
# Login to Azure Container Registry
az acr login --name <your-registry-name>

# Build and push backend
docker build -t <your-registry-name>.azurecr.io/msal-backend:latest ./backend
docker push <your-registry-name>.azurecr.io/msal-backend:latest

# Build and push frontend
docker build -t <your-registry-name>.azurecr.io/msal-frontend:latest ./frontend
docker push <your-registry-name>.azurecr.io/msal-frontend:latest
```

### Create App Services:
```bash
# Create backend app service
az webapp create --resource-group <resource-group> --plan <app-service-plan> \
  --name <backend-app-name> --deployment-container-image-name <your-registry-name>.azurecr.io/msal-backend:latest

# Create frontend app service
az webapp create --resource-group <resource-group> --plan <app-service-plan> \
  --name <frontend-app-name> --deployment-container-image-name <your-registry-name>.azurecr.io/msal-frontend:latest
```

### Configure environment variables as shown above in each App Service's Application Settings.

---

## Important Notes

1. **Frontend placeholders**: The production environment file uses placeholders that get replaced at runtime
2. **Backend configuration**: Uses standard ASP.NET configuration hierarchy (appsettings.json → environment variables)
3. **Security**: Never commit sensitive values to source control
4. **CORS**: Make sure to configure CORS in your backend to allow requests from the frontend domain
5. **Redirect URIs**: Update Azure AD app registration with your production redirect URIs
