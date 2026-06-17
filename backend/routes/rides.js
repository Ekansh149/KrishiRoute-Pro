const express = require('express');
const router = express.Router();
const Ride = require('../models/Ride');
const User = require('../models/User');

// Create a transport ride (Transporter only)
router.post('/create', async (req, res) => {
  try {
    const { transporterId, transporterName, source, destination, capacity, cost } = req.body;

    if (!transporterId || !transporterName || !source || !destination || !capacity || !cost) {
      return res.status(400).json({ error: 'Missing required fields for creating a ride' });
    }

    // Verify role is Transporter
    const user = await User.findOne({ clerkId: transporterId });
    if (!user || user.role !== 'Transporter') {
      return res.status(403).json({ error: 'Unauthorized. Only transporters can create rides.' });
    }

    const newRide = new Ride({
      transporterId,
      transporterName,
      source,
      destination,
      capacity: Number(capacity),
      availableSpace: Number(capacity),
      cost: Number(cost),
      participants: [],
      status: 'active'
    });

    await newRide.save();
    console.log(`Ride created by ${transporterName} from ${source} to ${destination}`);
    res.json({ success: true, ride: newRide });
  } catch (error) {
    console.error('Error creating ride:', error);
    res.status(500).json({ error: 'Internal server error while creating ride' });
  }
});

// Get all active rides (Farmers to view available rides)
router.get('/active', async (req, res) => {
  try {
    const rides = await Ride.find({ status: 'active', availableSpace: { $gt: 0 } });
    res.json({ success: true, rides });
  } catch (error) {
    console.error('Error fetching active rides:', error);
    res.status(500).json({ error: 'Internal server error fetching active rides' });
  }
});

// Join a ride (Farmer only)
router.post('/join', async (req, res) => {
  try {
    const { rideId, farmerId, farmerName, spaceBooked } = req.body;

    if (!rideId || !farmerId || !farmerName || !spaceBooked) {
      return res.status(400).json({ error: 'Missing required fields to join a ride' });
    }

    // Verify role is Farmer
    const user = await User.findOne({ clerkId: farmerId });
    if (!user || user.role !== 'Farmer') {
      return res.status(403).json({ error: 'Unauthorized. Only farmers can join rides.' });
    }

    const ride = await Ride.findById(rideId);
    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' });
    }

    if (ride.status !== 'active') {
      return res.status(400).json({ error: 'Ride is no longer active' });
    }

    const booked = Number(spaceBooked);
    if (ride.availableSpace < booked) {
      return res.status(400).json({ error: `Not enough space. Available: ${ride.availableSpace} quintals.` });
    }

    // Check if already joined
    const alreadyJoined = ride.participants.some(p => p.farmerId === farmerId);
    if (alreadyJoined) {
      return res.status(400).json({ error: 'You have already joined this ride.' });
    }

    // Add participant
    ride.participants.push({
      farmerId,
      farmerName,
      spaceBooked: booked
    });

    // Deduct space
    ride.availableSpace -= booked;

    await ride.save();
    console.log(`Farmer ${farmerName} joined ride ${rideId}`);
    res.json({ success: true, ride });
  } catch (error) {
    console.error('Error joining ride:', error);
    res.status(500).json({ error: 'Internal server error joining ride' });
  }
});

// Get rides created or joined by a user (Transporter / Farmer)
router.get('/user/:clerkId', async (req, res) => {
  try {
    const { clerkId } = req.params;

    const user = await User.findOne({ clerkId });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let rides = [];
    if (user.role === 'Transporter') {
      // Find rides created by this transporter
      rides = await Ride.find({ transporterId: clerkId });
    } else if (user.role === 'Farmer') {
      // Find rides where this farmer is a participant
      rides = await Ride.find({ 'participants.farmerId': clerkId });
    }

    res.json({ success: true, rides });
  } catch (error) {
    console.error('Error fetching user rides:', error);
    res.status(500).json({ error: 'Internal server error fetching user rides' });
  }
});

module.exports = router;
