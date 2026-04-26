const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: { type: String, required: true },
  email: { type: String, required: true },
  contactNumber: { type: String },
  rollNumber: { type: String },
  department: { type: String },
  year: { type: String },
  additionalDetails: { type: String },
  image: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Member', memberSchema);
