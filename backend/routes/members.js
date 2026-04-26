const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Member = require('../models/Member');

// Configure multer for image upload
const uploadsDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function(req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

// POST /api/members
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const {
      name,
      role,
      email,
      contactNumber,
      rollNumber,
      department,
      year,
      additionalDetails
    } = req.body;
    let image = '';
    if (req.file) {
      image = req.file.filename;
    }

    const newMember = new Member({
      name,
      role,
      email,
      contactNumber,
      rollNumber,
      department,
      year,
      additionalDetails,
      image
    });

    const savedMember = await newMember.save();
    res.status(201).json(savedMember);
  } catch (error) {
    res.status(500).json({ message: 'Error adding member', error: error.message });
  }
});

// GET /api/members
router.get('/', async (req, res) => {
  try {
    const members = await Member.find().sort({ createdAt: -1 });
    res.json(members);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching members', error: error.message });
  }
});

// GET /api/members/:id
router.get('/:id', async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);
    if (!member) return res.status(404).json({ message: 'Member not found' });
    res.json(member);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching member', error: error.message });
  }
});

module.exports = router;
