FROM node:18-alpine

WORKDIR /app

# system deps for tesseract.js worker (optional)
RUN apk add --no-cache build-base cairo-dev jpeg-dev pango-dev giflib-dev

COPY package*.json ./
RUN npm install --production

COPY . .

# create upload dir
RUN mkdir -p uploads

EXPOSE 5008

CMD ["node", "src/server.js"]
