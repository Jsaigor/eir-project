import express from 'express';
import { checkValue } from '../services/listService.js';

const router = express.Router();

// ============================
// GET /api/check
// ============================
router.get('/', async (req, res, next) => {
    try {
        // Configuración de encabezados para prevenir cache
        res.set({
            'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
            'Surrogate-Control': 'no-store'
        });

        const { type, value } = req.query;

        if (!type || !value) {
            return res.status(400).json({ error: 'Falta type (imei|imsi) y value' });
        }

        const v = String(value).trim();
        if (type !== 'imei' && type !== 'imsi') {
            return res.status(400).json({ error: 'type debe ser imei o imsi' });
        }

        const db = req.app.get('db');
        const result = await checkValue(db, v);

        res.json({
            status: result.status,
            value: v,
            type,
            listsMatched: result.matched.map(m => ({
                code: m.code,
                type: m.type,
                meta: m.doc
            }))
        });
    } catch (err) {
        next(err);
    }
});

export default router;
