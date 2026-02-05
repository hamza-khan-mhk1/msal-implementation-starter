# Dockerfile for Angular frontend (Azure App Service)
FROM node:18-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build --prod

# Use NGINX to serve the app and inject environment variables at runtime
FROM nginx:alpine

# Copy custom nginx config
COPY nginx.conf /etc/nginx/nginx.conf

# Copy built app from the correct output directory
COPY --from=build /app/dist/msal-angular-app /usr/share/nginx/html

# Copy env substitution script
COPY env.sh /docker-entrypoint.d/env.sh
RUN chmod +x /docker-entrypoint.d/env.sh

# Create a dummy package.json to prevent Azure from running npm commands
RUN echo '{"scripts":{"start":"echo ready"}}' > /package.json

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
