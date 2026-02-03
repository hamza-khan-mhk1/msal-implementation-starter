# MSAL Angular + .NET Core API - Hello World

This project demonstrates authentication using Microsoft Authentication Library (MSAL) in an Angular frontend that communicates with a .NET Core API backend. The backend validates JWT tokens issued by Azure AD (Entra ID).

## Project Structure

```
msal-implementation/
├── frontend/              # Angular application with MSAL
│   ├── src/
│   │   ├── app/
│   │   │   ├── services/
│   │   │   │   └── api.service.ts
│   │   │   ├── app.component.ts
│   │   │   ├── app.component.html
│   │   │   ├── app.component.css
│   │   │   ├── app.config.ts
│   │   │   └── app.routes.ts
│   │   ├── environments/
│   │   │   ├── environment.ts
│   │   │   └── environment.prod.ts
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── styles.css
│   ├── angular.json
│   ├── package.json
│   └── tsconfig.json
│
├── backend/              # .NET Core Web API
│   ├── Controllers/
│   │   ├── HelloController.cs
│   │   └── ProtectedController.cs
│   ├── Properties/
│   │   └── launchSettings.json
│   ├── Program.cs
│   ├── MsalApi.csproj
│   ├── appsettings.json
│   └── appsettings.Development.json
│
└── README.md
```

## Prerequisites

- Node.js (v18 or higher)
- .NET 8.0 SDK
- Angular CLI (`npm install -g @angular/cli`)
- Azure AD (Entra ID) App Registration

## Azure AD (Entra ID) Setup

### Step 1: Create App Registration

1. Go to [Azure Portal](https://portal.azure.com)
2. Navigate to **Azure Active Directory** → **App registrations** → **New registration**
3. Fill in the details:
   - **Name**: `MSAL-Angular-API-Demo`
   - **Supported account types**: Choose based on your needs (e.g., "Accounts in this organizational directory only")
   - **Redirect URI**: 
     - Platform: Single-page application (SPA)
     - URI: `http://localhost:4200`
4. Click **Register**

### Step 2: Expose an API and Add Scope

1. In your app registration, go to **Expose an API** in the left menu
2. Click **Add** next to **Application ID URI**
   - It should auto-populate with: `api://YOUR_CLIENT_ID`
   - Click **Save**
3. Click **+ Add a scope**
   - **Scope name**: `access_as_user` (or use your existing scope like `firms_api_access_as_user_dev`)
   - **Who can consent**: Admins and users
   - **Admin consent display name**: `Access API as user`
   - **Admin consent description**: `Allows the app to access the API on behalf of the signed-in user`
   - **User consent display name**: `Access API as you`
   - **User consent description**: `Allows the app to access the API on your behalf`
   - **State**: Enabled
4. Click **Add scope**

### Step 3: Grant API Permissions

1. Go to **API permissions** in the left menu
2. You should see your custom scope listed under "Configured permissions"
3. Click **Grant admin consent for [Your Tenant]** (if available and if admin consent is required)
4. Ensure the status shows "Granted for [Your Tenant]"

### Step 4: Configure Authentication

1. Go to **Authentication**
2. Ensure the redirect URI `http://localhost:4200` is listed under **Single-page application**
3. Under **Implicit grant and hybrid flows**, check:
   - ✅ **Access tokens** (used for implicit flows)
   - ✅ **ID tokens** (used for implicit and hybrid flows)
4. Save changes

### Step 5: Get Your Configuration Values

After creating the app registration, note down:

- **Application (client) ID**: Found on the Overview page
- **Directory (tenant) ID**: Found on the Overview page
- **Scope name**: Found under Expose an API (e.g., `access_as_user` or `firms_api_access_as_user_dev`)

## Configuration

### Frontend Configuration

Edit `frontend/src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  msalConfig: {
    auth: {
      clientId: 'YOUR_CLIENT_ID_HERE',           // Replace with your Application (client) ID
      authority: 'https://login.microsoftonline.com/YOUR_TENANT_ID_HERE',  // Replace with your Directory (tenant) ID
      redirectUri: 'http://localhost:4200',
    }
  },
  apiConfig: {
    scopes: ['api://YOUR_CLIENT_ID_HERE/access_as_user'],  // Replace with your client ID
    uri: 'http://localhost:5000/api'
  }
};
```

### Backend Configuration

Edit `backend/appsettings.json`:

```json
{
  "AzureAd": {
    "Instance": "https://login.microsoftonline.com/",
    "TenantId": "YOUR_TENANT_ID_HERE",     // Replace with your Directory (tenant) ID
    "ClientId": "YOUR_CLIENT_ID_HERE",      // Replace with your Application (client) ID
    "Audience": "api://YOUR_CLIENT_ID_HERE" // Replace with your client ID
  },
  "Cors": {
    "AllowedOrigins": [
      "http://localhost:4200"
    ]
  }
}
```

## Installation & Running

### Backend (.NET Core API)

1. Navigate to the backend directory:
   ```powershell
   cd backend
   ```

2. Restore packages:
   ```powershell
   dotnet restore
   ```

3. Run the API:
   ```powershell
   dotnet run
   ```

   The API will start at `http://localhost:5000`
   Swagger UI will be available at `http://localhost:5000/swagger`

### Frontend (Angular)

1. Navigate to the frontend directory:
   ```powershell
   cd frontend
   ```

2. Install dependencies:
   ```powershell
   npm install
   ```

3. Start the development server:
   ```powershell
   npm start
   ```

   The Angular app will start at `http://localhost:4200`

## Using the Application

1. Open your browser and navigate to `http://localhost:4200`
2. Click **"Login with Microsoft"** button
3. Sign in with your Azure AD credentials
4. After successful login, you'll see your name and available actions:
   - **Get Access Token**: Retrieves and displays the JWT access token
   - **Call Backend API**: Makes an authenticated request to the .NET Core API
   - **Clear Messages**: Clears all displayed messages
   - **Logout**: Signs out the user

## API Endpoints

### GET /api/hello
Returns a welcome message with authenticated user information.

**Response:**
```json
{
  "message": "Hello from .NET Core API!",
  "authenticatedUser": "John Doe",
  "userId": "...",
  "email": "john@example.com",
  "timestamp": "2026-02-02T...",
  "tokenValidated": true
}
```

### GET /api/hello/claims
Returns all claims from the JWT token.

**Response:**
```json
{
  "message": "Token claims retrieved successfully",
  "totalClaims": 15,
  "claims": [
    { "type": "aud", "value": "..." },
    { "type": "iss", "value": "..." },
    ...
  ]
}
```

### GET /api/protected
Returns protected data (requires authentication).

**Response:**
```json
{
  "message": "This is protected data from the API",
  "data": [...],
  "accessedBy": "John Doe",
  "accessTime": "2026-02-02T..."
}
```

### GET /api/protected/status
Returns authentication status.

**Response:**
```json
{
  "message": "You are authenticated!",
  "isAuthenticated": true,
  "authenticationType": "Bearer",
  "user": "John Doe"
}
```

## How It Works

### Authentication Flow

1. **User Login**: User clicks "Login with Microsoft"
2. **Redirect to Azure AD**: MSAL redirects to Microsoft login page
3. **User Authentication**: User enters credentials and consents to permissions
4. **Token Acquisition**: Azure AD issues tokens (ID token, access token, refresh token)
5. **Return to App**: User is redirected back to Angular app with tokens
6. **Token Storage**: MSAL stores tokens securely in browser storage

### API Call Flow

1. **Token Retrieval**: Angular app retrieves access token from MSAL
2. **API Request**: Makes HTTP request with token in Authorization header
3. **Token Validation**: .NET Core API validates the JWT token
4. **Response**: API returns data if token is valid

### Token Validation (Backend)

The .NET Core API validates tokens by:

1. **Signature Verification**: Validates JWT signature using public keys from Azure AD
2. **Issuer Validation**: Ensures token was issued by the correct Azure AD tenant
3. **Audience Validation**: Confirms token is intended for this API
4. **Expiration Check**: Verifies token hasn't expired
5. **Scope Validation**: Checks required scopes are present

## Token Types

- **Access Token**: Used to authenticate API requests (short-lived, typically 1 hour)
- **ID Token**: Contains user identity information
- **Refresh Token**: Used to obtain new access tokens without re-authentication (long-lived)

## Security Features

- ✅ JWT token validation
- ✅ CORS configuration
- ✅ HTTPS ready (configure in production)
- ✅ Scope-based authorization
- ✅ Secure token storage (MSAL handles this)
- ✅ Token expiration handling
- ✅ Silent token refresh

## Troubleshooting

### Common Issues

**1. CORS Errors**
- Ensure the backend is running
- Check CORS configuration in `appsettings.json`
- Verify frontend origin matches allowed origins

**2. Token Validation Fails**
- Verify Azure AD configuration matches in both frontend and backend
- Ensure TenantId and ClientId are correct
- Check that API scope is properly exposed and matches in both apps

**3. Login Redirect Issues**
- Verify redirect URI in Azure AD matches exactly `http://localhost:4200`
- Check that SPA platform is selected for redirect URI

**4. 401 Unauthorized**
- Ensure user has consented to API permissions
- Check token is being sent in Authorization header
- Verify backend Azure AD configuration

## Production Deployment

### Frontend
1. Update `environment.prod.ts` with production URLs
2. Build: `ng build --configuration production`
3. Deploy `dist/` folder to hosting service
4. Update Azure AD redirect URI with production URL

### Backend
1. Update `appsettings.json` with production settings
2. Enable HTTPS
3. Update CORS allowed origins
4. Publish: `dotnet publish -c Release`
5. Deploy to hosting service (Azure App Service, IIS, etc.)

## Additional Resources

- [MSAL Angular Documentation](https://github.com/AzureAD/microsoft-authentication-library-for-js/tree/dev/lib/msal-angular)
- [Microsoft Identity Web Documentation](https://github.com/AzureAD/microsoft-identity-web)
- [Azure AD App Registration Guide](https://docs.microsoft.com/en-us/azure/active-directory/develop/quickstart-register-app)
- [JWT Token Structure](https://jwt.io/)

## License

This is a sample project for educational purposes.
