const express = require('express');
const router = express.Router();
const SymptomCheck = require('../models/SymptomCheck');
const { v4: uuidv4 } = require('uuid');

// Helper function to analyze symptoms using AI-like logic
// In production, you'd integrate with a medical API or Claude API
const analyzeSymptoms = async (conversationHistory) => {
    // Extract all user messages
    const userMessages = conversationHistory
        .filter(msg => msg.role === 'user')
        .map(msg => msg.content.toLowerCase())
        .join(' ');

    // Symptom keywords and their associated specializations
    const symptomMap = {
        // Cardiology
        'chest pain': { specializations: ['Cardiologist'], severity: 'urgent', conditions: ['Angina', 'Heart Disease'] },
        'heart': { specializations: ['Cardiologist'], severity: 'moderate', conditions: ['Cardiac Issue'] },
        'palpitation': { specializations: ['Cardiologist'], severity: 'moderate', conditions: ['Arrhythmia'] },
        
        // Respiratory
        'breathing': { specializations: ['General Physician', 'Cardiologist'], severity: 'urgent', conditions: ['Respiratory Distress'] },
        'cough': { specializations: ['General Physician'], severity: 'mild', conditions: ['Common Cold', 'Bronchitis'] },
        'asthma': { specializations: ['General Physician'], severity: 'moderate', conditions: ['Asthma'] },
        
        // Gastroenterology
        'stomach': { specializations: ['General Physician'], severity: 'moderate', conditions: ['Gastritis', 'Digestive Issue'] },
        'abdomen': { specializations: ['General Physician'], severity: 'moderate', conditions: ['Abdominal Pain'] },
        'nausea': { specializations: ['General Physician'], severity: 'mild', conditions: ['Gastric Issue'] },
        'vomit': { specializations: ['General Physician'], severity: 'moderate', conditions: ['Gastroenteritis'] },
        'diarrhea': { specializations: ['General Physician'], severity: 'moderate', conditions: ['Gastroenteritis'] },
        
        // Neurology
        'headache': { specializations: ['General Physician', 'Neurologist'], severity: 'mild', conditions: ['Tension Headache', 'Migraine'] },
        'migraine': { specializations: ['Neurologist'], severity: 'moderate', conditions: ['Migraine'] },
        'dizzy': { specializations: ['General Physician', 'Neurologist'], severity: 'moderate', conditions: ['Vertigo', 'Dizziness'] },
        'seizure': { specializations: ['Neurologist'], severity: 'emergency', conditions: ['Seizure Disorder'] },
        
        // Orthopedics
        'back pain': { specializations: ['Orthopedic Surgeon'], severity: 'moderate', conditions: ['Back Pain', 'Spinal Issue'] },
        'joint': { specializations: ['Orthopedic Surgeon'], severity: 'moderate', conditions: ['Arthritis', 'Joint Pain'] },
        'fracture': { specializations: ['Orthopedic Surgeon'], severity: 'urgent', conditions: ['Fracture'] },
        'sprain': { specializations: ['Orthopedic Surgeon'], severity: 'moderate', conditions: ['Sprain'] },
        
        // Dermatology
        'skin': { specializations: ['Dermatologist'], severity: 'mild', conditions: ['Skin Condition'] },
        'rash': { specializations: ['Dermatologist'], severity: 'mild', conditions: ['Skin Rash', 'Allergy'] },
        'itch': { specializations: ['Dermatologist'], severity: 'mild', conditions: ['Allergic Reaction'] },
        'acne': { specializations: ['Dermatologist'], severity: 'mild', conditions: ['Acne'] },
        
        // Pediatrics
        'child': { specializations: ['Pediatrician'], severity: 'moderate', conditions: ['Pediatric Issue'] },
        'baby': { specializations: ['Pediatrician'], severity: 'moderate', conditions: ['Pediatric Issue'] },
        
        // Dental
        'tooth': { specializations: ['Dentist'], severity: 'moderate', conditions: ['Dental Issue'] },
        'teeth': { specializations: ['Dentist'], severity: 'moderate', conditions: ['Dental Issue'] },
        'gum': { specializations: ['Dentist'], severity: 'mild', conditions: ['Gum Disease'] },
        
        // Psychiatry
        'anxiety': { specializations: ['Psychiatrist'], severity: 'moderate', conditions: ['Anxiety Disorder'] },
        'depression': { specializations: ['Psychiatrist'], severity: 'moderate', conditions: ['Depression'] },
        'stress': { specializations: ['Psychiatrist', 'General Physician'], severity: 'mild', conditions: ['Stress'] },
        'sleep': { specializations: ['General Physician', 'Psychiatrist'], severity: 'mild', conditions: ['Sleep Disorder'] },
        
        // General symptoms
        'fever': { specializations: ['General Physician'], severity: 'moderate', conditions: ['Infection', 'Fever'] },
        'cold': { specializations: ['General Physician'], severity: 'mild', conditions: ['Common Cold'] },
        'flu': { specializations: ['General Physician'], severity: 'moderate', conditions: ['Influenza'] },
        'fatigue': { specializations: ['General Physician'], severity: 'mild', conditions: ['Fatigue', 'Anemia'] },
        'tired': { specializations: ['General Physician'], severity: 'mild', conditions: ['Fatigue'] },
        'weakness': { specializations: ['General Physician'], severity: 'moderate', conditions: ['General Weakness'] },
        'pain': { specializations: ['General Physician'], severity: 'moderate', conditions: ['Pain'] }
    };

    // Red flag keywords that need immediate attention
    const redFlags = {
        'chest pain': 'Severe chest pain may indicate heart attack',
        'difficulty breathing': 'Breathing difficulty requires immediate attention',
        'unconscious': 'Loss of consciousness is a medical emergency',
        'bleeding': 'Severe bleeding requires immediate care',
        'seizure': 'Seizures require immediate medical attention',
        'severe pain': 'Severe pain should be evaluated immediately',
        'suicide': 'Seek immediate help from emergency services',
        'blood': 'Bleeding may require urgent care'
    };

    // Detect symptoms and build analysis
    const detectedSpecializations = new Set();
    const detectedConditions = new Set();
    let maxSeverity = 'mild';
    const detectedRedFlags = [];

    // Check for symptoms
    for (const [keyword, data] of Object.entries(symptomMap)) {
        if (userMessages.includes(keyword)) {
            data.specializations.forEach(spec => detectedSpecializations.add(spec));
            data.conditions.forEach(cond => detectedConditions.add(cond));
            
            // Update severity to the highest found
            const severityLevels = { mild: 1, moderate: 2, urgent: 3, emergency: 4 };
            if (severityLevels[data.severity] > severityLevels[maxSeverity]) {
                maxSeverity = data.severity;
            }
        }
    }

    // Check for red flags
    for (const [keyword, warning] of Object.entries(redFlags)) {
        if (userMessages.includes(keyword)) {
            detectedRedFlags.push(warning);
            maxSeverity = 'emergency';
        }
    }

    // If no specific symptoms detected, default to General Physician
    if (detectedSpecializations.size === 0) {
        detectedSpecializations.add('General Physician');
        detectedConditions.add('General Health Concern');
    }

    // Generate next steps based on severity
    const nextSteps = [];
    if (maxSeverity === 'emergency') {
        nextSteps.push('Seek immediate emergency care or call emergency services');
        nextSteps.push('Do not delay medical attention');
    } else if (maxSeverity === 'urgent') {
        nextSteps.push('Schedule an appointment with a specialist within 24-48 hours');
        nextSteps.push('Monitor symptoms closely');
    } else {
        nextSteps.push('Schedule an appointment with a doctor at your convenience');
        nextSteps.push('Keep track of your symptoms');
        nextSteps.push('Maintain a healthy lifestyle');
    }

    return {
        severity: maxSeverity,
        possibleConditions: Array.from(detectedConditions),
        specializations: Array.from(detectedSpecializations),
        redFlags: detectedRedFlags,
        nextSteps: nextSteps
    };
};

// Generate AI response based on conversation
const generateAIResponse = async (message, conversationHistory, analysis) => {
    const messageCount = conversationHistory.filter(m => m.role === 'user').length;
    
    // First message - ask about symptoms
    if (messageCount === 1) {
        return "Thank you for sharing. To better understand your condition, could you please tell me:\n\n1. How long have you been experiencing these symptoms?\n2. Are the symptoms constant or do they come and go?\n3. On a scale of 1-10, how would you rate the intensity?\n4. Have you taken any medication for this?";
    }
    
    // Second message - ask for more details
    if (messageCount === 2) {
        return "I appreciate the additional information. A few more questions:\n\n1. Do you have any other symptoms accompanying this?\n2. Does anything make the symptoms better or worse?\n3. Do you have any pre-existing medical conditions?\n4. Are you currently taking any medications?";
    }
    
    // Third message - provide analysis
    if (messageCount === 3) {
        let response = "Based on the information you've provided, I have completed my analysis.\n\n";
        
        if (analysis.severity === 'emergency') {
            response += "⚠️ **URGENT**: Your symptoms may require immediate medical attention. Please seek emergency care right away.\n\n";
        } else if (analysis.severity === 'urgent') {
            response += "⚠️ Your symptoms suggest you should see a doctor soon, ideally within 24-48 hours.\n\n";
        } else {
            response += "Based on your symptoms, I recommend consulting with a healthcare professional.\n\n";
        }
        
        response += `**Recommended Specialist(s)**: ${analysis.specializations.join(', ')}\n\n`;
        
        if (analysis.possibleConditions.length > 0) {
            response += `**Possible Conditions**: ${analysis.possibleConditions.join(', ')}\n\n`;
        }
        
        response += "Please note: This is not a medical diagnosis. Only a qualified healthcare professional can provide an accurate diagnosis after proper examination.";
        
        return response;
    }
    
    // Additional messages
    return "I've provided my analysis and recommendations. Is there anything else you'd like to know about your symptoms or the recommended specialists?";
};

// POST /api/symptom-checker/analyze
router.post('/analyze', async (req, res) => {
    try {
        const { message, conversationHistory, conversationId, userId } = req.body;

        if (!message || !conversationHistory) {
            return res.status(400).json({ error: 'Message and conversation history are required' });
        }

        // Create or get conversation ID
        let currentConversationId = conversationId || uuidv4();

        // Prepare conversation history for analysis
        const fullHistory = [...conversationHistory, { role: 'user', content: message }];

        // Check if we have enough information (3+ user messages) to provide recommendations
        const userMessageCount = fullHistory.filter(m => m.role === 'user').length;
        let recommendations = null;

        if (userMessageCount >= 3) {
            recommendations = await analyzeSymptoms(fullHistory);
        }

        // Generate AI response
        const aiResponse = await generateAIResponse(message, fullHistory, recommendations);

        // Save or update conversation in database
        let symptomCheck = await SymptomCheck.findOne({ conversationId: currentConversationId });

        if (symptomCheck) {
            // Update existing conversation
            symptomCheck.messages.push(
                { role: 'user', content: message, timestamp: new Date() },
                { role: 'assistant', content: aiResponse, timestamp: new Date() }
            );
            
            if (recommendations) {
                symptomCheck.analysis = recommendations;
                symptomCheck.status = 'completed';
            }
            
            await symptomCheck.save();
        } else {
            // Create new conversation
            symptomCheck = new SymptomCheck({
                userId: userId || null,
                conversationId: currentConversationId,
                messages: [
                    { role: 'user', content: message, timestamp: new Date() },
                    { role: 'assistant', content: aiResponse, timestamp: new Date() }
                ],
                analysis: recommendations,
                status: recommendations ? 'completed' : 'active'
            });
            
            await symptomCheck.save();
        }

        res.json({
            conversationId: currentConversationId,
            response: aiResponse,
            recommendations: recommendations
        });

    } catch (error) {
        console.error('Error analyzing symptoms:', error);
        res.status(500).json({ error: 'Failed to analyze symptoms' });
    }
});

// GET /api/symptom-checker/history/:userId
router.get('/history/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const { limit = 10, skip = 0 } = req.query;

        const history = await SymptomCheck.find({ userId })
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip(parseInt(skip))
            .select('-messages'); // Exclude full messages for performance

        res.json(history);
    } catch (error) {
        console.error('Error fetching symptom check history:', error);
        res.status(500).json({ error: 'Failed to fetch history' });
    }
});

// GET /api/symptom-checker/conversation/:conversationId
router.get('/conversation/:conversationId', async (req, res) => {
    try {
        const { conversationId } = req.params;

        const conversation = await SymptomCheck.findOne({ conversationId });

        if (!conversation) {
            return res.status(404).json({ error: 'Conversation not found' });
        }

        res.json(conversation);
    } catch (error) {
        console.error('Error fetching conversation:', error);
        res.status(500).json({ error: 'Failed to fetch conversation' });
    }
});

module.exports = router;
