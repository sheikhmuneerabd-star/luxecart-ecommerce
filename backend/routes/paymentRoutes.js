import express from 'express';
import { initiateJazzCash, jazzCashCallback, jazzCashMobileAccount } from '../controllers/jazzCashController.js';
import { initiateEasypaisa, easypaisaCallback, easypaisaOTC } from '../controllers/easypaisaController.js';
import { placeCODOrder, confirmCODPayment, getCODSummary } from '../controllers/codController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// ─── JazzCash Routes ──────────────────────────────────────────────────────────
router.post('/jazzcash/initiate',      protect, initiateJazzCash);
router.post('/jazzcash/callback',               jazzCashCallback);       // No auth — gateway callback
router.post('/jazzcash/mobile',        protect, jazzCashMobileAccount);

// ─── Easypaisa Routes ─────────────────────────────────────────────────────────
router.post('/easypaisa/initiate',     protect, initiateEasypaisa);
router.post('/easypaisa/callback',              easypaisaCallback);      // No auth — gateway callback
router.post('/easypaisa/otc',          protect, easypaisaOTC);

// ─── Cash on Delivery Routes ──────────────────────────────────────────────────
router.post('/cod/place',              protect, placeCODOrder);
router.put('/cod/confirm/:orderId',    protect, admin, confirmCODPayment);
router.get('/cod/summary',             protect, admin, getCODSummary);

export default router;
