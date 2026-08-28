# Multi-stage Dockerfile for production deployment
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root and workspaces
COPY package*.json ./
COPY client/package*.json ./client/
COPY server/package*.json ./server/

# Install dependencies
RUN npm run install:all

# Copy source files
COPY client ./client
COPY server ./server

# Build frontend
RUN cd client && npm run build

# Production image
FROM node:20-alpine

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=5050

COPY package*.json ./
COPY server/package*.json ./server/

RUN cd server && npm install --omit=dev

COPY --from=builder /app/client/dist ./client/dist
COPY server ./server

EXPOSE 5050

CMD ["node", "server/server.js"]
