import fs from 'fs';
let counter = 0;
let processed = 0, succeed = 0, failed = 0;


for await (const line of rl) {
    processed++;
    const imei = parseImeiFromLine(line);
    if (!imei) {
        failed++;
        if (processed % LOG_EVERY === 0) console.log(`[batch] procesadas ${processed} (OK ${succeed}) (inv ${failed})`);
        continue;
    }
    const docRef = db.collection('lists').doc(LIST_CODE).collection('items').doc(imei);


    batch.set(docRef, { value: imei, origin: 'bulk-import', addedAt: admin.firestore.FieldValue.serverTimestamp() });
    counter++;


    if (counter >= BATCH_SIZE) {
        // commit and reset
        try {
            await batch.commit();
            succeed += counter;
        } catch (err) {
            console.error('Batch commit error:', err);
            appendError(`BATCH_FAILED`, err.message || String(err));
            failed += counter;
        }
        batch = db.batch();
        counter = 0;
    }


    if (processed % LOG_EVERY === 0) console.log(`[batch] procesadas ${processed} (OK ${succeed}) (inv ${failed})`);
}


// commit remaining
if (counter > 0) {
    try {
        await batch.commit();
        succeed += counter;
    } catch (err) {
        console.error('Batch final commit error:', err);
        appendError(`BATCH_FINAL_FAILED`, err.message || String(err));
        failed += counter;
    }
}


console.log(`Terminado. Procesadas=${processed}, OK=${succeed}, Fallidas=${failed}`);
}


(async () => {
    try {
        // decide path: bulkWriter si disponible, sino batch
        if (typeof db.bulkWriter === 'function') {
            await runWithBulkWriter(filePath);
        } else {
            console.log('bulkWriter no detectado en esta versión de firebase-admin. Usando batch mode.');
            await runWithBatches(filePath);
        }
        console.log('Proceso finalizado.');
        process.exit(0);
    } catch (err) {
        console.error('Error crítico en import:', err);
        process.exit(1);
    }
})();
