const mongoose = require('mongoose');

const FileSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  mimetype: { type: String, required: true },
  data: { type: String, required: true }, // base64
  uploadedAt: { type: Date, default: Date.now }
}, { _id: false });

const AppointmentSchema = new mongoose.Schema({
  patientUid: { type: String, required: true },
  patientEmail: { type: String },
  doctorUid: { type: String, required: true },
  doctorName: { type: String },
  clinicName: { type: String },
  fee: { type: Number },
  appointmentDate: { type: Date, required: true },
  timeSlot: { type: String, required: true },
  reason: { type: String },
  status: { type: String, enum: ['pending', 'accepted', 'cancelled', 'completed', 'no-show'], default: 'pending' },
  visitStatus: { type: String, enum: ['pending', 'checked', 'no-show'], default: 'pending' },
  notes: { type: String },
  diagnosis: { type: String },
  prescriptions: [FileSchema],
  labReports: [FileSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

AppointmentSchema.index({ doctorUid: 1, appointmentDate: 1 });

AppointmentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Appointment', AppointmentSchema);
