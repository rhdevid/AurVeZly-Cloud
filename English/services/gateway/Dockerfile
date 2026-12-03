FROM node:20-alpine
WORKDIR /app
COPY services/gateway/package.json services/gateway/package-lock.json* ./
RUN npm install --omit=dev
COPY services/gateway/src ./src
ENV NODE_ENV=production
USER node
EXPOSE 8787
CMD ["node", "--import", "tsx", "src/index.ts"]
