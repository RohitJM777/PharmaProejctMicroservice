FROM node:18-alpine

WORKDIR /app

# Copy package files first
COPY package*.json ./

# Install dependencies
RUN npm install

# Then copy application code
COPY . .

EXPOSE 5004

# Use npm start instead of direct node command
CMD ["npm", "start"]