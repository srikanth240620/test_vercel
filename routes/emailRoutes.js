const express = require('express');
const router = express.Router();
const emailController = require('../controllers/emailController');

router.get('/', emailController.getHome);
router.post('/send', emailController.sendNewEmail);
router.post('/emails/:id/resend', emailController.resendEmail);
router.post('/emails/:id/delete', emailController.deleteEmail);

module.exports = router;
