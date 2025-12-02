// routes/jobRoutes.js
const express = require('express');
const Job = require('../models/Job');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const sendEmail = require('../utils/sendEmail');

const router = express.Router();

// @route POST /api/jobs
// @desc Create a job (admin only)
// @access Private (admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { title, description, salary, skills, location } = req.body;
    if (!title || !description) return res.status(400).json({ message: 'Title and description required' });

    const job = new Job({
      title,
      description,
      salary,
      skills: Array.isArray(skills) ? skills : (skills ? skills.split(',').map(s => s.trim()) : []),
      location,
      postedBy: req.user._id
    });

    await job.save();
    res.status(201).json(job);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route GET /api/jobs
// @desc Get all jobs
// @access Public
router.get('/', async (req, res) => {
  try {
    const jobs = await Job.find().populate('postedBy', 'name email');
    res.json(jobs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route GET /api/jobs/:id
// @desc Get job by id
// @access Public
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('postedBy', 'name email');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

/*
|--------------------------------------------------------------------------
| APPLY FOR A JOB (Send Email to Candidate)
|--------------------------------------------------------------------------
*/
router.post('/:id/apply', protect, async (req, res) => {
  try {
    const jobId = req.params.id;
    const user = req.user; // Logged-in user applying

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    // Send confirmation email
    const message = `
      <h2>Hello ${user.name},</h2>
      <p>Thank you for applying to the position: <b>${job.title}</b>.</p>
      <p>We have received your application and will get back to you soon.</p>
      <br/>
      <p>Regards,<br/>JobPortal Team</p>
    `;

    await sendEmail(user.email, "Application Received", message);

    res.json({ message: "Application successful. Confirmation email sent." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route DELETE /api/jobs/:id
// @desc Delete job (admin only)
// @access Private (admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    await job.remove();
    res.json({ message: 'Job removed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
