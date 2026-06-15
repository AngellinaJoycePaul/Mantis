const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'company'], default: 'user' },
  companyName: { type: String }, // only if role is 'company'
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);