require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const admin = require('../config/admin');

// Function to create admin user in MongoDB
async function createAdminUser() {
    try {
        // Connect to MongoDB
        const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/doctime';
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        // Check if admin already exists
        const existingAdmin = await User.findOne({ email: admin.email });
        if (existingAdmin) {
            console.log('Admin user already exists');
            return;
        }

        // Create admin user
        const adminUser = new User({
            uid: 'admin-uid', // This should match the Firebase UID after registration
            email: admin.email,
            displayName: admin.displayName,
            role: 'admin'
        });

        await adminUser.save();
        console.log('Admin user created successfully');
        console.log('----------------------------------------');
        console.log('Admin Login Credentials:');
        console.log(`Email: ${admin.email}`);
        console.log(`Password: ${admin.password}`);
        console.log('----------------------------------------');
        console.log('Please keep these credentials safe!');

    } catch (error) {
        console.error('Error creating admin user:', error);
    } finally {
        await mongoose.disconnect();
    }
}

// Run the script
createAdminUser();