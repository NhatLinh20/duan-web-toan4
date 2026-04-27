const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  updateUser,
  updateUserRole,
  deleteUser
} = require('../controllers/user.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');

// All user routes require admin access
router.use(protect);
router.use(authorize('admin'));

router.route('/')
  .get(getUsers);

router.route('/:id')
  .get(getUserById)
  .put(updateUser)
  .delete(deleteUser);

router.patch('/:id/role', updateUserRole);

module.exports = router;
