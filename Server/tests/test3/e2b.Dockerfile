FROM e2bdev/code-interpreter:latest

# Install curl and git
RUN apt-get update && apt-get install -y curl git && apt-get clean && rm -rf /var/lib/apt/lists

# Create the Expo project inside /my-app
RUN npx --yes create-expo-app@latest my-app --template blank

