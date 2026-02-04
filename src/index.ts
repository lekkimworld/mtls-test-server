import express, { type Request, type Response } from 'express';
import https from 'https';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4433;

// 1. Load certificates from environment
const caCert = process.env.PUBLIC_KEY;
const serverCert = process.env.SERVER_CERT;
const serverKey = process.env.SERVER_KEY;

if (!caCert || !serverCert || !serverKey) {
  console.error("Missing required certificates in .env");
  process.exit(1);
}

// 2. Configure HTTPS options for mTLS
const httpsOptions: https.ServerOptions = {
  key: serverKey,
  cert: serverCert,
  ca: caCert,              // The CA that signs allowed client certs
  requestCert: true,       // Request a certificate from the client
  rejectUnauthorized: true // Reject the request if the cert is invalid
};

app.get('/', (req: Request, res: Response) => {
  // Extract client certificate info if needed
  const cert = (req.socket as any).getPeerCertificate();
  
  res.send({
    message: "mTLS Handshake Successful!",
    client_subject: cert.subject.CN,
    issuer: cert.issuer.CN
  });
});

// 3. Create the HTTPS server
https.createServer(httpsOptions, app).listen(PORT, () => {
  console.log(`mTLS Server running on https://localhost:${PORT}`);
});
