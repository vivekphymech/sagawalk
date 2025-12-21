FROM node:21-slim

# Install curl (optional unless used elsewhere)
RUN apt-get update && apt-get install -y curl && apt-get clean && rm -rf /var/lib/apt/lists/*


# Set working directory
WORKDIR /home/user

# Install expo CLI and create the project
RUN npm install -g expo-cli && \
    npx create-expo-app . --template blank-typescript --yes

# Install Navigation 
RUN npx --yes expo install @react-navigation/native @react-native-screens @react-native-safe-area-context @react-navigation/native-stack react-native-web

# Default command to run on sandbox start
CMD ["bash"]
