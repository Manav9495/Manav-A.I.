# Dockerfile - Manav A.I. (Express backend + static frontend)
FROM node:20-alpine

WORKDIR /app

# Install production dependencies from the committed lockfile first.
COPY backend/package.json backend/package-lock.json ./backend/
RUN cd backend && npm ci --omit=dev

# Copy the app (frontend, backend, docs, skills).
COPY . .

# Inside a container the server must listen on all interfaces to be reachable.
ENV HOST=0.0.0.0
ENV PORT=3000
EXPOSE 3000

CMD ["node", "backend/server.js"]
