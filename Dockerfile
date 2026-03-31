# 1. Use the slim Node.js image
FROM node:22-slim

# 2. Set the working directory
WORKDIR /app

# 3. Set the Browser Path early so both the INSTALLER and the APP use the same folder
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
ENV IS_DOCKER=true

# 4. Install system tools needed for the setup
RUN apt-get update && apt-get install -y wget gnupg

# 5. Copy package files and install Node dependencies first
COPY package*.json ./
RUN npm install

# 6. Install Chromium and its OS dependencies
# We pass the ENV variable specifically here to ensure it hits /ms-playwright
RUN npx playwright install --with-deps chromium \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# 7. Copy your source code
COPY . .

# 8. Start the bot
CMD ["npx", "tsx", "index.ts"]