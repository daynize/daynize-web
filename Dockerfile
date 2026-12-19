FROM node:22-alpine

WORKDIR /app

COPY gemini-live-test/package.json gemini-live-test/package-lock.json ./
RUN npm ci --omit=dev

COPY gemini-live-test/ ./
COPY scripts/grant-subscription.js ./scripts/grant-subscription.js
COPY scripts/revoke-subscription.js ./scripts/revoke-subscription.js
COPY ["DAYNIZE LOGO ONLY.png", "/DAYNIZE LOGO ONLY.png"]
COPY timeline.json ./timeline.json
COPY public/ ./public/

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=8080

EXPOSE 8080

CMD ["node", "server.js"]
