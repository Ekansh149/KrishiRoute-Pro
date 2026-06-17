const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Sync user from Clerk to MongoDB
router.post('/sync', async (req, res) => {
  try {
    const { clerkId, name, email } = req.body;

    if (!clerkId || !name || !email) {
      return res.status(400).json({ error: 'Missing required sync fields' });
    }

    let user = await User.findOne({ clerkId });

    if (!user) {
      try {
        user = new User({
          clerkId,
          name,
          email,
          role: 'None'
        });
        await user.save();
        console.log(`Synced new user: ${name} (${email})`);
      } catch (saveError) {
        if (saveError.code === 11000) {
          user = await User.findOne({ clerkId });
        } else {
          throw saveError;
        }
      }
    }

    res.json({ success: true, user });
  } catch (error) {
    console.error('Error syncing user:', error);
    res.status(500).json({ error: 'Internal server error during user sync' });
  }
});

// Update/Save user role (Farmer vs Transporter)
router.post('/role', async (req, res) => {
  try {
    const { clerkId, role } = req.body;

    if (!clerkId || !role) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (!['Farmer', 'Transporter'].includes(role)) {
      return res.status(400).json({ error: 'Invalid user role' });
    }

    const user = await User.findOneAndUpdate(
      { clerkId },
      { role },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found in database' });
    }

    console.log(`Updated user ${user.name} role to: ${role}`);
    res.json({ success: true, user });
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({ error: 'Internal server error during role assignment' });
  }
});

// Get user profile role info
router.get('/profile/:clerkId', async (req, res) => {
  try {
    const { clerkId } = req.params;
    const user = await User.findOne({ clerkId });
    if (!user) {
      return res.status(404).json({ error: 'User profile not found' });
    }
    res.json({ success: true, user });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ error: 'Internal server error fetching profile' });
  }
});

module.exports = router;
