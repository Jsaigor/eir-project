/**
 * services/listService.js
 * Lógica de acceso a Firestore y decisión (black/white/unknown).
 */

export const LIST_CODES = {
    LNN: { name: 'Lista Negra Nacional', type: 'black' },
    LNP: { name: 'Lista Negra Personal', type: 'black' },
    LNI: { name: 'Lista Negra Internacional', type: 'black' },
    LBP: { name: 'Lista Blanca Personal', type: 'white' },
    LBTAC: { name: 'Lista Blanca TAC', type: 'white' }
};

function getListCodes() {
    return Object.keys(LIST_CODES);
}

// ======================================================
// CONSULTA IMEI / IMSI
// ======================================================
export async function checkValue(db, value) {
    const lists = getListCodes();
    const matches = [];

    for (const code of lists) {
        const docRef = db
            .collection('lists')
            .doc(code)
            .collection('items')
            .doc(value);

        const doc = await docRef.get();

        if (doc.exists) {
            matches.push({
                code,
                type: LIST_CODES[code].type,
                doc: doc.data()
            });
        }
    }

    const hasBlack = matches.some(m => m.type === 'black');
    if (hasBlack) return { status: 'black', matched: matches };

    const hasWhite = matches.some(m => m.type === 'white');
    if (hasWhite) return { status: 'white', matched: matches };

    return { status: 'unknown', matched: [] };
}

// ======================================================
// ALTA EN LISTA (función original)
// ======================================================
export async function addToList(db, listCode, value, meta = {}) {
    listCode = listCode.toUpperCase();

    if (!LIST_CODES[listCode]) {
        throw new Error('Código de lista inválido');
    }

    const ref = db
        .collection('lists')
        .doc(listCode)
        .collection('items')
        .doc(value);

    await ref.set(
        {
            value,
            addedAt: new Date(),
            ...meta
        },
        { merge: true }
    );

    return { ok: true, listCode, value };
}

// ======================================================
// ALIAS para compatibilidad con adminRouter
// ======================================================
export async function addValue(db, value, listCode, reason = '') {
    return addToList(db, listCode, value, { reason });
}

// ======================================================
// BORRADO
// ======================================================
export async function removeFromList(db, listCode, value) {
    listCode = listCode.toUpperCase();

    if (!LIST_CODES[listCode]) {
        throw new Error('Código de lista inválido');
    }

    const ref = db
        .collection('lists')
        .doc(listCode)
        .collection('items')
        .doc(value);

    await ref.delete();
    return { ok: true };
}

// ======================================================
// LISTADO
// ======================================================
export async function listItems(db, listCode, limit = 50) {
    listCode = listCode.toUpperCase();

    if (!LIST_CODES[listCode]) {
        throw new Error('Código de lista inválido');
    }

    const snap = await db
        .collection('lists')
        .doc(listCode)
        .collection('items')
        .limit(limit)
        .get();

    const items = [];
    snap.forEach(d => items.push({ id: d.id, ...d.data() }));
    return items;
}