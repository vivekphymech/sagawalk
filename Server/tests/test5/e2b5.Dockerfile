# Use the required E2B base image
FROM e2bdev/code-interpreter:latest

# Install Node.js and npm (if not already in base image)
RUN apt-get update && apt-get install -y curl && \
    curl -fsSL https://deb.nodesource.com/setup_21.x | bash - && \
    apt-get install -y nodejs

# Set working directory
WORKDIR /home/user

# Create Expo app
RUN npx --yes create-expo-app@latest . --template blank

# Install React Navigation packages
RUN npx --yes expo install \
    @react-navigation/native@latest \
    react-native-screens@latest \
    react-native-safe-area-context@latest \
    @react-navigation/native-stack@latest

CMD ["bash"]