# Base Image
FROM node:18-alpine AS builder

# Set working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json (if available)
COPY package.json ./
COPY package-lock.json* ./

# Install dependencies
RUN npm ci

ENV VITE_BASE_URL=https://bfhldevapigw.healthrx.co.in/automation-nova-be-v2
# WS must go through the APIM gateway (dev-api ingress is unreachable from some
# client networks). automation-nova-be-ws is a websocket-type APIM API created
# out-of-band (az/portal) — the apim-deployment pipeline tool can't declare it.
ENV VITE_WS_URL=wss://bfhldevapigw.healthrx.co.in/automation-nova-be-v2

# Copy the entire project
COPY . .

# Build the Vite React app
RUN npm run build

# Production Image - Use nginx to serve static files
FROM nginx:alpine AS runner

# Copy built files from builder stage to nginx html directory
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom nginx config — overwrite MAIN nginx.conf instead of conf.d
COPY nginx.conf /etc/nginx/nginx.conf

# Expose port 3000 for nginx
EXPOSE 3000

# Start nginx
CMD ["nginx", "-g", "daemon off;"]