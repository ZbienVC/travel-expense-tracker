# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files and build config
COPY package*.json ./
COPY tsconfig*.json vite.config.ts index.html ./

# Install dependencies
RUN npm ci

# Copy source code and the database schema
COPY src ./src
COPY prisma ./prisma

# Make the typed database client, then build backend and frontend
RUN npx prisma generate
RUN npm run build

# Production stage
FROM node:18-alpine

WORKDIR /app

# Install only production dependencies
COPY package*.json ./
RUN npm ci --omit=dev

# Copy Prisma
COPY prisma ./prisma

# Copy built files from builder
COPY --from=builder /app/dist ./dist

# Copy the database client made in the builder (the prisma CLI is a dev dependency,
# so running it here would download an unpinned copy)
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Expose port
EXPOSE 3000

# Start server
CMD ["node", "dist/server/index.js"]
