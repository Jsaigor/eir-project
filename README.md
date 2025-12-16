# EIR-like API (Demo)
Proyecto demo: API en Node.js + Express y Firestore para gestionar listas (black/white) y simular CheckIMEI.

## Requisitos
- Node.js 18+ (LTS recomendado)
- Una cuenta Firebase con Firestore y un Service Account JSON

## Instalación rápida (Windows)
1. Abrí Windows Terminal / PowerShell.
2. Entrá a la carpeta 'eir-project'.
3. 
pm install
4. Configurá variables en un archivo .env (copia .env.example).
5. 
pm start

## Endpoints
- GET /api/check?type=imei|imsi&value=<valor>
- GET /api/lists/
- GET /api/lists/:code
- POST /api/lists/:code  body: { value, reason?, origin? }
- DELETE /api/lists/:code body: { value }

## Firestore
Colección lists -> doc por código (LNN, LNP, LNI, LBP, LBTAC) -> subcolección items -> doc.id = valor (IMEI/IMSI)

