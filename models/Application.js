// models/Application.js
const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resumeUrl: { type: String }, // path to uploaded resume
  coverLetter: { type: String },
  status: { type: String, enum: ['pending', 'selected', 'rejected'], default: 'pending' },
}, { timestamps: true });

const Application = mongoose.model('Application', applicationSchema);
module.exports = Application;
