# Configuration Quick Reference

## Azure AD App Registration - Complete Setup

### Step 1: Create App Registration

1. Go to [Azure Portal](https://portal.azure.com) → **Azure Active Directory** → **App registrations** → **New registration**
2. Fill in the details:
   - **Name**: `MSAL-Angular-API-Demo`
   - **Supported account types**: Single tenant (or your choice)
   - **Redirect URI**: Platform: Single-page application (SPA), URI: `http://localhost:4200`
3. Click **Register**

### Step 2: Expose an API

1. In your app registration, click **Expose an API** in the left menu
2. Click **Add** next to **Application ID URI**
   - Auto-populated: `api://YOUR_CLIENT_ID`
   - Example: `api://87f9fdf7-b0b9-4a10-95bd-133c2950ea3a`
   - Click **Save**
3. Click **+ Add a scope**
   - **Scope name**: `access_as_user` (or custom like `firms_api_access_as_user_dev`)
   - **Who can consent**: Admins and users
   - **Admin consent display name**: `Access API as user`
   - **Admin consent description**: `Allows the app to access the API on behalf of the signed-in user`
   - **User consent display name**: `Access API as you`
   - **User consent description**: `Allows the app to access the API on your behalf`
   - **State**: Enabled
4. Click **Add scope**

### Step 3: Grant Admin Consent

1. Go to **API permissions** in the left menu
2. You should see your custom scope under "Configured permissions"
3. Click **Grant admin consent for [Your Tenant]** if available
4. Verify status shows "Granted for [Your Tenant]"

### Step 4: Configure Authentication (if not done)

1. Go to **Authentication**
2. Ensure redirect URI `http://localhost:4200` is under **Single-page application**
3. Under **Implicit grant and hybrid flows**:
   - ✅ **Access tokens**
   - ✅ **ID tokens**
4. Click **Save**

## Values You Need

Copy these from your Azure AD App Registration (Overview page):

```
Application (client) ID: ___________________________
Directory (tenant) ID:   ___________________________
Scope name (from Expose an API): ___________________________
```

Full scope format: `api://[CLIENT_ID]/[SCOPE_NAME]`
Example: `api://87f9fdf7-b0b9-4a10-95bd-133c2950ea3a/firms_api_access_as_user_dev`

## Update These Files

### 1. Frontend: frontend/src/environments/environment.ts

Replace these values:
- Line 5: `clientId` → YOUR_CLIENT_ID
- Line 6: `authority` → https://login.microsoftonline.com/YOUR_TENANT_ID
- Line 11: `scopes` → `['api://YOUR_CLIENT_ID/YOUR_SCOPE_NAME']`

Example:
```typescript
scopes: ['api://87f9fdf7-b0b9-4a10-95bd-133c2950ea3a/access_as_user']
// or with custom scope:
scopes: ['api://87f9fdf7-b0b9-4a10-95bd-133c2950ea3a/firms_api_access_as_user_dev']
```

### 2. Backend: backend/appsettings.json

Replace these values:
- Line 4: `TenantId` → YOUR_TENANT_ID
- Line 5: `ClientId` → YOUR_CLIENT_ID  
- Line 6: `Audience` → `api://YOUR_CLIENT_ID`

Example:
```json
{
  "AzureAd": {
    "Instance": "https://login.microsoftonline.com/",
    "TenantId": "dbbbce05-3c7d-4318-a718-2abda77a1062",
    "ClientId": "87f9fdf7-b0b9-4a10-95bd-133c2950ea3a",
    "Audience": "api://87f9fdf7-b0b9-4a10-95bd-133c2950ea3a"
  }
}
```

## API Scope Setup

In Azure AD App Registration:
1. Go to "Expose an API"
2. Add scope: `access_as_user`
3. The full scope will be: `api://YOUR_CLIENT_ID/access_as_user`

## Testing Checklist

- [ ] Azure AD app registration created
- [ ] Redirect URI configured as SPA (http://localhost:4200)
- [ ] Application ID URI set (api://YOUR_CLIENT_ID)
- [ ] API scope exposed (e.g., access_as_user or firms_api_access_as_user_dev)
- [ ] Admin consent granted (if required)
- [ ] Frontend environment.ts updated with correct Client ID, Tenant ID, and Scope
- [ ] Backend appsettings.json updated with correct Client ID, Tenant ID, and Audience
- [ ] Backend running on port 5000 (`dotnet run` in backend directory)
- [ ] Frontend running on port 4200 (`npm start` in frontend directory)
- [ ] Can login successfully via Microsoft authentication
- [ ] Can get access token
- [ ] Can call API successfully (token validated by backend)

## After Configuration

Once everything is configured correctly, the application will:
- ✅ Request tokens specifically for your API (proper audience)
- ✅ Backend validates tokens are meant for your API (audience check)
- ✅ Tokens are cryptographically verified using Azure AD's public keys
- ✅ Production-ready MSAL implementation with best practices
