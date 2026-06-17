const mongoose = require('mongoose');

const RideSchema = new mongoose.Schema({
  transporterId: { type: String, required: true }, // Clerk ID of the transporter
  transporterName: { type: String, required: true },
  source: { type: String, required: true },
  destination: { type: String, required: true },
  capacity: { type: Number, required: true }, // in quintals
  availableSpace: { type: Number, required: true }, // in quintals
  cost: { type: Number, required: true }, // total cost of the ride
  participants: [{
    farmerId: { type: String, required: true }, // Clerk ID of the farmer
    farmerName: { type: String, required: true },
    spaceBooked: { type: Number, required: true } // in quintals
  }],
  status: { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Ride', RideSchema);
