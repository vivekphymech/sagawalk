FROM node:21-slim

# Install curl (optional unless used elsewhere)
RUN apt-get update && apt-get install -y curl && apt-get clean && rm -rf /var/lib/apt/lists/*

# Copy in compile script
COPY compile_page.sh /compile_page.sh
RUN chmod +x /compile_page.sh

# Set working directory
WORKDIR /home/user

# Install expo CLI and create the project
RUN npm install -g expo-cli && \
    npx create-expo-app . --template blank --yes

# Default command to run on sandbox start
CMD ["/compile_page.sh"]
