const express = require("express");
const router = express.Router();

// Import controller functions
const {
  getUsers,
  createUser,
  getUserById,
  updateUser,
  deleteUser,
  loginUser // ✅ Add loginUser here
} = require("../controllers/userController");

// Public routes
router.route("/")
  .get(getUsers)
  .post(createUser);

// POST /api/users/login
router.post("/login", loginUser); // ✅ Now it works!

// Optional protected routes (uncomment when needed)
// router.route("/:id")
//   .get(getUserById)
//   .put(updateUser)
//   .delete(deleteUser);

module.exports = router;