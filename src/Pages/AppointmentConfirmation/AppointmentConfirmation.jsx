import React from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { FaCheckCircle, FaCalendarAlt, FaClock, FaUserMd, FaHospital, FaMapMarkerAlt } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';

const AppointmentConfirmation = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const appointment = location.state?.appointment;

    // If no appointment data, redirect to home
    if (!appointment) {
        return (
            <div className='min-h-screen flex items-center justify-center'>
                <div className='text-center'>
                    <p className='text-lg mb-4'>No appointment data found.</p>
                    <Link to='/' className='btn btn-primary'>Go Home</Link>
                </div>
            </div>
        );
    }

    const { doctorName, clinicName, appointmentDate, timeSlot, reason, doctorUid } = appointment;

    return (
        <div className='min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8'>
            <div className='max-w-2xl mx-auto'>
                <div className='bg-white rounded-2xl shadow-lg p-8'>
                    {/* Success Icon */}
                    <div className='text-center mb-6'>
                        <FaCheckCircle className='text-green-500 text-6xl mx-auto mb-4' />
                        <h1 className='text-3xl font-extrabold text-gray-900 mb-2'>
                            Appointment Confirmed!
                        </h1>
                        <p className='text-gray-600'>
                            Your appointment has been successfully scheduled
                        </p>
                    </div>

                    {/* Confirmation Details */}
                    <div className='border-t border-b border-gray-200 py-6 mb-6'>
                        <div className='space-y-4'>
                            <div className='flex items-start gap-4'>
                                <FaUserMd className='text-blue-500 text-xl mt-1' />
                                <div>
                                    <p className='text-sm text-gray-500'>Doctor</p>
                                    <p className='text-lg font-semibold'>{doctorName}</p>
                                </div>
                            </div>

                            <div className='flex items-start gap-4'>
                                <FaHospital className='text-blue-500 text-xl mt-1' />
                                <div>
                                    <p className='text-sm text-gray-500'>Clinic/Hospital</p>
                                    <p className='text-lg font-semibold'>{clinicName}</p>
                                </div>
                            </div>

                            <div className='flex items-start gap-4'>
                                <FaCalendarAlt className='text-blue-500 text-xl mt-1' />
                                <div>
                                    <p className='text-sm text-gray-500'>Date</p>
                                    <p className='text-lg font-semibold'>
                                        {new Date(appointmentDate).toLocaleDateString('en-US', {
                                            weekday: 'long',
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </p>
                                </div>
                            </div>

                            <div className='flex items-start gap-4'>
                                <FaClock className='text-blue-500 text-xl mt-1' />
                                <div>
                                    <p className='text-sm text-gray-500'>Time Slot</p>
                                    <p className='text-lg font-semibold'>{timeSlot}</p>
                                </div>
                            </div>

                            {reason && (
                                <div className='flex items-start gap-4'>
                                    <FaMapMarkerAlt className='text-blue-500 text-xl mt-1' />
                                    <div>
                                        <p className='text-sm text-gray-500'>Reason/Symptoms</p>
                                        <p className='text-lg font-semibold'>{reason}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Important Information */}
                    <div className='bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6'>
                        <h3 className='font-semibold text-blue-900 mb-2'>Important Information</h3>
                        <ul className='text-sm text-blue-800 space-y-1 list-disc list-inside'>
                            <li>You will receive an email confirmation shortly</li>
                            <li>Please arrive 10 minutes before your scheduled time</li>
                            <li>You can reschedule or cancel your appointment from "My Appointments"</li>
                            <li>If you have any questions, please contact the clinic directly</li>
                        </ul>
                    </div>

                    {/* Action Buttons */}
                    <div className='flex flex-col sm:flex-row gap-3'>
                        <button
                            onClick={() => navigate('/my-bookings')}
                            className='flex-1 btn bg-[#176AE5] text-white font-bold text-lg rounded-full py-3 hover:bg-[#1354b8] transition'
                        >
                            View My Appointments
                        </button>
                        <button
                            onClick={() => navigate(`/doctorDetails/${doctorUid}`)}
                            className='flex-1 btn btn-outline border-[#176AE5] text-[#176AE5] font-bold text-lg rounded-full py-3 hover:bg-[#176AE5] hover:text-white transition'
                        >
                            Doctor Profile
                        </button>
                        <button
                            onClick={() => navigate('/')}
                            className='flex-1 btn btn-ghost font-bold text-lg rounded-full py-3'
                        >
                            Back to Home
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AppointmentConfirmation;
