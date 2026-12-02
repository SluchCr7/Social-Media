FROM node:20-bookworm-slim AS build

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
RUN npm run build

FROM node:20-bookworm-slim AS runtime

WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/package.json ./package.json
WORKDIR /app/front
COPY --from=build /app/front/node_modules ./node_modules
COPY --from=build /app/front/.next ./.next
COPY --from=build /app/front/public ./public
COPY --from=build /app/front/package.json ./package.json

EXPOSE 3000
CMD ["npm", "run", "start", "--", "-H", "0.0.0.0"]
