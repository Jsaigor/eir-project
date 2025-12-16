// middleware/auth.js
import admin from "firebase-admin";

// Verifica que el cliente envíe un token válido
export async function requireAuth(req, res, next) {
    try {
        const header = req.headers.authorization || "";
        if (!header.startsWith("Bearer ")) {
            return res.status(401).json({ error: "Falta token Authorization" });
        }

        const idToken = header.split(" ")[1];
        const decoded = await admin.auth().verifyIdToken(idToken);

        req.user = decoded; // email, uid, claims, admin, etc.
        next();
    } catch (err) {
        console.error("Auth error:", err);
        res.status(401).json({ error: "Token inválido o expirado" });
    }
}

// Verifica que tenga el rol admin
export function requireAdmin(req, res, next) {
    if (!req.user) {
        return res.status(401).json({ error: "No autenticado" });
    }
    if (req.user.admin === true) {
        return next();
    }
    return res.status(403).json({ error: "Se requiere rol administrador" });
}
