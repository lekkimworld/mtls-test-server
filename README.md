# mTLS test server
Local server in typescript to test connections with mutual TLS (mTLS).

## Generate keys and certificates

### Certificate authority
```
# Generate CA Private Key
openssl genrsa -out ca.key 2048

# Generate CA Root Certificate (The "PUBLIC_KEY" for your server)
openssl req -x509 -new -nodes -key ca.key -sha256 -days 365 -out ca.crt \
  -subj "/CN=My-Test-CA"
```

### Server key and certificate
```
openssl genrsa -out server.key 2048
openssl req -new -key server.key -out server.csr -subj "/CN=localhost"
openssl x509 -req -in server.csr -CA ca.crt -CAkey ca.key -CAcreateserial -out server.crt -days 365 -sha256
```

### Client key and certificate
```
openssl genrsa -out client.key 2048
openssl req -new -key client.key -out client.csr -subj "/CN=test-client"
openssl x509 -req -in client.csr -CA ca.crt -CAkey ca.key -CAcreateserial -out client.crt -days 365 -sha256
```

### Add to environment `.env` file
```
# Add the CA Certificate as PUBLIC_KEY
echo "PUBLIC_KEY=\"$(awk '{printf "%s\\n", $0}' ca.crt)\"" > .env

# Append the Server Certificate
echo "SERVER_CERT=\"$(awk '{printf "%s\\n", $0}' server.crt)\"" >> .env

# Append the Server Private Key
echo "SERVER_KEY=\"$(awk '{printf "%s\\n", $0}' server.key)\"" >> .env

# Set the Port
echo "PORT=4433" >> .env
```

### Run server
```
npm start
```

### Make request to local server
```
curl -v https://localhost:4433 \
  --cacert server.crt \
  --cert client.crt \
  --key client.key
  ```