const express = require('express');
const auth = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');
const controller = require('../controllers/maintenanceController');

const router = express.Router();

router.post('/', auth, requireRole('tenant'), controller.createRequest);
router.get('/my-requests', auth, requireRole('tenant'), controller.getMyRequests);
router.get('/landlord/all', auth, requireRole('landlord'), controller.getLandlordRequests);
router.get('/:id', auth, controller.getRequestById);
router.patch('/:id/status', auth, requireRole('landlord'), controller.updateStatus);
router.patch('/:id', auth, requireRole('tenant'), controller.updateRequest);
router.delete('/:id', auth, requireRole('tenant'), controller.deleteRequest);

module.exports = router;
