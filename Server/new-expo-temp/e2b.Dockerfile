FROM node:21-slim
RUN apt-get update && apt-get install -y curl git && apt-get clean && rm -rf /var/lib/apt/lists
WORKDIR /home/user
RUN npx --yes create-expo-app@latest . --template blank --no-install
RUN npm install
RUN npx --yes expo install @react-navigation/native@6.1.17 react-native-screens@3.31.1 react-native-safe-area-context@4.10.1 @react-navigation/native-stack@6.9.26
CMD ["bash"]