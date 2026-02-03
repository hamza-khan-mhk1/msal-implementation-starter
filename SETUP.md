# Setup Instructions

## First Time Setup

After cloning this repository, you need to create your configuration files with actual Azure AD credentials:

### Frontend Configuration

1. Copy the example environment files:
   ```bash
   cd frontend/src/environments
   cp environment.example.ts environment.ts
   cp environment.prod.example.ts environment.prod.ts
   ```

2. Edit `environment.ts` and replace:
   - `YOUR_CLIENT_ID_HERE` with your Azure AD Application (client) ID
   - `YOUR_TENANT_ID_HERE` with your Azure AD Directory (tenant) ID
   - `YOUR_SCOPE_NAME` with your API scope name (e.g., `access_as_user` or `firms_api_access_as_user_dev`)

### Backend Configuration

1. Copy the example settings files:
   ```bash
   cd backend
   cp appsettings.example.json appsettings.json
   cp appsettings.Development.example.json appsettings.Development.json
   ```

2. Edit both `appsettings.json` and `appsettings.Development.json` and replace:
   - `YOUR_TENANT_ID_HERE` with your Azure AD Directory (tenant) ID
   - `YOUR_CLIENT_ID_HERE` with your Azure AD Application (client) ID

## Important

⚠️ **Never commit files with actual credentials!**

The following files are in `.gitignore` and should never be pushed to the repository:
- `frontend/src/environments/environment.ts`
- `frontend/src/environments/environment.prod.ts`
- `backend/appsettings.json`
- `backend/appsettings.Development.json`

Only the `.example.*` template files are tracked in git.
