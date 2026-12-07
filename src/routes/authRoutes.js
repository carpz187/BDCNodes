const express = require('express');
const { login, session, logout } = require('../middleware/requireLogin');

const router = express.Router();
router.post('/login', login);
router.get('/session', session);
router.post('/logout', logout);

module.exports = router;
