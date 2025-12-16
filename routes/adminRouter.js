// routes/adminRouter.js
import express from 'express';
import { checkValue, addToList } from '../services/listService.js';

const router = express.Router();

/**
 * ============================
 * GET /api/check
 * ============================
 */
router.get('/check', async (req, res, next) => {
    try {
        res.set({
            'Cache-Control': 'no-store',
            'Pragma': 'no-cache',
            'Expires': '0'
        });

        const { type, value } = req.query;

        if (!type || !value) {
            return res.status(400).json({ error: 'Falta type (imei|imsi) y value' });
        }

        if (!['imei', 'imsi'].includes(type)) {
            return res.status(400).json({ error: 'type debe ser imei o imsi' });
        }

        const db = req.app.get('db');
        const result = await checkValue(db, value.trim());

        res.json({
            status: result.status,
            value: value.trim(),
            type,
            listsMatched: result.matched
        });
    } catch (err) {
        next(err);
    }
});

/**
 * ============================
 * POST /api/add
 * ============================
 */
router.post('/', async (req, res, next) => {
    try {
        const { imei, listCode, reason } = req.body;

        if (!imei || !listCode) {
            return res.status(400).json({
                error: 'Faltan datos: imei y listCode'
            });
        }

        const db = req.app.get('db');

        await addToList(
            db,
            listCode,
            imei.trim(),
            { reason }
        );

        res.json({ ok: true });
    } catch (err) {
        next(err);
    }
});


export default router;
