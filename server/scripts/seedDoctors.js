require('dotenv').config();
const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

const doctorsData = [
    {
        uid: 'doc1',
        image: "https://res.cloudinary.com/dsehrbpom/image/upload/v1757352021/doctor-1_gkfk8i.jpg",
        name: "Dr. Ayaan Khan",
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
        location: {
            clinicName: "Lifeline Heart Institute",
            address: "123 Heart Street, Dhanmondi",
            city: "Dhaka",
            lat: 23.8103,
            lng: 90.4125
        }
    },
    {
        uid: 'doc2',
        image: "https://res.cloudinary.com/dsehrbpom/image/upload/v1757352066/doctor-10_x91pxs.jpg",
        name: "Dr. Zayd Rahman",
        education: "MBBS, MS",
        speciality: "Orthopedic Surgeon",
        experience: "10+ years",
        registration_number: "REG-2025002",
        fee: 350,
        hospital: "Prime OrthoCare Hospital",
        available_days: ["Tuesday", "Thursday", "Saturday"],
        isVerified: true,
        email: "zayd.rahman@example.com",
        phone: "+880123456790",
        location: {
            clinicName: "Prime OrthoCare Hospital",
            address: "456 Bone Avenue, Gulshan",
            city: "Dhaka",
            lat: 23.7925,
            lng: 90.4078
        }
    },
    {
        uid: 'doc3',
        image: "https://res.cloudinary.com/dsehrbpom/image/upload/v1757352021/doctor-1_gkfk8i.jpg",
        name: "Dr. Fatima Ali",
        education: "MBBS, MD",
        speciality: "Dermatologist",
        experience: "8+ years",
        registration_number: "REG-2025003",
        fee: 250,
        hospital: "SkinCare Clinic",
        available_days: ["Monday", "Tuesday", "Wednesday"],
        isVerified: true,
        email: "fatima.ali@example.com",
        phone: "+880123456791",
        location: {
            clinicName: "SkinCare Clinic",
            address: "789 Skin Road, Banani",
            city: "Dhaka",
            lat: 23.7937,
            lng: 90.4066
        }
    },
    {
        uid: 'doc4',
        image: "https://res.cloudinary.com/dsehrbpom/image/upload/v1757352066/doctor-10_x91pxs.jpg",
        name: "Dr. Omar Hassan",
        education: "MBBS, MS",
        speciality: "Neurologist",
        experience: "15+ years",
        registration_number: "REG-2025004",
        fee: 400,
        hospital: "Brain & Nerve Center",
        available_days: ["Thursday", "Friday", "Saturday"],
        isVerified: true,
        email: "omar.hassan@example.com",
        phone: "+880123456792",
        location: {
            clinicName: "Brain & Nerve Center",
            address: "321 Nerve Lane, Uttara",
            city: "Dhaka",
            lat: 23.8759,
            lng: 90.3794
        }
    }
];

async function seedDoctors() {
    try {
        // Connect to MongoDB
        const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/doctime';
        await mongoose.connect(mongoUri, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('Connected to MongoDB');

        // Insert or update doctors (don't delete existing ones)
        for (const doctorData of doctorsData) {
            await Doctor.findOneAndUpdate(
                { uid: doctorData.uid },
                doctorData,
                { upsert: true, new: true }
            );
        }
        console.log('Upserted sample doctors (preserved existing doctors)');

        console.log('Seeding completed successfully');
    } catch (error) {
        console.error('Seeding failed:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
}

seedDoctors();