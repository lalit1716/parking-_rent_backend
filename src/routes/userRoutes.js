const express = require("express");
const { createUser, login, updateUserRole, getAllUsers } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");


const router = express.Router();

router.post("/create", createUser);
router.post("/login", login);

// Use the middleware here to protect this specific route
router.patch("/update/user/role", protect, updateUserRole);
router.get("/all-users", protect, getAllUsers);
// router.get("/all-users", getAllUsers);

module.exports = router;