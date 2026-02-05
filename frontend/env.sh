#!/bin/sh

# Replace environment variables in the Angular app at runtime
# This script runs when the container starts

ROOT_DIR=/usr/share/nginx/html

# Check if environment variables are set
if [ -z "$MSAL_CLIENT_ID" ] || [ -z "$MSAL_AUTHORITY" ] || [ -z "$MSAL_REDIRECT_URI" ] || [ -z "$API_SCOPE" ] || [ -z "$API_URI" ]; then
  echo "WARNING: One or more environment variables are not set!"
  echo "MSAL_CLIENT_ID: ${MSAL_CLIENT_ID:-NOT SET}"
  echo "MSAL_AUTHORITY: ${MSAL_AUTHORITY:-NOT SET}"
  echo "MSAL_REDIRECT_URI: ${MSAL_REDIRECT_URI:-NOT SET}"
  echo "API_SCOPE: ${API_SCOPE:-NOT SET}"
  echo "API_URI: ${API_URI:-NOT SET}"
fi

# Replace env vars in all JS files
for file in $ROOT_DIR/*.js $ROOT_DIR/**/*.js; do
  if [ -f "$file" ]; then
    # Replace placeholders with actual environment variables
    sed -i "s|__MSAL_CLIENT_ID__|${MSAL_CLIENT_ID}|g" $file
    sed -i "s|__MSAL_AUTHORITY__|${MSAL_AUTHORITY}|g" $file
    sed -i "s|__MSAL_REDIRECT_URI__|${MSAL_REDIRECT_URI}|g" $file
    sed -i "s|__API_SCOPE__|${API_SCOPE}|g" $file
    sed -i "s|__API_URI__|${API_URI}|g" $file
  fi
done

echo "Environment variables injected successfully"
