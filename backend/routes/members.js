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

const removeImageFile = (filename = '') => {
  if (!filename) {
    return;
  }

  const imagePath = path.join(uploadsDir, filename);

  if (fs.existsSync(imagePath)) {
    fs.unlinkSync(imagePath);
  }
};

const getMemberPayload = (source = {}) => ({
  name: source.name,
  role: source.role,
  email: source.email,
  contactNumber: source.contactNumber,
  rollNumber: source.rollNumber,
  department: source.department,
  year: source.year,
  additionalDetails: source.additionalDetails
});

// POST /api/members
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const newMember = new Member({
      ...getMemberPayload(req.body),
      image: req.file ? req.file.filename : ''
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

// PUT /api/members/:id
router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);

    if (!member) {
      if (req.file) {
        removeImageFile(req.file.filename);
      }

      return res.status(404).json({ message: 'Member not found' });
    }

    const updatedPayload = {
      ...getMemberPayload(req.body),
      image: member.image
    };

    if (req.file) {
      removeImageFile(member.image);
      updatedPayload.image = req.file.filename;
    }

    const updatedMember = await Member.findByIdAndUpdate(
      req.params.id,
      updatedPayload,
      { new: true, runValidators: true }
    );

    res.json(updatedMember);
  } catch (error) {
    res.status(500).json({ message: 'Error updating member', error: error.message });
  }
});

// DELETE /api/members/:id
router.delete('/:id', async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);

    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }

    removeImageFile(member.image);
    await Member.findByIdAndDelete(req.params.id);

    res.json({ message: 'Member deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting member', error: error.message });
  }
});

module.exports = router;
