// models/Job.js
const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  salary: { type: String }, // Can be range or number as string
  skills: [{ type: String }],
  location: { type: String },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true } // admin user
}, { timestamps: true });

const Job = mongoose.model('Job', jobSchema);
module.exports = Job;
