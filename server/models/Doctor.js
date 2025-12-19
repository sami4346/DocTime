const mongoose = require('mongoose');

const LocationSchema = new mongoose.Schema({
    clinicName: { type: String },
    address: { type: String },
    city: { type: String },
    lat: { type: Number },
    lng: { type: Number }
}, { _id: false });

const HoursSchema = new mongoose.Schema({
    start: { type: String, default: '09:00' }, // HH:MM AM/PM or 24h string
    end: { type: String, default: '17:00' }
}, { _id: false });

const DoctorSchema = new mongoose.Schema({
    uid: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    image: { type: String },
    gender: { type: String, enum: ['male', 'female', 'other'], default: 'other' },
    education: { type: String, required: true },
    speciality: { type: String, required: true },
    experience: { type: String, required: true },
    registration_number: { type: String, required: true, unique: true },
    fee: { type: Number, required: true },
    hospital: { type: String, required: true },
    available_days: [{ type: String }],
    consultationHours: { type: HoursSchema, default: () => ({}) },
    onlineConsult: { type: Boolean, default: false },
    blockedDates: [{ type: Date }],
    location: { type: LocationSchema, default: {} },
    isVerified: { type: Boolean, default: false },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

DoctorSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Doctor', DoctorSchema);
