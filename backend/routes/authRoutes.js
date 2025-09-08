const { Router } = require('express');
const authController = require('../controllers/authController');
const { verifyJWT } = require('../middlewares/authMiddleware'); // should set req.userId if valid

const router = Router();

// Register & login are public
router.post('/register', authController.register);
router.post('/login', authController.login);

// Get current user (protected)
router.get('/me', verifyJWT, authController.me);

module.exports = router;
