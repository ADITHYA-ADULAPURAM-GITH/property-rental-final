const express = require('express');
const auth = require('../middleware/authMiddleware');
const controller = require('../controllers/tenantController');

const router = express.Router();

router.get('/my-landlord', auth, controller.getMyLandlord);

module.exports = router;
