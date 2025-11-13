# AEGIS Tool Runner Docker Image
FROM node:20-alpine

WORKDIR /app

# Install Docker CLI (for dockerode to communicate with host Docker daemon)
RUN apk add --no-cache docker-cli

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy source code
COPY src/ ./src/

# Build TypeScript
RUN npm run build

# Expose API port
EXPOSE 3001

# Start worker and API server
CMD ["node", "dist/index.js"]

