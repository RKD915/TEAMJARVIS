const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const membersRouter = require('./routes/members');

const app = express();
const PORT = 5000;

app.set('json spaces', 2);

// Middleware
app.use(cors());
app.use(express.json());
// Serve the uploads directory as static
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/members', membersRouter);

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/teamjarvis')
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Error connecting to MongoDB:', error);
  });
