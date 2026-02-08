const express = require('express');
const userController = require('../controllers/userController');
const { optionalAuth, requireAuth, requireAdminUsuarios } = require('../middleware/auth');

const router = express.Router();

router.use(optionalAuth);
router.use(requireAuth);
router.use(requireAdminUsuarios);

router.get('/', userController.list);
router.post('/', userController.create);
router.put('/:id', userController.update);
router.delete('/:id', userController.remove);

module.exports = router;
