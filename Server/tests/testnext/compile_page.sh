#!/bin/bash

# Wait for Expo dev server on port 19000
function ping_server() {
  counter=0
  response=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:19000")
  while [[ ${response} -ne 200 ]]; do
    let counter++
    if (( counter % 20 == 0 )); then
      echo "Waiting for Expo server to start..."
      sleep 0.1
    fi
    response=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:19000")
  done
}

ping_server &

cd /home/user
# You can use --dev-client if you're building with EAS
npx expo start --localhost --dev-client
