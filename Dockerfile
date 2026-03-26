FROM node:18-alpine

WORKDIR /app

# Copy generic package files
COPY package*.json ./
RUN npm install

# Copy application source code
COPY . .

# Set environment variables for the unified gateway
ENV PORT=3001
ENV NODE_ENV=development

# By default BASE_PATH will be injected by docker-compose or the gateway proxy
# ENV BASE_PATH=/preview-demo

EXPOSE 3001

CMD ["npm", "run", "dev"]
