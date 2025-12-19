
import React from 'react';
import { PiTrademarkRegisteredLight } from 'react-icons/pi';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import AvailableDay from '../../Components/AvailableDay/AvailableDay';
import { MdErrorOutline, MdStar, MdStarBorder } from 'react-icons/md';
import { ToastContainer, toast } from 'react-toastify';
import { useAuth } from '../../contexts/AuthContext';
import { getDoctorAvatar } from '../../utils/doctorAvatar';

const DoctorDetails = () => {
    const navigate = useNavigate();
    const { uid } = useParams();
    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [date, setDate] = useState('');
    const [timeSlot, setTimeSlot] = useState('');
    const [reason, setReason] = useState('');
    const [reviews, setReviews] = useState([]);
    const [averageRating, setAverageRating] = useState({ average: 0, count: 0 });
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [reviewForm, setReviewForm] = useState({
        communication: 0,
        timeManagement: 0,
        treatmentQuality: 0,
        comment: ''
    });
    const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
    const [bookedSlots, setBookedSlots] = useState([]);
    const { user } = useAuth();

    useEffect(() => {
        async function load() {
            try {
                setLoading(true);
                const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/doctors/${uid}`);
                if (!res.ok) {
                    const errorData = await res.json().catch(() => ({}));
                    throw new Error(errorData.error || `Failed to load doctor: ${res.status} ${res.statusText}`);
                }
                const data = await res.json();
                if (!data || !data.uid) {
                    throw new Error('Doctor not found');
                }
                setDoctor(data);
                
                // Load reviews
                const reviewsRes = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/reviews/${uid}`);
                if (reviewsRes.ok) {
                    const reviewsData = await reviewsRes.json();
                    setReviews(reviewsData);
                }
                
                // Load average rating
                const avgRes = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/reviews/${uid}/average`);
                if (avgRes.ok) {
                    const avgData = await avgRes.json();
                    setAverageRating(avgData);
                }
            } catch (e) {
                const errorMessage = e.message || 'Failed to load doctor details';
                setError(errorMessage);
                console.error('Error loading doctor:', e);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [uid]);

    // Generate time slots based on doctor's consultation hours
    useEffect(() => {
        if (!doctor?.consultationHours) return;
        
        const generateTimeSlots = () => {
            const slots = [];
            const start = doctor.consultationHours?.start || '09:00';
            const end = doctor.consultationHours?.end || '17:00';
            
            // Parse start and end times (handle both 24h and 12h formats)
            const parseTime = (timeStr) => {
                let hours = 9, minutes = 0;
                if (timeStr.includes('AM') || timeStr.includes('PM')) {
                    const parts = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
                    if (parts) {
                        hours = parseInt(parts[1]);
                        minutes = parseInt(parts[2]);
                        if (parts[3].toUpperCase() === 'PM' && hours !== 12) hours += 12;
                        if (parts[3].toUpperCase() === 'AM' && hours === 12) hours = 0;
                    }
                } else {
                    const parts = timeStr.split(':');
                    hours = parseInt(parts[0]) || 9;
                    minutes = parseInt(parts[1]) || 0;
                }
                return { hours, minutes };
            };

            const startTime = parseTime(start);
            const endTime = parseTime(end);
            
            // Generate 30-minute slots
            let currentHour = startTime.hours;
            let currentMin = startTime.minutes;
            
            while (currentHour < endTime.hours || (currentHour === endTime.hours && currentMin < endTime.minutes)) {
                const hour12 = currentHour > 12 ? currentHour - 12 : (currentHour === 0 ? 12 : currentHour);
                const ampm = currentHour >= 12 ? 'PM' : 'AM';
                const slot = `${hour12.toString().padStart(2, '0')}:${currentMin.toString().padStart(2, '0')} ${ampm}`;
                slots.push(slot);
                
                currentMin += 30;
                if (currentMin >= 60) {
                    currentMin = 0;
                    currentHour++;
                }
            }
            
            setAvailableTimeSlots(slots);
        };

        generateTimeSlots();
    }, [doctor?.consultationHours]);

    // Fetch booked slots for selected date
    useEffect(() => {
        if (!date || !doctor?.uid) return;
        
        const fetchBookedSlots = async () => {
            try {
                const selectedDate = new Date(date);
                const startOfDay = new Date(selectedDate);
                startOfDay.setHours(0, 0, 0, 0);
                const endOfDay = new Date(selectedDate);
                endOfDay.setHours(23, 59, 59, 999);
                
                const res = await fetch(
                    `${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/doctor/${doctor.uid}/appointments?start=${startOfDay.toISOString()}&end=${endOfDay.toISOString()}`
                );
                if (res.ok) {
                    const appointments = await res.json();
                    const booked = appointments
                        .filter(apt => apt.status !== 'cancelled')
                        .map(apt => apt.timeSlot);
                    setBookedSlots(booked);
                }
            } catch (error) {
                console.error('Error fetching booked slots:', error);
            }
        };

        fetchBookedSlots();
    }, [date, doctor?.uid]);

    if (loading) {
        return (
            <div className='w-4/5 mx-auto min-h-screen flex items-center justify-center'>
                <div className='text-center'>
                    <div className='animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4'></div>
                    <p>Loading doctor details...</p>
                </div>
            </div>
        );
    }
    
    if (error) {
        return (
            <div className='w-4/5 mx-auto min-h-screen flex items-center justify-center'>
                <div className='text-center bg-white rounded-lg shadow-lg p-8 max-w-md'>
                    <h2 className='text-2xl font-bold text-red-600 mb-4'>Error Loading Doctor</h2>
                    <p className='text-gray-700 mb-6'>{error}</p>
                    <button
                        onClick={() => navigate('/')}
                        className='btn bg-[#176AE5] text-white'
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }
    
    if (!doctor) {
        return (
            <div className='w-4/5 mx-auto min-h-screen flex items-center justify-center'>
                <div className='text-center bg-white rounded-lg shadow-lg p-8 max-w-md'>
                    <h2 className='text-2xl font-bold mb-4'>Doctor Not Found</h2>
                    <p className='text-gray-700 mb-6'>The doctor you're looking for doesn't exist or has been removed.</p>
                    <button
                        onClick={() => navigate('/')}
                        className='btn bg-[#176AE5] text-white'
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    const { name, education, speciality, hospital, available_days, fee, registration_number, consultationHours, blockedDates } = doctor;
    const avatar = getDoctorAvatar(doctor);

    const today = new Date().toLocaleString('en-US', { weekday: 'long' });
    const isAvailableToday = available_days.includes(today);

    // Check if date is blocked
    const isDateBlocked = (checkDate) => {
        if (!checkDate || !blockedDates || blockedDates.length === 0) return false;
        const check = new Date(checkDate).toDateString();
        return blockedDates.some(blocked => new Date(blocked).toDateString() === check);
    };

    // Check if selected date is available
    const isSelectedDateAvailable = () => {
        if (!date) return false;
        const selectedDate = new Date(date);
        const selectedDay = selectedDate.toLocaleString('en-US', { weekday: 'long' });
        
        // Check if selected date is blocked
        if (isDateBlocked(date)) return false;
        
        // Check if selected date is in the past
        const todayDate = new Date();
        todayDate.setHours(0, 0, 0, 0);
        if (selectedDate < todayDate) return false;
        
        // Check if selected day is in doctor's available days
        return available_days.includes(selectedDay);
    };

    // Get available slots (exclude booked ones)
    const getAvailableSlots = () => {
        if (!date || !isSelectedDateAvailable()) return [];
        return availableTimeSlots.filter(slot => !bookedSlots.includes(slot));
    };

    const timeSlots = getAvailableSlots();
    const canBookAppointment = isSelectedDateAvailable() && date && timeSlot && timeSlots.length > 0;

    const handleDoctorAppointment = async () => {
        try {
            if (!user?.uid) return toast.error('Please login to book an appointment');
            if (!date || !timeSlot) return toast.error('Please select date and time');
            if (!isSelectedDateAvailable()) return toast.error('Please select a valid available date');
            if (!canBookAppointment) return toast.error('Please select an available date and time slot');
            
            const payload = {
                patientUid: user.uid,
                patientEmail: user.email,
                doctorUid: doctor.uid,
                doctorName: doctor.name,
                clinicName: doctor.hospital,
                appointmentDate: new Date(date).toISOString(),
                timeSlot,
                reason,
            };
            const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/appointments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error('Failed to create appointment');
            const appointmentData = await res.json();
            toast.success(`Your appointment request with ${name} was sent.`);
            setTimeout(() => navigate(`/appointment-confirmation?appointmentId=${appointmentData._id}`, { 
                state: { 
                    appointment: {
                        ...appointmentData,
                        doctorName: name
                    }
                } 
            }), 1000);
        } catch (e) {
            toast.error(e.message);
        }
    }

    const handleSubmitReview = async () => {
        try {
            if (!user?.uid) return toast.error('Please login to submit a review');
            if (!reviewForm.communication || !reviewForm.timeManagement || !reviewForm.treatmentQuality) {
                return toast.error('Please provide ratings for all categories');
            }
            const payload = {
                doctorUid: doctor.uid,
                patientUid: user.uid,
                ratings: {
                    communication: reviewForm.communication,
                    timeManagement: reviewForm.timeManagement,
                    treatmentQuality: reviewForm.treatmentQuality
                },
                comment: reviewForm.comment
            };
            const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/reviews`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error('Failed to submit review');
            toast.success('Review submitted successfully!');
            setShowReviewForm(false);
            setReviewForm({ communication: 0, timeManagement: 0, treatmentQuality: 0, comment: '' });
            // Reload reviews
            const reviewsRes = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/reviews/${uid}`);
            if (reviewsRes.ok) setReviews(await reviewsRes.json());
            const avgRes = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/reviews/${uid}/average`);
            if (avgRes.ok) setAverageRating(await avgRes.json());
        } catch (e) {
            toast.error(e.message);
        }
    }

    const renderStars = (rating, interactive = false, onRatingChange = null, category = '') => {
        return (
            <div className='flex gap-1'>
                {[1, 2, 3, 4, 5].map(star => (
                    <span
                        key={star}
                        onClick={() => interactive && onRatingChange && onRatingChange(category, star)}
                        className={interactive ? 'cursor-pointer' : ''}
                    >
                        {star <= rating ? (
                            <MdStar className='text-yellow-400 text-xl' />
                        ) : (
                            <MdStarBorder className='text-gray-300 text-xl' />
                        )}
                    </span>
                ))}
            </div>
        );
    };

    return (
        <div className='w-4/5 mx-auto mb-[78px]'>
            <ToastContainer />
            {/* profile details */}
            <div className='bg-white rounded-2xl mb-8'>
                <h1 className='text-center font-extrabold text-xl lg:text-[32px] pt-[40px] pb-2'>Doctor’s Profile Details</h1>
                <p className='text-center font-medium opacity-70 pb-[40px]'>Healing with Trust, Serving with Care.</p>
            </div>
            {/* doctors details */}
            <div className="hero bg-white rounded-3xl mb-6 ">
                <div className="hero-content flex flex-col lg:flex-row lg:items-stretch justify-between lg:justify-start lg:mx-[56px] gap-3 lg:gap-6 lg:py-[56px]">
                    {/* image container */}
                    <div className="lg:w-1/3 lg:h-auto flex">
                        <img
                            src={avatar}
                            alt="Doctor Image"
                            className="rounded-3xl shadow-sm w-full object-cover lg:h-full"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = getDoctorAvatar({ gender: doctor.gender });
                            }}
                        />
                    </div>
                    {/* content container */}
                    <div className='w-11/12 lg:w-2/3 flex justify-center flex-col text-center md:text-start lg:h-full '>
                        <h1 className=" text-3xl md:text-[32px] font-extrabold mb-2">{name}</h1>
                        <p className='font-medium text-[18px] opacity-60'>{education}</p>
                        <p className='font-medium text-[18px] opacity-60'>{speciality}</p>
                        <div className='my-2 '>
                            <p className='font-medium text-[20px] opacity-50'>Working at</p>
                            <p className='font-bold text-[20px]'>{hospital}</p>
                        </div>
                        <div className=' border-b-2 border-dashed border-black/20 w-full my-3'></div>
                        <p className='flex gap-2 font-medium text-16px md:text-[18px] opacity-70  items-center'><PiTrademarkRegisteredLight size={30} />Reg No: {registration_number}</p>
                        <div className=' border-b-2 border-dashed border-black/20 w-full my-4'></div>
                        <div className='flex flex-col md:flex-row gap-2 items-center mb-3'>
                            <span className='font-bold'>Availability:</span>
                            {
                                available_days.map((availableDay, index) => <AvailableDay key={index} availableDay={availableDay}></AvailableDay>)
                            }
                        </div>
                        <p className='lg:flex lg:items-center'>
                            <span className='font-extrabold mr-2'>Consultation Fee: </span><span className='font-extrabold text-[#176AE5] mr-1'>Taka : {fee}</span> <span className='font-medium opacity-70 mr-1'> (incl. Vat) </span> <span className='font-medium text-[#176AE5]'>Per consultation</span>
                        </p>
                        {/* Ratings Display */}
                        {averageRating.count > 0 && (
                            <div className='mt-4'>
                                <div className='flex items-center gap-2'>
                                    <span className='font-bold text-xl'>{averageRating.average}</span>
                                    {renderStars(Math.round(averageRating.average))}
                                    <span className='text-sm opacity-70'>({averageRating.count} review{averageRating.count !== 1 ? 's' : ''})</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {/* book appointment */}
            <div className=' bg-white rounded-2xl'>
                <h1 className='text-center pt-8 font-extrabold text-2xl'>Book an Appointment</h1>
                <div className='w-11/12 mx-auto'>
                    <div className=' border-b-2 border-dashed border-black/20 w-full my-4'></div>
                    <div className='flex justify-between items-center'>
                        <h3 className='font-bold text-[18px]'>Availability</h3>
                        <p className={`badge font-medium text-[12px] md:text-[14px] rounded-4xl px-1 py-[14px] lg:px-3 ${isAvailableToday ? "text-[#09982F] bg-[#09982F]/10 border-[#09982F]/20" : "text-[#982F09] bg-[#982F09]/10 border-[#982F09]/20"}`}>
                            {isAvailableToday ? 'Doctor Available Today' : 'Doctor Not Available Today'}
                        </p>
                    </div>
                    <div className=' border-b-2 border-black/20 w-full my-4'></div>
                    <div className=' '>
                        <p className='font-medium flex flex-col text-center justify-center items-center gap-2 bg-blue-50 px-1 py-2 rounded-3xl text-blue-700 md:flex-row'><MdErrorOutline size={20}></MdErrorOutline>
                            You can book appointments in advance. Please select a date when the doctor is available ({available_days.join(', ')}).
                        </p>
                    </div>
                    <div className='w-full md:w-11/12 mx-auto mt-[36px] pb-[56px]'>
                        <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-4'>
                            <div>
                                <label className='block text-sm font-medium mb-1'>Date</label>
                                <input 
                                    type='date' 
                                    className='input input-bordered w-full' 
                                    value={date} 
                                    onChange={(e) => setDate(e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                />
                                {date && (
                                    <>
                                        {isDateBlocked(date) && (
                                            <p className='text-xs text-red-500 mt-1'>This date is blocked by the doctor</p>
                                        )}
                                        {!isDateBlocked(date) && !isSelectedDateAvailable() && (
                                            <p className='text-xs text-red-500 mt-1'>
                                                Doctor is not available on {date ? new Date(date).toLocaleDateString('en-US', { weekday: 'long' }) : ''}. Available days: {available_days.join(', ')}
                                            </p>
                                        )}
                                        {!isDateBlocked(date) && isSelectedDateAvailable() && (
                                            <p className='text-xs text-green-600 mt-1'>✓ Doctor is available on this date</p>
                                        )}
                                    </>
                                )}
                            </div>
                            <div>
                                <label className='block text-sm font-medium mb-1'>Time Slot</label>
                                <select 
                                    className='select select-bordered w-full' 
                                    value={timeSlot} 
                                    onChange={(e) => setTimeSlot(e.target.value)}
                                    disabled={!date || !isSelectedDateAvailable() || timeSlots.length === 0}
                                >
                                    <option value=''>Select a time</option>
                                    {!date || !isSelectedDateAvailable() ? (
                                        <option disabled>Please select an available date first</option>
                                    ) : timeSlots.length === 0 ? (
                                        <option disabled>No available slots</option>
                                    ) : (
                                        timeSlots.map(ts => (
                                            <option key={ts} value={ts}>
                                                {ts}
                                            </option>
                                        ))
                                    )}
                                </select>
                                {date && isSelectedDateAvailable() && timeSlots.length === 0 && (
                                    <p className='text-xs text-gray-500 mt-1'>All slots are booked for this date</p>
                                )}
                            </div>
                            <div className='md:col-span-1'>
                                <label className='block text-sm font-medium mb-1'>Reason/Symptoms</label>
                                <input type='text' className='input input-bordered w-full' value={reason} onChange={(e) => setReason(e.target.value)} placeholder='e.g. chest pain, follow-up' />
                            </div>
                        </div>
                        <button onClick={handleDoctorAppointment}
                            disabled={!canBookAppointment}
                            className={`btn btn-outline py-6 w-full btn-primary rounded-4xl text-[18px] md:text-[20px] font-bold 
                          ${canBookAppointment ?
                                    'text-white bg-[#176AE5] hover:border-2 hover:border-[#176AE5] hover:bg-white hover:text-[#176AE5]' :
                                    "opacity-50 cursor-not-allowed"} `}>
                            {canBookAppointment ? 'Book Appointment Now' : 'Select Available Date & Time'}
                        </button>
                    </div>
                </div>
            </div>
            
            {/* Reviews Section */}
            <div className='bg-white rounded-2xl p-6 mt-6'>
                <div className='flex justify-between items-center mb-4'>
                    <h2 className='text-2xl font-bold'>Reviews & Ratings</h2>
                    {user && !reviews.some(r => r.patientUid === user.uid) && (
                        <button 
                            onClick={() => setShowReviewForm(!showReviewForm)}
                            className='btn btn-primary btn-sm'
                        >
                            {showReviewForm ? 'Cancel' : 'Write a Review'}
                        </button>
                    )}
                </div>
                
                {/* Review Form */}
                {showReviewForm && user && (
                    <div className='bg-gray-50 rounded-lg p-6 mb-6'>
                        <h3 className='font-bold mb-4'>Submit Your Review</h3>
                        <div className='space-y-4'>
                            <div>
                                <label className='label'>Communication</label>
                                {renderStars(reviewForm.communication, true, (cat, rating) => 
                                    setReviewForm(prev => ({ ...prev, communication: rating }))
                                )}
                            </div>
                            <div>
                                <label className='label'>Time Management</label>
                                {renderStars(reviewForm.timeManagement, true, (cat, rating) => 
                                    setReviewForm(prev => ({ ...prev, timeManagement: rating }))
                                )}
                            </div>
                            <div>
                                <label className='label'>Treatment Quality</label>
                                {renderStars(reviewForm.treatmentQuality, true, (cat, rating) => 
                                    setReviewForm(prev => ({ ...prev, treatmentQuality: rating }))
                                )}
                            </div>
                            <div>
                                <label className='label'>Comment (Optional)</label>
                                <textarea
                                    className='textarea textarea-bordered w-full'
                                    value={reviewForm.comment}
                                    onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                                    placeholder='Share your experience...'
                                    rows={3}
                                />
                            </div>
                            <button onClick={handleSubmitReview} className='btn btn-primary'>
                                Submit Review
                            </button>
                        </div>
                    </div>
                )}
                
                {/* Reviews List */}
                {reviews.length === 0 ? (
                    <p className='text-center py-8 opacity-70'>No reviews yet. Be the first to review!</p>
                ) : (
                    <div className='space-y-4'>
                        {reviews.map(review => {
                            const avgReviewRating = (review.ratings.communication + review.ratings.timeManagement + review.ratings.treatmentQuality) / 3;
                            return (
                                <div key={review._id} className='border rounded-lg p-4'>
                                    <div className='flex items-start justify-between mb-2'>
                                        <div>
                                            <div className='flex items-center gap-2'>
                                                {renderStars(Math.round(avgReviewRating))}
                                                <span className='font-bold'>{avgReviewRating.toFixed(1)}</span>
                                            </div>
                                            <p className='text-sm opacity-70 mt-1'>
                                                {new Date(review.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    {review.comment && (
                                        <p className='mt-2'>{review.comment}</p>
                                    )}
                                    <div className='mt-3 text-sm opacity-70'>
                                        <div>Communication: {renderStars(review.ratings.communication)}</div>
                                        <div>Time Management: {renderStars(review.ratings.timeManagement)}</div>
                                        <div>Treatment Quality: {renderStars(review.ratings.treatmentQuality)}</div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DoctorDetails;
