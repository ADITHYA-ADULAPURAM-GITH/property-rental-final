const express = require('express');
const auth = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');
const controller = require('../controllers/leaseController');

const router = express.Router();

router.post('/', auth, requireRole('landlord'), controller.createLease);
router.get('/my-lease', auth, requireRole('tenant'), controller.getMyLease);
router.get('/landlord/all', auth, requireRole('landlord'), controller.getLandlordLeases);
router.get('/:id', auth, controller.getLeaseById);
router.patch('/:id/terminate', auth, requireRole('landlord'), controller.terminateLease);
router.patch('/:id/sign', auth, controller.signLease);

module.exports = router;
