const mongoose = require("mongoose");


const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true }, // Ensure unique is true
  password: { type: String, required: true },
  role: { type: String},
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);