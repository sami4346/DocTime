import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiActivity, FiArrowRight } from 'react-icons/fi';
import { BiBot } from 'react-icons/bi';

const SymptomCheckerPromo = () => {
    const navigate = useNavigate();

    return (
        <div className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 opacity-10">
                <BiBot className="text-white text-[200px]" />
            </div>
            
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                {/* Left content */}
                <div className="flex-1 text-white">
                    <div className="flex items-center gap-3 mb-4">
                        <FiActivity className="text-4xl" />
                        <span className="badge badge-lg bg-white text-blue-600 font-bold">NEW FEATURE</span>
                    </div>
                    
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">
                        AI-Powered Health Assistant
                    </h2>
                    
                    <p className="text-lg md:text-xl mb-6 text-blue-100">
                        Not sure which doctor to see? Let our AI analyze your symptoms and recommend the right specialist for you.
                    </p>
                    
                    <div className="flex flex-wrap gap-4 mb-6">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                            <span className="text-sm">Instant Analysis</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                            <span className="text-sm">Smart Recommendations</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                            <span className="text-sm">Free to Use</span>
                        </div>
                    </div>
                    
                    <button
                        onClick={() => navigate('/symptom-checker')}
                        className="btn btn-lg bg-white text-blue-600 border-none hover:bg-blue-50 hover:scale-105 transition-all duration-300 shadow-xl"
                    >
                        Try AI Health Check
                        <FiArrowRight className="text-xl" />
                    </button>
                </div>
                
                {/* Right visual */}
                <div className="flex-shrink-0">
                    <div className="relative">
                        {/* Decorative circles */}
                        <div className="absolute -top-4 -left-4 w-24 h-24 bg-blue-400 rounded-full opacity-30 animate-pulse"></div>
                        <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-indigo-400 rounded-full opacity-20 animate-pulse delay-75"></div>
                        
                        {/* Main icon */}
                        <div className="relative bg-white/10 backdrop-blur-sm p-8 rounded-3xl border-2 border-white/20">
                            <BiBot className="text-white text-8xl" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SymptomCheckerPromo;
