// scripts/debug_firestore.js
// Uso: node scripts/debug_firestore.js ./serviceAccountKey.json

import path from 'path';
import fs from 'fs';
import admin from 'firebase-admin';
import { fileURLToPath } from 'url';

async function run() {
    try {
        const saPath = process.argv[2];
        if (!saPath) {
            console.error('Uso: node scripts/debug_firestore.js ./serviceAccountKey.json');
            process.exit(1);
        }

        const full = path.resolve(saPath);

        if (!fs.existsSync(full)) {
            console.error('No se encuentra', full);
            process.exit(1);
        }

        // Cargar JSON dinámicamente (import no puede usar rutas dinámicas sin esto)
        const creds = JSON.parse(fs.readFileSync(full, 'utf8'));

        console.log('Project ID en el JSON:', creds.project_id);

        if (!admin.apps.length) {
            admin.initializeApp({
                credential: admin.credential.cert(creds)
            });
        } else {
            console.log('Firebase admin ya inicializado');
        }

        const db = admin.firestore();
        console.log('Intentando listar colecciones raíz...');

        const cols = await db.listCollections();
        console.log('Collections encontradas (count):', cols.length);
        cols.forEach(c => console.log(' -', c.id));

        // Test de escritura
        const tdoc = db.collection('diagnostic').doc('ping_test');
        await tdoc.set({
            pingAt: new Date().toISOString(),
            note: 'test from debug script'
        });

        console.log('Wrote diagnostic/ping_test OK. Now deleting...');
        await tdoc.delete();
        console.log('Deleted diagnostic/ping_test OK. Conexión a Firestore OK.');

        process.exit(0);
    } catch (err) {
        console.error('ERROR DETECTADO:');
        console.error(err);
        process.exit(2);
    }
}

run();

