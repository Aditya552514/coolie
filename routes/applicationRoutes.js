// routes/applicationRoutes.js
const express = require('express');
const path = require('path');
const Application = require('../models/Application');
const Job = require('../models/Job');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// @route POST /api/applications/apply
// @desc Apply to a job with resume upload
// @access Private (user)
router.post('/apply', protect, upload.single('resume'), async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    // check if already applied
    const exists = await Application.findOne({ job: jobId, user: req.user._id });
    if (exists) return res.status(400).json({ message: 'Already applied to this job' });

    const resumeUrl = req.file ? `/uploads/resumes/${req.file.filename}` : null;

    const application = new Application({
      job: jobId,
      user: req.user._id,
      resumeUrl,
      coverLetter
    });

    await application.save();
    res.status(201).json(application);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route GET /api/applications/job/:jobId
// @desc Get applicants for a job (admin only)
router.get('/job/:jobId', protect, adminOnly, async (req, res) => {
  try {
    const applications = await Application.find({ job: req.params.jobId })
      .populate('user', 'name email')
      .populate('job', 'title');
    res.json(applications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route GET /api/applications/me
// @desc Get current user's applications
// @access Private (user)
router.get('/me', protect, async (req, res) => {
  try {
    const applications = await Application.find({ user: req.user._id })
      .populate('job', 'title');
    res.json(applications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route PATCH /api/applications/:id/status
// @desc Update application status (admin only)
// @access Private (admin)
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ message: 'Application not found' });
    const { status } = req.body;
    if (!['pending', 'selected', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    application.status = status;
    await application.save();
    res.json(application);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
