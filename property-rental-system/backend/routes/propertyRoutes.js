const express = require('express');
const auth = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');
const controller = require('../controllers/propertyController');

const router = express.Router();

router.get('/', controller.getAvailableProperties);
router.get('/mine', auth, requireRole('landlord'), controller.getMyProperties);
router.get('/:id', auth, controller.getPropertyById);
router.post('/', auth, requireRole('landlord'), controller.createProperty);
router.patch('/:id', auth, requireRole('landlord'), controller.updateProperty);
router.delete('/:id', auth, requireRole('landlord'), controller.deleteProperty);
router.patch('/:id/assign-tenant', auth, requireRole('landlord'), controller.assignTenant);

module.exports = router;
