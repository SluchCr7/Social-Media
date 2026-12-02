FROM node:20-bookworm-slim AS backend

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

FROM node:20-bookworm-slim AS frontend-build

WORKDIR /app
COPY package.json ./package.json
COPY front/package.json front/package-lock.json ./front/
WORKDIR /app/front
RUN npm ci

ARG NEXT_PUBLIC_BACK_URL=http://localhost:5000
ARG NEXT_PUBLIC_WEBSITE_NAME=Zocial
ENV NEXT_PUBLIC_BACK_URL=${NEXT_PUBLIC_BACK_URL}
ENV NEXT_PUBLIC_WEBSITE_NAME=${NEXT_PUBLIC_WEBSITE_NAME}
COPY front ./
WORKDIR /app/front
RUN npm run build

FROM node:20-bookworm-slim AS frontend

WORKDIR /app
ENV NODE_ENV=production
COPY --from=frontend-build /app/package.json ./package.json
WORKDIR /app/front
COPY --from=frontend-build /app/front/node_modules ./node_modules
COPY --from=frontend-build /app/front/.next ./.next
COPY --from=frontend-build /app/front/public ./public
COPY --from=frontend-build /app/front/package.json ./package.json
EXPOSE 3000
CMD ["npm", "run", "start", "--", "-H", "0.0.0.0"]
