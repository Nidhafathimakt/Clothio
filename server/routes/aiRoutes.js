const express = require('express');
const aiController = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const requireSubscription = require('../middleware/requireSubscription');

const router = express.Router();

router.post('/chat', aiController.chat);
router.post('/styling', protect, requireSubscription, aiController.getStyling);

module.exports = router;
