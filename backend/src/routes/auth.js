const express = require('express');
const authController = require('../controllers/authController');
const { optionalAuth, requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/login', authController.login);
router.get('/me', optionalAuth, requireAuth, authController.me);

module.exports = router;
