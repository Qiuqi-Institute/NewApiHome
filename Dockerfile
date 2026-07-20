FROM node:22-alpine

WORKDIR /app

COPY package.json server.js ./
COPY public ./public

ENV NODE_ENV=production
ENV PORT=34176
ENV RESOURCE_PATH=pig-home
ENV SITE_NAME=猪娘免费短剧
ENV ANNOUNCEMENT=余额请联系管理员获取

EXPOSE 34176

CMD ["node", "server.js"]
