import { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link, useSearchParams } from 'react-router-dom';
import { FaCheckCircle, FaCalendarAlt, FaClock, FaUserMd, FaHospital, FaMapMarkerAlt } from 'react-icons/fa';

const AppointmentConfirmation = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const [appointment, setAppointment] = useState(location.state?.appointment || null);
    const [loading, setLoading] = useState(!location.state?.appointment);
    const [error, setError] = useState('');

    useEffect(() => {
        const appointmentId = searchParams.get('appointmentId');
        if (appointment || !appointmentId) {
            setLoading(false);
            return;
        }

        const loadAppointment = async () => {
            try {
                setLoading(true);
                const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/appointments/${appointmentId}`);
                if (!res.ok) {
                    const body = await res.json().catch(() => ({}));
                    throw new Error(body.error || 'Appointment not found');
                }
                const data = await res.json();
                setAppointment(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadAppointment();
    }, [appointment, searchParams]);

    if (loading) {
        return (
            <div className='min-h-screen flex items-center justify-center'>
                <div className='text-center'>
                    <div className='animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500 mx-auto'></div>
                    <p className='text-lg mt-4'>Loading appointment details...</p>
                </div>
            </div>
        );
    }

    if (!appointment) {
        return (
            <div className='min-h-screen flex items-center justify-center'>
                <div className='text-center'>
                    <p className='text-lg mb-4'>{error || 'No appointment data found.'}</p>
                    <Link to='/' className='btn btn-primary'>Go Home</Link>
                </div>
            </div>
        );
    }

    const { doctorName, clinicName, appointmentDate, timeSlot, reason, doctorUid, status } = appointment;
    const statusTitle = status === 'accepted'
        ? 'Appointment Confirmed!'
        : status === 'cancelled'
            ? 'Appointment Cancelled'
            : status === 'completed'
                ? 'Appointment Completed'
                : 'Appointment Request Sent';
    const statusMessage = status === 'accepted'
        ? 'Your appointment has been confirmed by the doctor.'
        : status === 'cancelled'
            ? 'This appointment was cancelled.'
            : status === 'completed'
                ? 'This appointment has been completed.'
                : 'Your request was sent and is pending doctor approval.';
    const showArrivalNote = status === 'accepted';

    return (
        <div className='min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8'>
            <div className='max-w-2xl mx-auto'>
                <div className='bg-white rounded-2xl shadow-lg p-8'>
                    {/* Success Icon */}
                    <div className='text-center mb-6'>
                        <FaCheckCircle className='text-green-500 text-6xl mx-auto mb-4' />
                        <h1 className='text-3xl font-extrabold text-gray-900 mb-2'>
                            {statusTitle}
                        </h1>
                        <p className='text-gray-600'>
                            {statusMessage}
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
                            <li>You will receive email updates about status changes</li>
                            {showArrivalNote && <li>Please arrive 10 minutes before your scheduled time</li>}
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
