
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const port = process.env.PORT || 5000;

// Enable CORS for all routes
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174'], // Add your frontend URLs
    credentials: true
}));

// Parse JSON bodies with increased limit for image uploads
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// Basic request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Models
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Review = require('./models/Review');
const Appointment = require('./models/Appointment');
const ContactMessage = require('./models/ContactMessage');
const SymptomCheck = require('./models/SymptomCheck');

// Simple revoke guard based on stored user record
async function assertNotRevoked(uid, res) {
    if (!uid) return true;
    try {
        const u = await User.findOne({ uid });
        if (u && u.revoked) {
            res.status(403).json({ error: 'Access revoked' });
            return false;
        }
    } catch (e) {
        console.warn('Revoke check failed', e.message);
    }
    return true;
}

// Connect to MongoDB
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/doctime';
console.log('Attempting to connect to MongoDB...');
mongoose.connect(mongoUri).then(() => {
    console.log('Connected to MongoDB');
    // Ensure demo doctors exist (idempotent so it won't overwrite real data)
    const sampleDoctors = [
        {
            uid: 'doc1',
            image: "https://res.cloudinary.com/dsehrbpom/image/upload/v1757352021/doctor-1_gkfk8i.jpg",
            name: "Dr. Ayaan Khan",
            gender: "male",
            education: "MBBS, MD",
            speciality: "Cardiologist",
            experience: "12+ years",
            registration_number: "REG-2025001",
            fee: 300,
            hospital: "Lifeline Heart Institute",
            available_days: ["Monday", "Wednesday", "Friday"],
            isVerified: true,
            email: "ayaan.khan@example.com",
            phone: "+880123456789",
            location: { clinicName: "Lifeline Heart Institute", city: "Dhaka", address: "House 12, Road 4, Dhanmondi" }
        },
        {
            uid: 'doc2',
            image: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80",
            name: "Dr. Riya Sen",
            gender: "female",
            education: "MBBS, FCPS (Medicine)",
            speciality: "General Physician",
            experience: "10+ years",
            registration_number: "REG-2025002",
            fee: 200,
            hospital: "Green Valley Medical Center",
            available_days: ["Monday", "Tuesday", "Thursday"],
            isVerified: true,
            email: "riya.sen@example.com",
            phone: "+8801987654321",
            location: { clinicName: "Green Valley Medical Center", city: "Dhaka", address: "21 Green Road, Dhaka" }
        },
        {
            uid: 'doc3',
            image: "https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=400&q=80",
            name: "Dr. Sameera Rahman",
            gender: "female",
            education: "MBBS, MD (Dermatology)",
            speciality: "Dermatologist",
            experience: "8+ years",
            registration_number: "REG-2025003",
            fee: 250,
            hospital: "Radiant Skin Clinic",
            available_days: ["Sunday", "Tuesday", "Thursday"],
            isVerified: true,
            email: "sameera.rahman@example.com",
            phone: "+8801765432109",
            location: { clinicName: "Radiant Skin Clinic", city: "Chattogram", address: "88 Ocean View, Chattogram" }
        },
        {
            uid: 'doc4',
            image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80",
            name: "Dr. Neil Chatterjee",
            gender: "male",
            education: "MBBS, MD (Neurology)",
            speciality: "Neurologist",
            experience: "14+ years",
            registration_number: "REG-2025004",
            fee: 400,
            hospital: "Apex Neuro Center",
            available_days: ["Monday", "Wednesday", "Saturday"],
            isVerified: true,
            email: "neil.chatterjee@example.com",
            phone: "+8801770011223",
            location: { clinicName: "Apex Neuro Center", city: "Dhaka", address: "15 Banani, Dhaka" }
        },
        {
            uid: 'doc5',
            image: "https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=400&q=80",
            name: "Dr. Farhana Islam",
            gender: "female",
            education: "MBBS, FCPS (Pediatrics)",
            speciality: "Pediatrician",
            experience: "9+ years",
            registration_number: "REG-2025005",
            fee: 220,
            hospital: "Sunrise Children's Hospital",
            available_days: ["Sunday", "Tuesday", "Friday"],
            isVerified: true,
            email: "farhana.islam@example.com",
            phone: "+8801999887766",
            location: { clinicName: "Sunrise Children's Hospital", city: "Sylhet", address: "5 Lake Road, Sylhet" }
        },
        {
            uid: 'doc6',
            image: "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=400&q=80",
            name: "Dr. Arif Chowdhury",
            gender: "male",
            education: "MBBS, MS (Orthopedics)",
            speciality: "Orthopedic Surgeon",
            experience: "11+ years",
            registration_number: "REG-2025006",
            fee: 350,
            hospital: "Prime Orthopedic Center",
            available_days: ["Monday", "Thursday", "Saturday"],
            isVerified: true,
            email: "arif.chowdhury@example.com",
            phone: "+8801555123456",
            location: { clinicName: "Prime Orthopedic Center", city: "Dhaka", address: "42 Gulshan Ave, Dhaka" }
        },
        {
            uid: 'doc7',
            image: "https://images.unsplash.com/photo-1550831107-1553da8c8464?auto=format&fit=crop&w=400&q=80",
            name: "Dr. Meher Ali",
            gender: "female",
            education: "MBBS, MD (Psychiatry)",
            speciality: "Psychiatrist",
            experience: "13+ years",
            registration_number: "REG-2025007",
            fee: 320,
            hospital: "MindCare Wellness",
            available_days: ["Tuesday", "Thursday", "Saturday"],
            isVerified: true,
            email: "meher.ali@example.com",
            phone: "+8801444555666",
            location: { clinicName: "MindCare Wellness", city: "Rajshahi", address: "12 College Road, Rajshahi" }
        },
        {
            uid: 'doc8',
            image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80",
            name: "Dr. Tanvir Hasan",
            gender: "male",
            education: "MBBS, MD (Gastroenterology)",
            speciality: "Gastroenterologist",
            experience: "10+ years",
            registration_number: "REG-2025008",
            fee: 280,
            hospital: "Digestive Health Institute",
            available_days: ["Sunday", "Tuesday", "Thursday"],
            isVerified: true,
            email: "tanvir.hasan@example.com",
            phone: "+8801333222111",
            location: { clinicName: "Digestive Health Institute", city: "Dhaka", address: "9 Panthapath, Dhaka" }
        },
        {
            uid: 'doc9',
            image: "https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=400&q=80",
            name: "Dr. Nabila Karim",
            gender: "female",
            education: "MBBS, MD (Pulmonology)",
            speciality: "Pulmonologist",
            experience: "7+ years",
            registration_number: "REG-2025009",
            fee: 230,
            hospital: "Breeze Lungs Clinic",
            available_days: ["Monday", "Wednesday", "Friday"],
            isVerified: true,
            email: "nabila.karim@example.com",
            phone: "+8801222333444",
            location: { clinicName: "Breeze Lungs Clinic", city: "Chattogram", address: "77 Port Road, Chattogram" }
        },
        {
            uid: 'doc10',
            image: "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=400&q=80",
            name: "Dr. Prakash Mehta",
            gender: "male",
            education: "BDS, MDS (Oral Surgery)",
            speciality: "Dentist",
            experience: "15+ years",
            registration_number: "REG-2025010",
            fee: 180,
            hospital: "BrightSmile Dental",
            available_days: ["Sunday", "Tuesday", "Thursday"],
            isVerified: true,
            email: "prakash.mehta@example.com",
            phone: "+8801666777888",
            location: { clinicName: "BrightSmile Dental", city: "Dhaka", address: "3 New Baily Road, Dhaka" }
        }
    ];

    Doctor.countDocuments().then(async count => {
        try {
            await Promise.all(sampleDoctors.map(async (doc) => {
                // Insert if missing
                await Doctor.updateOne(
                    { uid: doc.uid },
                    { $setOnInsert: doc },
                    { upsert: true }
                );
                // Backfill gender only when it's missing/empty so we don't overwrite real profiles
                await Doctor.updateOne(
                    { uid: doc.uid, $or: [{ gender: { $exists: false } }, { gender: '' }] },
                    { $set: { gender: doc.gender } }
                );
            }));
            if (count === 0) {
                console.log(`Seeded ${sampleDoctors.length} sample doctors`);
            } else {
                console.log(`Ensured ${sampleDoctors.length} sample doctors are available`);
            }
        } catch (err) {
            console.error('Error adding sample doctors:', err);
        }
    });
})
.catch(err => console.error('MongoDB connection error:', err));

// Routes
app.get('/', (req, res) => res.json({ message: 'Server is running' }));

// Health check endpoint
app.get('/api/health', async (req, res) => {
    try {
        // Check MongoDB connection
        const dbState = mongoose.connection.readyState;
        const dbStatus = {
            0: 'disconnected',
            1: 'connected',
            2: 'connecting',
            3: 'disconnecting'
        };

        res.json({ 
            status: 'ok',
            server: 'running',
            database: dbStatus[dbState],
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({ 
            status: 'error',
            message: error.message
        });
    }
});

// Test endpoint to check doctor registration
app.post('/api/test/doctors', (req, res) => {
    console.log('Received doctor registration data:', req.body);
    res.json({ message: 'Test endpoint reached', data: req.body });
});

// Get all users (admin only)
app.get('/api/users', async (req, res) => {
	try {
		// Check if MongoDB is connected
		if (mongoose.connection.readyState !== 1) {
			return res.status(503).json({ error: 'Database not connected' });
		}
		
		// Check if User model exists
		if (!User) {
			console.error('User model not found');
			return res.status(500).json({ error: 'User model not initialized' });
		}
		
		const users = await User.find({}).sort({ createdAt: -1 }).lean();
		res.json(users || []);
	} catch (err) {
		console.error('Error fetching users:', err);
		res.status(500).json({ error: err.message || 'Server error' });
	}
});

// Get user profile by uid
app.get('/api/users/:uid', async (req, res) => {
	const { uid } = req.params;
	try {
		let user = await User.findOne({ uid });
		if (!user) {
			// return empty object if not found
			return res.status(200).json({});
		}
		res.json(user);
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Server error' });
	}
});

// Create or update user profile
app.put('/api/users/:uid', async (req, res) => {
    const { uid } = req.params;
    const data = req.body;

    try {
        // Check if this is an admin account creation
        if (data.email === 'admin@doctime.com') {
            data.role = 'admin';
        }

        const updated = await User.findOneAndUpdate(
            { uid },
            { $set: data },
            { new: true, upsert: true }
        );
        res.json(updated);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Doctor routes
// Get doctors (all for admin, only verified for regular users)
app.get('/api/doctors', async (req, res) => {
    try {
        // Filters: speciality, city, minFee, maxFee, day
        const { speciality, city, minFee, maxFee, day } = req.query;
        const baseQuery = req.query.all ? {} : { isVerified: true };
        if (speciality) baseQuery.speciality = speciality;
        if (city) baseQuery['location.city'] = city;
        if (minFee || maxFee) {
            baseQuery.fee = {};
            if (minFee) baseQuery.fee.$gte = Number(minFee);
            if (maxFee) baseQuery.fee.$lte = Number(maxFee);
        }
        if (day) baseQuery.available_days = { $in: [day] };

        const doctors = await Doctor.find(baseQuery).sort({ createdAt: -1 });
        res.json(doctors);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get a specific doctor by ID
app.get('/api/doctors/:uid', async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ uid: req.params.uid });
        if (!doctor) {
            return res.status(404).json({ error: 'Doctor not found' });
        }
        res.json(doctor);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Register as a doctor
app.post('/api/doctors', async (req, res) => {
    try {
        const doctorData = req.body;
        // Basic required fields validation
        const required = ['uid', 'email', 'name', 'education', 'speciality', 'experience', 'registration_number', 'fee', 'hospital', 'phone'];
        const missing = required.filter(field => doctorData[field] === undefined || doctorData[field] === null || doctorData[field] === '');
        if (missing.length) {
            return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
        }

        if (!(await assertNotRevoked(doctorData.uid, res))) return;

        // Check if registration number already exists
        const existingDoctor = await Doctor.findOne({ registration_number: doctorData.registration_number });
        if (existingDoctor) {
            return res.status(400).json({ error: 'A doctor with this registration number already exists' });
        }

        // Create new doctor profile (unverified by default)
        const newDoctor = new Doctor(doctorData);
        await newDoctor.save();

        // Mark the user as a doctor role for navigation/permissions
        try {
            await User.findOneAndUpdate({ uid: doctorData.uid }, { $set: { role: 'doctor' } }, { upsert: true });
        } catch (_) {}

        res.status(201).json(newDoctor);
    } catch (err) {
        console.error(err);
        // Mongoose validation errors
        if (err.name === 'ValidationError') {
            return res.status(400).json({ error: err.message });
        }

        // Duplicate key (unique index) error from MongoDB
        if (err.code === 11000 || err.name === 'MongoServerError') {
            const dupFields = err.keyValue ? Object.keys(err.keyValue).join(', ') : 'unknown field';
            return res.status(400).json({ error: `Duplicate value for unique field(s): ${dupFields}` });
        }

        res.status(500).json({ error: 'Server error' });
    }
});

// Update doctor profile
app.put('/api/doctors/:uid', async (req, res) => {
    try {
        const { uid } = req.params;
        const updateData = req.body;

        if (!(await assertNotRevoked(uid, res))) return;
        
        // Don't allow updating registration number or verification status through this endpoint
        delete updateData.registration_number;
        delete updateData.isVerified;
        
        const doctor = await Doctor.findOneAndUpdate(
            { uid },
            { $set: updateData },
            { new: true }
        );
        
        if (!doctor) {
            return res.status(404).json({ error: 'Doctor not found' });
        }
        
        res.json(doctor);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Admin route to verify a doctor (should be protected)
app.put('/api/doctors/:uid/verify', async (req, res) => {
    try {
        const { uid } = req.params;
        const doctor = await Doctor.findOneAndUpdate(
            { uid },
            { $set: { isVerified: true } },
            { new: true }
        );

        if (!doctor) {
            return res.status(404).json({ error: 'Doctor not found' });
        }

        res.json(doctor);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Admin route to unverify a doctor (should be protected)
app.put('/api/doctors/:uid/unverify', async (req, res) => {
    try {
        const { uid } = req.params;
        const doctor = await Doctor.findOneAndUpdate(
            { uid },
            { $set: { isVerified: false } },
            { new: true }
        );

        if (!doctor) {
            return res.status(404).json({ error: 'Doctor not found' });
        }

        res.json(doctor);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Dev helper: promote a user to admin by email (DEV ONLY)
// Usage: POST /api/admin/make  { "email": "admin@doctime.com" }
// This is intentionally simple for local development; remove or protect in production.
app.post('/api/admin/make', async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ error: 'Email is required' });

        const updated = await User.findOneAndUpdate(
            { email },
            { $set: { role: 'admin' } },
            { new: true }
        );

        if (!updated) return res.status(404).json({ error: 'User not found' });

        res.json({ message: 'User promoted to admin', user: updated });
    } catch (err) {
        console.error('Error promoting user to admin:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Appointments routes
const nodemailer = require('nodemailer');

// optional email transport (configure via env)
let transporter = null;
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: false,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });
}

async function sendEmail(to, subject, text) {
    try {
        if (!transporter || !to) return;
        await transporter.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, text });
    } catch (e) {
        console.warn('Email send skipped/failed:', e.message);
    }
}

app.post('/api/appointments', async (req, res) => {
    try {
        const { patientUid, patientEmail, doctorUid, doctorName, clinicName, appointmentDate, timeSlot, reason } = req.body;
        if (!patientUid || !doctorUid || !appointmentDate || !timeSlot) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        if (!(await assertNotRevoked(patientUid, res))) return;
        if (!(await assertNotRevoked(doctorUid, res))) return;

        // Load doctor to validate availability and enrich payload
        const doctor = await Doctor.findOne({ uid: doctorUid });
        if (!doctor) {
            return res.status(404).json({ error: 'Doctor not found' });
        }

        const apptDate = new Date(appointmentDate);
        const dayName = apptDate.toLocaleString('en-US', { weekday: 'long' });

        // Validate day availability
        if (doctor.available_days && doctor.available_days.length && !doctor.available_days.includes(dayName)) {
            return res.status(400).json({ error: 'Doctor not available on selected day' });
        }

        // Validate blocked dates
        const isBlocked = (doctor.blockedDates || []).some(d => new Date(d).toDateString() === apptDate.toDateString());
        if (isBlocked) {
            return res.status(400).json({ error: 'Doctor is unavailable on the selected date' });
        }

        // Prevent double bookings for the same slot
        const startOfDay = new Date(apptDate); startOfDay.setHours(0,0,0,0);
        const endOfDay = new Date(apptDate); endOfDay.setHours(23,59,59,999);
        const existing = await Appointment.findOne({
            doctorUid,
            appointmentDate: { $gte: startOfDay, $lte: endOfDay },
            timeSlot,
            status: { $nin: ['cancelled', 'no-show'] }
        });
        if (existing) {
            return res.status(409).json({ error: 'Selected time slot is already booked' });
        }

        const appt = new Appointment({ 
            patientUid, 
            patientEmail, 
            doctorUid, 
            doctorName: doctorName || doctor.name, 
            clinicName: clinicName || doctor.hospital, 
            appointmentDate, 
            timeSlot, 
            reason,
            fee: doctor.fee
        });
        await appt.save();
        // notify patient (pending until doctor accepts)
        await sendEmail(patientEmail, 'Appointment Requested', `Your appointment request with ${doctor.name || doctorUid} on ${new Date(appointmentDate).toLocaleString()} at ${timeSlot} was received.`);
        // notify doctor
        try {
            await sendEmail(doctor?.email, 'New Appointment Request', `New appointment request from ${patientEmail || patientUid} on ${new Date(appointmentDate).toLocaleString()} at ${timeSlot}.`);
        } catch (_) {}
        res.status(201).json(appt);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/appointments', async (req, res) => {
    try {
        const { patientUid, status } = req.query;
        const query = {};
        if (patientUid) query.patientUid = patientUid;
        if (patientUid && !(await assertNotRevoked(patientUid, res))) return;
        if (status) query.status = status;
        const appts = await Appointment.find(query).sort({ appointmentDate: 1 });
        res.json(appts);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/appointments/:id', async (req, res) => {
    try {
        const appt = await Appointment.findById(req.params.id);
        if (!appt) return res.status(404).json({ error: 'Appointment not found' });
        res.json(appt);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Statistics endpoint
app.get('/api/statistics', async (req, res) => {
    try {
        // Count verified doctors
        const totalDoctors = await Doctor.countDocuments({ isVerified: true });
        
        // Count all reviews
        const totalReviews = await Review.countDocuments();
        
        // Count unique patients - prefer from User model, fallback to appointments
        let totalPatients = 0;
        try {
            // Count users who are not doctors or admins
            const patientUsers = await User.countDocuments({ 
                $or: [
                    { role: 'patient' },
                    { role: 'user' }, // legacy
                    { role: { $exists: false } },
                    { role: { $nin: ['doctor', 'admin'] } }
                ]
            });
            
            // Also count unique patientUids from appointments as backup
            const uniquePatientsFromAppts = await Appointment.distinct('patientUid');
            
            // Use the higher of the two counts (or User count if available)
            totalPatients = Math.max(patientUsers, uniquePatientsFromAppts.length);
        } catch (userError) {
            // Fallback: count unique patients from appointments
            const uniquePatients = await Appointment.distinct('patientUid');
            totalPatients = uniquePatients.length;
        }
        
        // Count total staff (verified doctors + admins)
        let totalStaffs = totalDoctors;
        try {
            const adminCount = await User.countDocuments({ role: 'admin' });
            totalStaffs = totalDoctors + adminCount;
        } catch (e) {
            // If User model fails, just use doctor count
            totalStaffs = totalDoctors;
        }
        
        res.json({
            totalDoctors,
            totalReviews,
            totalPatients,
            totalStaffs
        });
    } catch (err) {
        console.error('Error fetching statistics:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.put('/api/appointments/:id/cancel', async (req, res) => {
    try {
        const appt = await Appointment.findByIdAndUpdate(req.params.id, { $set: { status: 'cancelled' } }, { new: true });
        if (!appt) return res.status(404).json({ error: 'Appointment not found' });
        await sendEmail(appt.patientEmail, 'Appointment Cancelled', `Your appointment on ${new Date(appt.appointmentDate).toLocaleString()} at ${appt.timeSlot} has been cancelled.`);
        try { const doc = await Doctor.findOne({ uid: appt.doctorUid }); await sendEmail(doc?.email, 'Appointment Cancelled', `An appointment on ${new Date(appt.appointmentDate).toLocaleString()} at ${appt.timeSlot} has been cancelled.`);} catch(_){}
        res.json(appt);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.put('/api/appointments/:id/reschedule', async (req, res) => {
    try {
        const { appointmentDate, timeSlot } = req.body;
        if (!appointmentDate || !timeSlot) {
            return res.status(400).json({ error: 'New date and time are required' });
        }

        const appt = await Appointment.findById(req.params.id);
        if (!appt) return res.status(404).json({ error: 'Appointment not found' });

        // Validate against doctor availability and conflicts
        const doctor = await Doctor.findOne({ uid: appt.doctorUid });
        if (!doctor) return res.status(404).json({ error: 'Doctor not found' });

        const newDate = new Date(appointmentDate);
        const dayName = newDate.toLocaleString('en-US', { weekday: 'long' });
        if (doctor.available_days && doctor.available_days.length && !doctor.available_days.includes(dayName)) {
            return res.status(400).json({ error: 'Doctor not available on selected day' });
        }
        const blocked = (doctor.blockedDates || []).some(d => new Date(d).toDateString() === newDate.toDateString());
        if (blocked) {
            return res.status(400).json({ error: 'Doctor is unavailable on the selected date' });
        }

        const startOfDay = new Date(newDate); startOfDay.setHours(0,0,0,0);
        const endOfDay = new Date(newDate); endOfDay.setHours(23,59,59,999);
        const conflict = await Appointment.findOne({
            doctorUid: appt.doctorUid,
            appointmentDate: { $gte: startOfDay, $lte: endOfDay },
            timeSlot,
            status: { $nin: ['cancelled', 'no-show'] },
            _id: { $ne: appt._id }
        });
        if (conflict) {
            return res.status(409).json({ error: 'Selected time slot is already booked' });
        }

        appt.appointmentDate = appointmentDate;
        appt.timeSlot = timeSlot;
        await appt.save();
        await sendEmail(appt.patientEmail, 'Appointment Rescheduled', `Your appointment has been rescheduled to ${new Date(appt.appointmentDate).toLocaleString()} at ${appt.timeSlot}.`);
        try { const doc = await Doctor.findOne({ uid: appt.doctorUid }); await sendEmail(doc?.email, 'Appointment Rescheduled', `Appointment rescheduled to ${new Date(appt.appointmentDate).toLocaleString()} at ${appt.timeSlot}.`);} catch(_){}
        res.json(appt);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Files: prescriptions and lab reports
app.post('/api/appointments/:id/prescriptions', async (req, res) => {
    try {
        const file = req.body; // { filename, mimetype, data }
        if (!file || !file.filename || !file.mimetype || !file.data) return res.status(400).json({ error: 'Invalid file payload' });
        const appt = await Appointment.findByIdAndUpdate(req.params.id, { $push: { prescriptions: file } }, { new: true });
        if (!appt) return res.status(404).json({ error: 'Appointment not found' });
        res.json(appt.prescriptions);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/appointments/:id/prescriptions', async (req, res) => {
    try {
        const appt = await Appointment.findById(req.params.id);
        if (!appt) return res.status(404).json({ error: 'Appointment not found' });
        res.json(appt.prescriptions || []);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/api/appointments/:id/reports', async (req, res) => {
    try {
        const file = req.body; // { filename, mimetype, data }
        if (!file || !file.filename || !file.mimetype || !file.data) return res.status(400).json({ error: 'Invalid file payload' });
        const appt = await Appointment.findByIdAndUpdate(req.params.id, { $push: { labReports: file } }, { new: true });
        if (!appt) return res.status(404).json({ error: 'Appointment not found' });
        res.json(appt.labReports);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Reviews
app.post('/api/reviews', async (req, res) => {
    try {
        const { doctorUid, patientUid, ratings, comment } = req.body;
        if (!doctorUid || !patientUid || !ratings) return res.status(400).json({ error: 'Missing fields' });
        if (!(await assertNotRevoked(patientUid, res))) return;
        const review = new Review({ doctorUid, patientUid, ratings, comment });
        await review.save();
        res.status(201).json(review);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/reviews/:doctorUid', async (req, res) => {
    try {
        const reviews = await Review.find({ doctorUid: req.params.doctorUid }).sort({ createdAt: -1 });
        res.json(reviews);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/reviews/:doctorUid/average', async (req, res) => {
    try {
        const reviews = await Review.find({ doctorUid: req.params.doctorUid });
        if (reviews.length === 0) {
            return res.json({ average: 0, count: 0, communication: 0, timeManagement: 0, treatmentQuality: 0 });
        }
        const avgComm = reviews.reduce((sum, r) => sum + r.ratings.communication, 0) / reviews.length;
        const avgTime = reviews.reduce((sum, r) => sum + r.ratings.timeManagement, 0) / reviews.length;
        const avgTreat = reviews.reduce((sum, r) => sum + r.ratings.treatmentQuality, 0) / reviews.length;
        const overall = (avgComm + avgTime + avgTreat) / 3;
        res.json({ 
            average: Math.round(overall * 10) / 10, 
            count: reviews.length,
            communication: Math.round(avgComm * 10) / 10,
            timeManagement: Math.round(avgTime * 10) / 10,
            treatmentQuality: Math.round(avgTreat * 10) / 10
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Doctor-facing endpoints
app.get('/api/doctor/:uid/appointments', async (req, res) => {
    try {
        const { uid } = req.params;
        if (!(await assertNotRevoked(uid, res))) return;
        const { start, end } = req.query;
        const query = { doctorUid: uid };
        if (start || end) {
            query.appointmentDate = {};
            if (start) query.appointmentDate.$gte = new Date(start);
            if (end) query.appointmentDate.$lte = new Date(end);
        }
        const appts = await Appointment.find(query).sort({ appointmentDate: 1 });
        res.json(appts);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.put('/api/appointments/:id/accept', async (req, res) => {
    try {
        const appt = await Appointment.findByIdAndUpdate(req.params.id, { $set: { status: 'accepted' } }, { new: true });
        if (!appt) return res.status(404).json({ error: 'Appointment not found' });
        if (!(await assertNotRevoked(appt.doctorUid, res))) return;
        await sendEmail(appt.patientEmail, 'Appointment Accepted', `Your appointment on ${new Date(appt.appointmentDate).toLocaleString()} at ${appt.timeSlot} was accepted.`);
        res.json(appt);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.put('/api/appointments/:id/visit', async (req, res) => {
    try {
        const { visitStatus, notes, diagnosis } = req.body;
        if (!['checked', 'no-show', 'pending'].includes(visitStatus)) {
            return res.status(400).json({ error: 'Invalid visit status' });
        }
        const updates = { visitStatus };
        if (notes !== undefined) updates.notes = notes;
        if (diagnosis !== undefined) updates.diagnosis = diagnosis;
        if (visitStatus === 'checked') updates.status = 'completed';
        if (visitStatus === 'no-show') updates.status = 'no-show';
        const appt = await Appointment.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true });
        if (!appt) return res.status(404).json({ error: 'Appointment not found' });
        if (!(await assertNotRevoked(appt.doctorUid, res))) return;
        res.json(appt);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.put('/api/doctors/:uid/schedule', async (req, res) => {
    try {
        const { uid } = req.params;
        const { available_days, consultationHours, blockedDates, onlineConsult } = req.body;
        const updateData = {};
        if (available_days) updateData.available_days = available_days;
        if (consultationHours) updateData.consultationHours = consultationHours;
        if (Array.isArray(blockedDates)) updateData.blockedDates = blockedDates;
        if (typeof onlineConsult === 'boolean') updateData.onlineConsult = onlineConsult;
        const doctor = await Doctor.findOneAndUpdate({ uid }, { $set: updateData }, { new: true });
        if (!doctor) return res.status(404).json({ error: 'Doctor not found' });
        res.json(doctor);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Symptom Checker routes
const symptomCheckerRoutes = require('./routes/symptomChecker');
app.use('/api/symptom-checker', symptomCheckerRoutes);

// Contact messages
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        if (!name || !email || !subject || !message) {
            return res.status(400).json({ error: 'All fields are required' });
        }
        const contact = new ContactMessage({ name, email, subject, message });
        await contact.save();
        res.status(201).json({ message: 'Message received', id: contact._id });
    } catch (err) {
        console.error('Error saving contact message:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});
