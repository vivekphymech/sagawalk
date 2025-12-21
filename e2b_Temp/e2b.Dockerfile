FROM node:22-slim

# Install curl (optional unless used elsewhere)
RUN apt-get update && apt-get install -y curl && apt-get clean && rm -rf /var/lib/apt/lists/*


# Set working directory
WORKDIR /home/user

# Install expo CLI and create the project
RUN npm install -g expo-cli && \
    npx create-expo-app . --template blank-typescript --yes

# Install Navigation and dependencies (explicitly add react-dom for web support)
RUN npx --yes expo install react-native-screens react-native-safe-area-context react-native-web react-dom
RUN npm install @react-navigation/native@^6.0.0 @react-navigation/native-stack@^6.0.0 @react-navigation/bottom-tabs@^6.0.0

# Default command to run on sandbox start
CMD ["bash"]
