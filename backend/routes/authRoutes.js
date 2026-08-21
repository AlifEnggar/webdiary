const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.get('/check', authController.checkSession);
router.get('/profile', authController.getProfile);
router.post('/change-password', authController.changePassword);
router.post('/upload-avatar', authController.upload.single('avatar'), authController.updateProfilePicture);

module.exports = router;
