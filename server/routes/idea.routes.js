const express = require('express');
const { requireAuth } = require('../middlewares/auth.middleware');

const {
  createIdeaHandler,
  getIdeaByIdHandler,
  listIdeasHandler,
} = require('../controllers/idea.controller');

const router = express.Router();

router.use(requireAuth);
router.get('/ideas', listIdeasHandler);
router.get('/ideas/:id', getIdeaByIdHandler);
router.post('/ideas', createIdeaHandler);

module.exports = router;
