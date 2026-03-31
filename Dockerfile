# 1. Use the slim Node.js image
FROM node:22-slim

# 2. Set the working directory
WORKDIR /app
COPY package*.json ./
RUN npm install
# 3. Install system dependencies + Chromium
# Note: I added 'npx playwright install chromium' BEFORE the clean up
RUN apt-get update && apt-get install -y \
    wget \
    gnupg \
    && npx playwright install --with-deps chromium \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# 4. Copy package files and install Node dependencies


# 5. Copy your source code
COPY . .

# 6. Critical: This tells Playwright exactly where to look for the browser
# and ensures the folder exists and is accessible.
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
ENV IS_DOCKER=true  

# 7. Start the bot
# Use the array syntax for better signal handling (Ctrl+C works better)
CMD ["npx", "tsx", "index.ts"]