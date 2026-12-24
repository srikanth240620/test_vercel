const express = require('express');
const emailController = require('../controllers/emailController');

const router = express.Router();

router.get('/', emailController.renderHomePage);
router.post('/send-email', emailController.sendEmail);

module.exports = router;
