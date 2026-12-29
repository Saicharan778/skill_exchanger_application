import { initializeApp, cert } from "firebase-admin/app";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

const serviceAccount = require(
    "E:/GANESH/firebase-credentials/skill-exchanger-firebase-admin.json"
);

initializeApp({
    credential: cert(serviceAccount)
});