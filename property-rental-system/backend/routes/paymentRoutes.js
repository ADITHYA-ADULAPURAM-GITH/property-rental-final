const express = require('express');
const auth = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');
const controller = require('../controllers/paymentController');

const router = express.Router();

router.post('/', auth, requireRole('tenant'), controller.submitPayment);
router.get('/my-payments', auth, requireRole('tenant'), controller.getMyPayments);
router.get('/landlord/all', auth, requireRole('landlord'), controller.getLandlordPayments);
router.get('/landlord/pending', auth, requireRole('landlord'), controller.getLandlordPendingPayments);
router.post('/generate-due', auth, requireRole('landlord'), controller.generateDuePayments);
router.patch('/:id/verify', auth, requireRole('landlord'), controller.verifyPayment);
router.get('/:id', auth, controller.getPaymentById);

module.exports = router;
