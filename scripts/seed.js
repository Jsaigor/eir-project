// scripts/seed.js
// Uso: node scripts/seed.js [path/to/serviceAccount.json]
// O exportá FIREBASE_SERVICE_ACCOUNT_PATH en el entorno antes de ejecutar.
// Requiere firebase-admin instalado (ya viene en el package.json).

const path = require('path');
const fs = require('fs');

async function main() {
  try {
    // 1) Determinar credenciales
    let saPath = process.argv[2] || process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
    if (!saPath) {
      console.error('ERROR: Indica la ruta al Service Account JSON como argumento o define FIREBASE_SERVICE_ACCOUNT_PATH.');
      console.error('Ej: node scripts/seed.js ./serviceAccountKey.json');
      process.exit(1);
    }
    saPath = path.resolve(saPath);
    if (!fs.existsSync(saPath)) {
      console.error(`ERROR: No se encuentra el archivo: ${saPath}`);
      process.exit(1);
    }

    // 2) Inicializar Firebase Admin
    const admin = require('firebase-admin');
    const creds = require(saPath);
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert(creds)
      });
    }
    const db = admin.firestore();

    // 3) Datos de prueba (IMEIs de ejemplo)
    // Algunos los ponemos en listas negras y blancas
    const seeds = [
      { list: 'LNN', value: '356938035643809', reason: 'robo_demo' },
      { list: 'LNP', value: '490154203237518', reason: 'bloqueado_operador' },
      { list: 'LNI', value: '352099001761481', reason: 'remota_internacional' },
      { list: 'LBP', value: '860123456789012', reason: 'cliente_vip' },
      { list: 'LBTAC', value: '358240051111110', reason: 'tac_whitelist' },

      // algunos extras para probar prioridades y multiples matches
      { list: 'LNN', value: '358240051234567', reason: 'robo_demo2' },
      { list: 'LBP', value: '352099001761481', reason: 'tambien_en_blanca' }, // intentionally same as LNI to test priority
      { list: 'LNP', value: '860123456789012', reason: 'contrapru' }, // same as LBP to test priority
      { list: 'LBTAC', value: '356938035643809', reason: 'tac_for_imei' }, // same as first to create multiple matches
    ];

    console.log(`Conectando a Firestore...`);
    const results = [];

    for (const item of seeds) {
      const code = item.list.toUpperCase();
      const value = String(item.value).trim();
      const meta = {
        reason: item.reason || null,
        origin: 'seed-script',
        addedAt: new Date()
      };

      const ref = db.collection('lists').doc(code).collection('items').doc(value);
      await ref.set({ value, ...meta }, { merge: true });
      console.log(`-> Insertado ${value} en ${code}`);
      results.push({ code, value, ok: true });
    }

    console.log('\nResumen:');
    const byList = results.reduce((acc, r) => {
      acc[r.code] = (acc[r.code] || 0) + 1;
      return acc;
    }, {});
    for (const k of Object.keys(byList)) {
      console.log(`  ${k}: ${byList[k]} items`);
    }
    console.log('\nSeed completado correctamente.');
    process.exit(0);
  } catch (err) {
    console.error('Error en seed:', err);
    process.exit(2);
  }
}

main();
