const mongoose = require('mongoose');

const symptomCheckSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: false, // Allow anonymous users
        index: true
    },
    conversationId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    messages: [{
        role: {
            type: String,
            enum: ['user', 'assistant'],
            required: true
        },
        content: {
            type: String,
            required: true
        },
        timestamp: {
            type: Date,
            default: Date.now
        }
    }],
    analysis: {
        severity: {
            type: String,
            enum: ['mild', 'moderate', 'urgent', 'emergency'],
            default: 'mild'
        },
        possibleConditions: [String],
        specializations: [String],
        redFlags: [String],
        nextSteps: [String]
    },
    status: {
        type: String,
        enum: ['active', 'completed', 'abandoned'],
        default: 'active'
    },
    createdAt: {
        type: Date,
        default: Date.now,
        index: true
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update the updatedAt timestamp before saving
symptomCheckSchema.pre('save', function(next) {
    this.updatedAt = new Date();
    next();
});

// Index for faster queries
symptomCheckSchema.index({ userId: 1, createdAt: -1 });
symptomCheckSchema.index({ conversationId: 1 });

const SymptomCheck = mongoose.model('SymptomCheck', symptomCheckSchema);

module.exports = SymptomCheck;
