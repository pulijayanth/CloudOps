const express = require('express');
const userController = require('../controllers/userController');
const { protect, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect, requireRole('admin'));
router.get('/assignable', userController.listAssignableDevelopers);

module.exports = router;
