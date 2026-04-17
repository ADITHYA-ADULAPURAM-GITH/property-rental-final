const express = require('express');
const auth = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');
const controller = require('../controllers/rentalRequestController');

const router = express.Router();

router.post('/', auth, requireRole('tenant'), controller.createRequest);
router.get('/landlord', auth, requireRole('landlord'), controller.getLandlordRequests);
router.get('/tenant', auth, requireRole('tenant'), controller.getTenantRequests);
router.patch('/:id', auth, requireRole('landlord'), controller.updateRequestStatus);

module.exports = router;
