const express = require('express');
const incidentController = require('../controllers/incidentController');
const { protect, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);
router.get('/', incidentController.list);
router.post('/', incidentController.create);
router.get('/:id', incidentController.get);
router.patch('/:id', incidentController.update);
router.delete('/:id', requireRole('admin'), incidentController.remove);

module.exports = router;
