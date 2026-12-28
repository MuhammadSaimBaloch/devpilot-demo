FROM node:24-bookworm-slim AS nodebase
FROM nodebase AS client
WORKDIR /app
COPY client/package.json client/package-lock.json ./
RUN npm ci
COPY client/ ./
RUN npm run build && test -f dist/index.html && test ! -L dist && test -z "$(find dist -type l -print -quit)"
FROM nodebase AS server
WORKDIR /app
COPY server/package.json server/package-lock.json ./
RUN npm ci
COPY server/ ./
RUN npm prune --omit=dev && test -f server.js
FROM nodebase AS runtime
WORKDIR /app
ENV NODE_ENV=production PORT=8080
COPY --from=server /app ./api
COPY --from=client /app/dist ./dist
COPY .devpilot/serve.mjs ./.devpilot/serve.mjs
USER node
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=4s --start-period=15s --retries=3 CMD ["node","-e","fetch('http://127.0.0.1:8080/api/health',{signal:AbortSignal.timeout(2500),redirect:'error'}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node", ".devpilot/serve.mjs"]
