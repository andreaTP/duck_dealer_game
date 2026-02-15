FROM node:20-slim

WORKDIR /app

# Copy package files
COPY package.json ./
COPY shared/package.json shared/
COPY backend/package.json backend/
COPY frontend/package.json frontend/

# Install all dependencies
RUN npm install

# Copy source code
COPY shared/ shared/
COPY backend/ backend/
COPY frontend/ frontend/
COPY tsconfig.base.json ./

# Build shared
RUN npm run build:shared

# Build backend
RUN npm run build:backend

# Build frontend (Expo web export)
RUN cd frontend && npx expo export --platform web

# Prune dev dependencies
RUN npm prune --production --workspace=backend
RUN npm prune --production --workspace=shared

EXPOSE 3001

CMD ["node", "backend/dist/index.js"]
