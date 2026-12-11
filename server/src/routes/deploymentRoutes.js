const express = require('express');
const deploymentController = require('../controllers/deploymentController');
const { protect, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);
router.get('/', deploymentController.list);
router.post('/', deploymentController.create);
router.get('/:id', deploymentController.get);
router.patch('/:id', deploymentController.update);
router.delete('/:id', requireRole('admin'), deploymentController.remove);

module.exports = router;
