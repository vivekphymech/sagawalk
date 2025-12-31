FROM node:22-slim

# Install curl (optional unless used elsewhere)
RUN apt-get update && apt-get install -y curl && apt-get clean && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /home/user

# Copy the pre-configured Expo app with Tailwind (NativeWind) already set up
# This folder includes: expo, nativewind, react-native-web, react-dom,
# react-native-reanimated, react-native-safe-area-context, TypeScript,
# and all necessary config files (tailwind.config.js, metro.config.js, babel.config.js)
COPY expo_app_for_e2b/ .

# Install dependencies from package.json (already configured with NativeWind/Tailwind)
RUN npm install

# Install additional dependencies not included in the base template:
# - react-native-screens (for navigation)
# - React Navigation packages for routing
# - @expo/vector-icons (for icons)
# - react-native-svg (for SVG graphics)
RUN npx --yes expo install react-native-screens react-native-svg
RUN npm install @react-navigation/native@^6.0.0 @react-navigation/native-stack@^6.0.0 @react-navigation/bottom-tabs@^6.0.0 @expo/vector-icons

# Default command to run on sandbox start
CMD ["bash"]
