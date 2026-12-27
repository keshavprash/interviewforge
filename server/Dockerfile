FROM node:22-alpine AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
RUN addgroup -S app && adduser -S app -G app && mkdir -p uploads && chown -R app:app /app
USER app
EXPOSE 5000
CMD ["node", "src/server.js"]
