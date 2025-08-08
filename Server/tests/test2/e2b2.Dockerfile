FROM node:21-slim


RUN apt-get update && apt-get install -y curl git && \
    apt-get clean && rm -rf /var/lib/apt/lists/*


WORKDIR /home/user


RUN npx --yes create-expo-app@latest expo-app --template blank 


WORKDIR /home/user/expo-app


RUN npx --yes expo install\
  @react-navigation/native@latest\
  react-native-screens@latest\
  react-native-safe-area-context@latest\
  @react-navigation/native-stack@latest


RUN mv /home/user/expo-app/* /home/user/ && rm -rf /home/user/expo-app


WORKDIR /home/user

CMD ["bash"]
