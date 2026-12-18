FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --include=dev && install -o node -g node -m 600 /dev/null actions_log.jsonl
COPY data/ data/
COPY src/ src/
COPY tests/ tests/
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
