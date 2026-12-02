FROM node:20-bookworm-slim

WORKDIR /app
COPY package.json ./package.json
COPY back/package.json back/package-lock.json ./back/

WORKDIR /app/back
RUN npm ci --omit=dev

WORKDIR /app
COPY back ./back

ENV NODE_ENV=production
ENV PORT=5000
EXPOSE 5000
CMD ["node", "back/index.js"]
