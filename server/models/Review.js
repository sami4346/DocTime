const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  doctorUid: { type: String, required: true },
  patientUid: { type: String, required: true },
  ratings: {
    communication: { type: Number, min: 1, max: 5, required: true },
    timeManagement: { type: Number, min: 1, max: 5, required: true },
    treatmentQuality: { type: Number, min: 1, max: 5, required: true }
  },
  comment: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Review', ReviewSchema);