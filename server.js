import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import bodyParser from 'body-parser';
import admin from 'firebase-admin';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import checkRouter from './routes/checkRouter.js';
import adminRouter from './routes/adminRouter.js';

/* =========================
   __dirname para ESM
========================= */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* =========================
   Express
========================= */
const app = express();
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

/* =========================
   Firebase Admin SIN AUTH
========================= */
const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');

if (!fs.existsSync(serviceAccountPath)) {
    console.error('❌ No se encuentra serviceAccountKey.json en la raíz');
    process.exit(1);
}

const serviceAccount = JSON.parse(
    fs.readFileSync(serviceAccountPath, 'utf8')
);

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
app.set('db', db);

console.log('✅ Firebase Admin inicializado');

/* =========================
   Rutas API (SIN AUTH)
========================= */
app.use('/api/check', checkRouter);
app.use('/api/add', adminRouter);
app.use('/api/lists', adminRouter);


/* =========================
   Frontend
========================= */
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/* =========================
   Error handler
========================= */
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: err.message });
});

/* =========================
   Start server
========================= */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
    console.log(`🚀 EIR API corriendo en http://localhost:${PORT}`)
);
