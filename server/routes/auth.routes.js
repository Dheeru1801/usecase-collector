const express = require('express');

const {
  loginHandler,
  logoutHandler,
  meHandler,
  setPasswordHandler,
} = require('../controllers/auth.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

router.post('/login', loginHandler);
router.post('/set-password', setPasswordHandler);
router.get('/me', requireAuth, meHandler);
router.post('/logout', requireAuth, logoutHandler);

module.exports = router;
