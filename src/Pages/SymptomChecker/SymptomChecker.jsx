import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FiSend, FiUser, FiActivity } from 'react-icons/fi';
import { BiBot } from 'react-icons/bi';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import { getDoctorAvatar } from '../../utils/doctorAvatar';

const SymptomChecker = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [conversationId, setConversationId] = useState(null);
    const [recommendedDoctors, setRecommendedDoctors] = useState([]);
    const [showDoctors, setShowDoctors] = useState(false);
    const [analysis, setAnalysis] = useState(null);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        // Initial greeting
        setMessages([
            {
                role: 'assistant',
                content: "Hello! I'm your AI Health Assistant. I'm here to help you understand your symptoms and recommend the right specialist.\n\n⚠️ **Medical Disclaimer**: This is not a substitute for professional medical advice. Always consult with a qualified healthcare provider for accurate diagnosis and treatment.\n\nPlease describe your symptoms and how you're feeling today.",
                timestamp: new Date()
            }
        ]);
    }, []);

    const handleSendMessage = async () => {
        if (!inputMessage.trim() || loading) return;

        const userMessage = {
            role: 'user',
            content: inputMessage,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputMessage('');
        setLoading(true);

        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/symptom-checker/analyze`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: inputMessage,
                    conversationHistory: messages,
                    conversationId: conversationId,
                    userId: user?.uid
                })
            });

            if (!response.ok) {
                throw new Error('Failed to analyze symptoms');
            }

            const data = await response.json();

            // Update conversation ID
            if (data.conversationId && !conversationId) {
                setConversationId(data.conversationId);
            }

            // Add AI response
            const aiMessage = {
                role: 'assistant',
                content: data.response,
                timestamp: new Date()
            };

            setMessages(prev => [...prev, aiMessage]);

            // If we have recommendations, show them
            if (data.recommendations) {
                setAnalysis(data.recommendations);
                
                // Fetch recommended doctors
                if (data.recommendations.specializations && data.recommendations.specializations.length > 0) {
                    fetchRecommendedDoctors(data.recommendations.specializations);
                }

                // Show completion message
                setTimeout(() => {
                    const completionMessage = {
                        role: 'assistant',
                        content: `Based on your symptoms, I've prepared a detailed analysis and recommended specialists for you. You can view the recommendations below.\n\nWould you like to book an appointment with any of these doctors?`,
                        timestamp: new Date()
                    };
                    setMessages(prev => [...prev, completionMessage]);
                    setShowDoctors(true);
                }, 500);
            }

        } catch (error) {
            console.error('Error analyzing symptoms:', error);
            const errorMessage = {
                role: 'assistant',
                content: 'I apologize, but I encountered an error while analyzing your symptoms. Please try again or contact support if the issue persists.',
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    const fetchRecommendedDoctors = async (specializations) => {
        try {
            // Fetch doctors for each specialization
            const doctorPromises = specializations.map(spec =>
                fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/doctors?speciality=${encodeURIComponent(spec)}&limit=3`)
                    .then(res => res.json())
            );

            const results = await Promise.all(doctorPromises);
            const allDoctors = results.flat();
            
            // Remove duplicates based on uid
            const uniqueDoctors = Array.from(new Map(allDoctors.map(doc => [doc.uid, doc])).values());
            
            setRecommendedDoctors(uniqueDoctors.slice(0, 6));
        } catch (error) {
            console.error('Error fetching doctors:', error);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const handleBookAppointment = (doctorUid) => {
        navigate(`/doctorDetails/${doctorUid}`);
    };

    const handleStartNew = () => {
        setMessages([
            {
                role: 'assistant',
                content: "Hello! I'm your AI Health Assistant. I'm here to help you understand your symptoms and recommend the right specialist.\n\n⚠️ **Medical Disclaimer**: This is not a substitute for professional medical advice. Always consult with a qualified healthcare provider for accurate diagnosis and treatment.\n\nPlease describe your symptoms and how you're feeling today.",
                timestamp: new Date()
            }
        ]);
        setConversationId(null);
        setRecommendedDoctors([]);
        setShowDoctors(false);
        setAnalysis(null);
    };

    const getSeverityColor = (severity) => {
        switch (severity?.toLowerCase()) {
            case 'emergency':
                return 'text-red-600 bg-red-50 border-red-200';
            case 'urgent':
                return 'text-orange-600 bg-orange-50 border-orange-200';
            case 'moderate':
                return 'text-yellow-600 bg-yellow-50 border-yellow-200';
            case 'mild':
                return 'text-green-600 bg-green-50 border-green-200';
            default:
                return 'text-blue-600 bg-blue-50 border-blue-200';
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8">
            <div className="max-w-6xl mx-auto px-4">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <FiActivity className="text-4xl text-blue-600" />
                        <h1 className="text-4xl font-bold text-gray-800">AI Symptom Checker</h1>
                    </div>
                    <p className="text-gray-600">Get personalized doctor recommendations based on your symptoms</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Chat Section */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                            {/* Chat Messages */}
                            <div className="h-[600px] overflow-y-auto p-6 space-y-4">
                                {messages.map((message, index) => (
                                    <div
                                        key={index}
                                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div className={`flex gap-3 max-w-[80%] ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                                                message.role === 'user' ? 'bg-blue-600' : 'bg-gradient-to-br from-purple-500 to-indigo-600'
                                            }`}>
                                                {message.role === 'user' ? (
                                                    <FiUser className="text-white text-lg" />
                                                ) : (
                                                    <BiBot className="text-white text-lg" />
                                                )}
                                            </div>
                                            <div className={`rounded-2xl px-4 py-3 ${
                                                message.role === 'user' 
                                                    ? 'bg-blue-600 text-white' 
                                                    : 'bg-gray-100 text-gray-800'
                                            }`}>
                                                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                                                    {message.content}
                                                </div>
                                                <div className={`text-xs mt-2 ${
                                                    message.role === 'user' ? 'text-blue-200' : 'text-gray-500'
                                                }`}>
                                                    {new Date(message.timestamp).toLocaleTimeString()}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {loading && (
                                    <div className="flex justify-start">
                                        <div className="flex gap-3 max-w-[80%]">
                                            <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br from-purple-500 to-indigo-600">
                                                <BiBot className="text-white text-lg" />
                                            </div>
                                            <div className="rounded-2xl px-4 py-3 bg-gray-100">
                                                <AiOutlineLoading3Quarters className="animate-spin text-blue-600 text-xl" />
                                            </div>
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input Section */}
                            <div className="border-t p-4 bg-gray-50">
                                <div className="flex gap-3">
                                    <textarea
                                        value={inputMessage}
                                        onChange={(e) => setInputMessage(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                        placeholder="Describe your symptoms..."
                                        className="flex-1 resize-none rounded-xl border-2 border-gray-200 px-4 py-3 focus:border-blue-500 focus:outline-none"
                                        rows="2"
                                        disabled={loading}
                                    />
                                    <button
                                        onClick={handleSendMessage}
                                        disabled={loading || !inputMessage.trim()}
                                        className="bg-blue-600 text-white px-6 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <FiSend className="text-xl" />
                                    </button>
                                </div>
                                <button
                                    onClick={handleStartNew}
                                    className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium"
                                >
                                    Start New Consultation
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Analysis & Recommendations Panel */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-4">
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Analysis Summary</h2>
                            
                            {analysis ? (
                                <div className="space-y-4">
                                    {/* Severity */}
                                    {analysis.severity && (
                                        <div className={`p-4 rounded-xl border-2 ${getSeverityColor(analysis.severity)}`}>
                                            <div className="text-xs font-semibold uppercase mb-1">Severity Level</div>
                                            <div className="text-lg font-bold">{analysis.severity}</div>
                                        </div>
                                    )}

                                    {/* Possible Conditions */}
                                    {analysis.possibleConditions && analysis.possibleConditions.length > 0 && (
                                        <div>
                                            <h3 className="font-semibold text-gray-700 mb-2">Possible Conditions</h3>
                                            <ul className="space-y-2">
                                                {analysis.possibleConditions.map((condition, idx) => (
                                                    <li key={idx} className="bg-blue-50 p-3 rounded-lg text-sm">
                                                        {condition}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* Recommended Specialists */}
                                    {analysis.specializations && analysis.specializations.length > 0 && (
                                        <div>
                                            <h3 className="font-semibold text-gray-700 mb-2">Recommended Specialists</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {analysis.specializations.map((spec, idx) => (
                                                    <span key={idx} className="badge badge-primary badge-lg">
                                                        {spec}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Red Flags */}
                                    {analysis.redFlags && analysis.redFlags.length > 0 && (
                                        <div className="bg-red-50 border-2 border-red-200 p-4 rounded-xl">
                                            <h3 className="font-semibold text-red-700 mb-2">⚠️ Warning Signs</h3>
                                            <ul className="space-y-1 text-sm text-red-600">
                                                {analysis.redFlags.map((flag, idx) => (
                                                    <li key={idx}>• {flag}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* Next Steps */}
                                    {analysis.nextSteps && analysis.nextSteps.length > 0 && (
                                        <div>
                                            <h3 className="font-semibold text-gray-700 mb-2">Recommended Next Steps</h3>
                                            <ul className="space-y-1 text-sm text-gray-600">
                                                {analysis.nextSteps.map((step, idx) => (
                                                    <li key={idx}>• {step}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-gray-400">
                                    <BiBot className="text-5xl mx-auto mb-3" />
                                    <p className="text-sm">Analysis will appear here after the consultation</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Recommended Doctors Section */}
                {showDoctors && recommendedDoctors.length > 0 && (
                    <div className="mt-8 bg-white rounded-2xl shadow-lg p-6">
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">Recommended Doctors</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {recommendedDoctors.map((doctor) => (
                                <div key={doctor.uid} className="border-2 border-gray-200 rounded-xl p-5 hover:shadow-lg transition-shadow">
                                    <div className="flex items-start gap-4 mb-4">
                                        <img
                                            src={getDoctorAvatar(doctor)}
                                            alt={doctor.name}
                                            className="w-16 h-16 rounded-full object-cover"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = getDoctorAvatar({ gender: doctor.gender });
                                            }}
                                        />
                                        <div className="flex-1">
                                            <h3 className="font-bold text-lg text-gray-800">{doctor.name}</h3>
                                            <p className="text-sm text-blue-600 font-medium">{doctor.speciality}</p>
                                            <p className="text-xs text-gray-500">{doctor.hospital}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-2 text-sm text-gray-600 mb-4">
                                        <p>📍 {doctor.location?.city || 'Location not specified'}</p>
                                        <p>💰 Fee: ৳{doctor.fee}</p>
                                        <p>⭐ Experience: {doctor.experience || 'N/A'}</p>
                                    </div>
                                    <button
                                        onClick={() => handleBookAppointment(doctor.uid)}
                                        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                                    >
                                        Book Appointment
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SymptomChecker;
