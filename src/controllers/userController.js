const UserModel = require("../models/userModel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const createUser = async (req, res) => {
  const { firstName, lastName, email, password, role } = req.body;

  if (!firstName || !lastName || !email || !password ) {
    return res.status(400).json({ message: "Please provide all fields." });
  }

  console.log(req.body);

  try {
    // 1. Check if user already exists (Prevents generic 500 errors from MongoDB)
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered." });
    }

    // 2. Hash password using the Promise-based version
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Create user
    const newUser = await UserModel.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role:''
    });

    // 4. Generate Token
    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "90d",
    });

    return res.status(201).json({
      token,
      data: {
        role: [{ authority: newUser?.role }],
        user: {
          id: newUser?._id,
          firstName: newUser?.firstName,
          lastName: newUser?.lastName,
          email: newUser?.email,
          // Converts the UTC Date to IST String
          createdOn: newUser.createdAt.toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          }),
        },
      },
      message: "User created successfully.",
    });
  } catch (err) {
    console.error("Signup Error:", err); // Log the actual error to your terminal!
    return res
      .status(500)
      .json({ message: err.message || "Internal server error." });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });
    return res.status(200).json({
      token,
      data: {
        role: [{ authority: user?.role }],
        user: {
          id: user._id,
          firstName: user?.firstName,
          lastName: user?.lastName,
          email: user?.email,
          createdOn: user.createdAt,
        },
      },
      message: "Login successful",
    });
  } catch (error) {
    // Fixed: change err.message to error.message
    return res.status(500).json({ msg: "Server error", error: error.message });
  }
};

const getUserById = async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ message: "id is required" });
  }

  try {
    const user = await UserModel.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ msg: "Server error", error: error.message });
  }
};

const updateUserRole = async (req, res) => {
  const { id, role } = req.body;

  // 1. Validate Input
  if (!id || !role) {
    return res.status(400).json({ message: "Please provide both id and role." });
  }

  try {
    // 2. Use findByIdAndUpdate for better performance
    // { new: true } returns the document AFTER the update
    const user = await UserModel.findByIdAndUpdate(
      id,
      { role },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 3. Safe Date Formatting
    // We check if user.createdAt exists before trying to format it
    const formattedDate = user.createdAt
      ? user.createdAt.toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      : null;

    // 4. Clean Response
    return res.status(200).json({
      message: "User role updated successfully",
      data: {
        role: [{ authority: user.role }],
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          createdOn: formattedDate,
        },
      },
    });
  } catch (error) {
    console.error("Update Role Error:", error);
    return res.status(500).json({ 
      message: "Internal server error", 
      error: error.message 
    });
  }
};

const getAllUsers = async (req, res) => {
  // console.log(req.header);
  try {
    const users = await UserModel.find();
    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ msg: "Server error", error: error.message });
  }
};

module.exports = {
  createUser,
  login,
  updateUserRole,
  getAllUsers,
};
