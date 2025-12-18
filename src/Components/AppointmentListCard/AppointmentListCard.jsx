import React, { useEffect, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';

const AppointmentListCard = ({ appointment, onCancel, onReschedule, onUpdate }) => {
    const { _id, doctorUid, doctorName, clinicName, timeSlot, appointmentDate, status, reason, prescriptions, labReports, notes, diagnosis } = appointment;
    const [showRescheduleForm, setShowRescheduleForm] = useState(false);
    const [showDetails, setShowDetails] = useState(false);
    const [rescheduleDate, setRescheduleDate] = useState('');
    const [rescheduleTime, setRescheduleTime] = useState('');
    const [doctor, setDoctor] = useState(null);
    const [bookedSlots, setBookedSlots] = useState([]);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
    const downloadFile = (file) => {
        try {
            const byteCharacters = atob(file.data);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: file.mimetype || 'application/octet-stream' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = file.filename || 'file';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (e) {
            // Fallback: open in new tab if download fails
            window.open(`data:${file.mimetype};base64,${file.data}`, '_blank');
        }
    };

    const generateSlots = (hours) => {
        const start = hours?.start || '09:00';
        const end = hours?.end || '17:00';
        const parseTime = (timeStr) => {
            let h = 9, m = 0;
            if (timeStr.includes('AM') || timeStr.includes('PM')) {
                const parts = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
                if (parts) {
                    h = parseInt(parts[1], 10);
                    m = parseInt(parts[2], 10);
                    if (parts[3].toUpperCase() === 'PM' && h !== 12) h += 12;
                    if (parts[3].toUpperCase() === 'AM' && h === 12) h = 0;
                }
            } else {
                const parts = timeStr.split(':');
                h = parseInt(parts[0], 10) || 9;
                m = parseInt(parts[1], 10) || 0;
            }
            return { h, m };
        };
        const s = parseTime(start);
        const e = parseTime(end);
        const slots = [];
        let ch = s.h, cm = s.m;
        while (ch < e.h || (ch === e.h && cm < e.m)) {
            const hr12 = ch === 0 ? 12 : (ch > 12 ? ch - 12 : ch);
            const ampm = ch >= 12 ? 'PM' : 'AM';
            slots.push(`${hr12.toString().padStart(2, '0')}:${cm.toString().padStart(2, '0')} ${ampm}`);
            cm += 30;
            if (cm >= 60) { cm = 0; ch += 1; }
        }
        return slots;
    };

    const isDateBlocked = (d) => {
        if (!d || !doctor?.blockedDates?.length) return false;
        const target = new Date(d).toDateString();
        return doctor.blockedDates.some(b => new Date(b).toDateString() === target);
    };

    const isDateAvailable = (d) => {
        if (!d || !doctor) return false;
        const target = new Date(d);
        const dayName = target.toLocaleString('en-US', { weekday: 'long' });
        const today = new Date(); today.setHours(0,0,0,0);
        if (target < today) return false;
        if (isDateBlocked(d)) return false;
        return doctor.available_days?.includes(dayName);
    };

    const loadDoctor = async () => {
        if (doctor || !doctorUid) return;
        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/doctors/${doctorUid}`);
            if (res.ok) {
                const data = await res.json();
                setDoctor(data);
                setAvailableTimeSlots(generateSlots(data.consultationHours));
            }
        } catch (e) {
            console.error('Failed to load doctor for reschedule', e);
        }
    };

    useEffect(() => {
        if (showRescheduleForm) {
            loadDoctor();
        }
    }, [showRescheduleForm]);

    useEffect(() => {
        const fetchBooked = async () => {
            if (!doctorUid || !rescheduleDate || !isDateAvailable(rescheduleDate)) {
                setBookedSlots([]);
                return;
            }
            setLoadingSlots(true);
            try {
                const start = new Date(rescheduleDate); start.setHours(0,0,0,0);
                const end = new Date(rescheduleDate); end.setHours(23,59,59,999);
                const qs = new URLSearchParams({ start: start.toISOString(), end: end.toISOString() }).toString();
                const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/doctor/${doctorUid}/appointments?${qs}`);
                if (res.ok) {
                    const appts = await res.json();
                    setBookedSlots(appts.filter(a => a.status !== 'cancelled').map(a => a.timeSlot));
                }
            } catch (e) {
                console.error('Failed to load booked slots', e);
            } finally {
                setLoadingSlots(false);
            }
        };
        fetchBooked();
    }, [doctorUid, rescheduleDate]);

    const availableSlots = rescheduleDate && isDateAvailable(rescheduleDate)
        ? availableTimeSlots.filter(ts => !bookedSlots.includes(ts))
        : [];

    const handleCancelAppointment = (id) => {
        if (window.confirm('Are you sure you want to cancel this appointment?')) {
            onCancel(id);
        }
    }

    const handleReschedule = async () => {
        if (!rescheduleDate || !rescheduleTime) {
            toast.error('Please select both date and time');
            return;
        }
        if (doctor && !isDateAvailable(rescheduleDate)) {
            toast.error('Selected date is not available for this doctor');
            return;
        }
        if (availableSlots.length === 0) {
            toast.error('No available slots for selected date');
            return;
        }
        if (onReschedule) {
            try {
                await onReschedule(_id, rescheduleDate, rescheduleTime);
                setShowRescheduleForm(false);
                setRescheduleDate('');
                setRescheduleTime('');
            } catch (error) {
                toast.error('Failed to reschedule appointment');
            }
        }
    }

    const getStatusBadge = (status) => {
        const statusMap = {
            'pending': { text: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
            'accepted': { text: 'Accepted', color: 'bg-blue-100 text-blue-800' },
            'completed': { text: 'Completed', color: 'bg-green-100 text-green-800' },
            'cancelled': { text: 'Cancelled', color: 'bg-red-100 text-red-800' }
        };
        const statusInfo = statusMap[status] || { text: status, color: 'bg-gray-100 text-gray-800' };
        return (
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusInfo.color}`}>
                {statusInfo.text}
            </span>
        );
    }

    const isUpcoming = new Date(appointmentDate) > new Date();
    const isPast = new Date(appointmentDate) < new Date();

    return (
        <div className='flex flex-col mb-8 bg-white rounded-3xl shadow-sm'>
            <ToastContainer />
            <div className='p-8'>
                <div className='flex flex-col gap-3 md:flex-row text-center lg:text-start justify-between items-center'>
                    <div className='flex flex-col gap-3'>
                        <h3 className='font-bold text-[20px]'>{doctorName}</h3>
                        <p className='font-medium text-[14px] md:text-18px opacity-60'>{clinicName}</p>
                        {reason && <p className='text-sm opacity-70'>Reason: {reason}</p>}
                    </div>
                    <div className='flex flex-col items-center md:items-end gap-2'>
                        <p className='font-medium text-[14px] md:text-18px opacity-60'>
                            {new Date(appointmentDate).toLocaleDateString('en-US', { 
                                weekday: 'long', 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric' 
                            })} at {timeSlot}
                        </p>
                        {getStatusBadge(status)}
                        <div className='text-xs opacity-60'>
                            {isUpcoming && !['cancelled', 'completed'].includes(status) && 'Upcoming'}
                            {isPast && status === 'completed' && 'Past'}
                            {isPast && status !== 'completed' && status !== 'cancelled' && 'Past (Not Completed)'}
                        </div>
                    </div>
                </div>
                
                {/* Additional Details */}
                {(prescriptions?.length > 0 || labReports?.length > 0 || notes || diagnosis) && (
                    <div className='mt-4'>
                        <button 
                            onClick={() => setShowDetails(!showDetails)}
                            className='text-sm text-blue-600 hover:underline'
                        >
                            {showDetails ? 'Hide Details' : 'Show Details'}
                        </button>
                        {showDetails && (
                            <div className='mt-2 p-4 bg-gray-50 rounded-lg space-y-3'>
                                {notes && (
                                    <div>
                                        <p className='font-semibold text-sm'>Consultation Notes:</p>
                                        <p className='text-sm'>{notes}</p>
                                    </div>
                                )}
                                {diagnosis && (
                                    <div>
                                        <p className='font-semibold text-sm'>Diagnosis:</p>
                                        <p className='text-sm'>{diagnosis}</p>
                                    </div>
                                )}
                                {prescriptions?.length > 0 && (
                                    <div>
                                        <p className='font-semibold text-sm mb-2'>Prescriptions:</p>
                                        <div className='flex flex-wrap gap-2'>
                                            {prescriptions.map((file, idx) => (
                                                file.mimetype.startsWith('image/') ? (
                                                    <img 
                                                        key={idx} 
                                                        src={`data:${file.mimetype};base64,${file.data}`} 
                                                        alt={file.filename} 
                                                        className='w-24 h-24 object-cover border rounded cursor-pointer'
                                                        onClick={() => downloadFile(file)}
                                                    />
                                                ) : (
                                                    <button 
                                                        key={idx} 
                                                        type='button'
                                                        onClick={() => downloadFile(file)}
                                                        className='btn btn-xs btn-outline'
                                                    >
                                                        {file.filename || 'Download file'}
                                                    </button>
                                                )
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {labReports?.length > 0 && (
                                    <div>
                                        <p className='font-semibold text-sm mb-2'>Lab Reports:</p>
                                        <div className='flex flex-wrap gap-2'>
                                            {labReports.map((file, idx) => (
                                                file.mimetype.startsWith('image/') ? (
                                                    <img 
                                                        key={idx} 
                                                        src={`data:${file.mimetype};base64,${file.data}`} 
                                                        alt={file.filename} 
                                                        className='w-24 h-24 object-cover border rounded cursor-pointer'
                                                        onClick={() => downloadFile(file)}
                                                    />
                                                ) : (
                                                    <button 
                                                        key={idx} 
                                                        type='button'
                                                        onClick={() => downloadFile(file)}
                                                        className='btn btn-xs btn-outline'
                                                    >
                                                        {file.filename || 'Download file'}
                                                    </button>
                                                )
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* Reschedule Form */}
                {showRescheduleForm && (
                    <div className='mb-4 p-4 bg-gray-50 rounded-lg'>
                        <h4 className='font-semibold mb-3'>Reschedule Appointment</h4>
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                            <div>
                                <label className='block text-sm font-medium mb-1'>New Date</label>
                                <input 
                                    type='date' 
                                    className='input input-bordered w-full' 
                                    value={rescheduleDate} 
                                    onChange={(e) => setRescheduleDate(e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                />
                                {doctor && rescheduleDate && !isDateAvailable(rescheduleDate) && (
                                    <p className='text-xs text-red-500 mt-1'>Doctor unavailable for selected date. Available: {doctor.available_days?.join(', ') || 'N/A'}</p>
                                )}
                                {doctor && rescheduleDate && isDateBlocked(rescheduleDate) && (
                                    <p className='text-xs text-red-500 mt-1'>This date is blocked by the doctor.</p>
                                )}
                            </div>
                            <div>
                                <label className='block text-sm font-medium mb-1'>New Time</label>
                                <select 
                                    className='select select-bordered w-full' 
                                    value={rescheduleTime} 
                                    onChange={(e) => setRescheduleTime(e.target.value)}
                                    disabled={!rescheduleDate || !isDateAvailable(rescheduleDate) || loadingSlots}
                                >
                                    <option value=''>Select time</option>
                                    {loadingSlots && <option disabled>Loading...</option>}
                                    {!loadingSlots && availableSlots.length === 0 && <option disabled>No available slots</option>}
                                    {availableSlots.map(ts => <option key={ts} value={ts}>{ts}</option>)}
                                </select>
                                {rescheduleDate && isDateAvailable(rescheduleDate) && availableSlots.length === 0 && (
                                    <p className='text-xs text-gray-500 mt-1'>All slots are booked for this date.</p>
                                )}
                            </div>
                        </div>
                        <div className='flex gap-2 mt-3'>
                            <button onClick={handleReschedule} className='btn btn-primary btn-sm'>
                                Confirm Reschedule
                            </button>
                            <button onClick={() => setShowRescheduleForm(false)} className='btn btn-ghost btn-sm'>
                                Cancel
                            </button>
                        </div>
                    </div>
                )}

                {/* Action Buttons */}
                <div className='flex flex-col sm:flex-row gap-2'>
                    {status !== 'cancelled' && status !== 'completed' && isUpcoming && (
                        <>
                            <button 
                                onClick={() => setShowRescheduleForm(!showRescheduleForm)}
                                className='w-full sm:w-auto font-semibold text-[18px] md:text-[20px] py-3 bg-white text-[#176AE5] hover:bg-[#176AE5] hover:text-white duration-300 btn transition rounded-full border-2 border-[#176AE5]'
                            >
                                {showRescheduleForm ? 'Cancel Reschedule' : 'Reschedule'}
                            </button>
                            <button 
                                onClick={() => handleCancelAppointment(_id)} 
                                className='w-full sm:w-auto font-semibold text-[18px] md:text-[20px] py-3 bg-white text-[#FF0000] hover:bg-[#FF0000] hover:text-white duration-300 btn transition rounded-full border-2 border-[#FF0000]'
                            >
                                Cancel Appointment
                            </button>
                        </>
                    )}
                    {status === 'completed' && (
                        <p className='text-sm opacity-70 italic'>This appointment has been completed.</p>
                    )}
                    {status === 'cancelled' && (
                        <p className='text-sm opacity-70 italic'>This appointment has been cancelled.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AppointmentListCard;
