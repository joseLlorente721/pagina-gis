FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json tsconfig.json ./
COPY src ./src
RUN npm ci && npx tsc
ENV PORT=4002
ENV DATA_FILE=/data/christmas.json
EXPOSE 4002
CMD ["node", "dist/main.js"]
