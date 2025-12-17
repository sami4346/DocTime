import React, { useEffect, useState, useMemo } from 'react';
import EmptyBookings from '../../Components/EmptyBookings/EmptyBookings';
import AppointmentList from '../../Components/AppointmentList/AppointmentList';
import Notifications from '../../Components/Notifications/Notifications';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import { useAuth } from '../../contexts/AuthContext';

const MyBookings = () => {
    const [appointmentList, setAppointmentList] = useState([]);
    const [activeTab, setActiveTab] = useState('all'); // 'all', 'upcoming', 'past', 'cancelled'
    const { user } = useAuth();

    useEffect(() => {
        async function load() {
            if (!user?.uid) return;
            const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/appointments?patientUid=${user.uid}`);
            if (res.ok) {
                const appts = await res.json();
                setAppointmentList(appts);
            }
        }
        load();
    }, [user?.uid]);

    const filteredAppointments = useMemo(() => {
        const now = new Date();
        switch (activeTab) {
            case 'upcoming':
                return appointmentList.filter(apt => 
                    new Date(apt.appointmentDate) > now && 
                    apt.status !== 'cancelled' && 
                    apt.status !== 'completed'
                );
            case 'past':
                return appointmentList.filter(apt => 
                    new Date(apt.appointmentDate) < now || 
                    apt.status === 'completed'
                );
            case 'cancelled':
                return appointmentList.filter(apt => apt.status === 'cancelled');
            default:
                return appointmentList;
        }
    }, [appointmentList, activeTab]);

    const handleCancel = async (id) => {
        const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/appointments/${id}/cancel`, { method: 'PUT' });
        if (res.ok) {
            toast.success(`The appointment was cancelled successfully.`, {
                autoClose: 2000,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                transition: Bounce,
            });
            const updated = await res.json();
            setAppointmentList(prev => prev.map(a => a._id === updated._id ? updated : a));
        } else {
            toast.error('Failed to cancel appointment');
        }
    }

    const handleReschedule = async (id, newDate, newTime) => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/appointments/${id}/reschedule`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    appointmentDate: new Date(newDate).toISOString(), 
                    timeSlot: newTime 
                })
            });
            if (res.ok) {
                toast.success('Appointment rescheduled successfully!');
                const updated = await res.json();
                setAppointmentList(prev => prev.map(a => a._id === updated._id ? updated : a));
            } else {
                throw new Error('Failed to reschedule');
            }
        } catch (error) {
            toast.error('Failed to reschedule appointment');
            throw error;
        }
    }

    const stats = useMemo(() => {
        const now = new Date();
        return {
            all: appointmentList.length,
            upcoming: appointmentList.filter(apt => 
                new Date(apt.appointmentDate) > now && 
                apt.status !== 'cancelled' && 
                apt.status !== 'completed'
            ).length,
            past: appointmentList.filter(apt => 
                new Date(apt.appointmentDate) < now || 
                apt.status === 'completed'
            ).length,
            cancelled: appointmentList.filter(apt => apt.status === 'cancelled').length
        };
    }, [appointmentList]);

    return (
        <div className='w-4/5 mx-auto mb-20'>
            <div className='mb-8'>
                <div className='flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6'>
                    <h1 className='text-3xl font-bold'>My Appointments</h1>
                </div>
                
                {/* Notifications Section */}
                <div className='mb-6'>
                    <Notifications />
                </div>
                
                {/* Tabs */}
                <div className='tabs tabs-boxed bg-white shadow-sm'>
                    <button 
                        className={`tab ${activeTab === 'all' ? 'tab-active' : ''}`}
                        onClick={() => setActiveTab('all')}
                    >
                        All ({stats.all})
                    </button>
                    <button 
                        className={`tab ${activeTab === 'upcoming' ? 'tab-active' : ''}`}
                        onClick={() => setActiveTab('upcoming')}
                    >
                        Upcoming ({stats.upcoming})
                    </button>
                    <button 
                        className={`tab ${activeTab === 'past' ? 'tab-active' : ''}`}
                        onClick={() => setActiveTab('past')}
                    >
                        Past ({stats.past})
                    </button>
                    <button 
                        className={`tab ${activeTab === 'cancelled' ? 'tab-active' : ''}`}
                        onClick={() => setActiveTab('cancelled')}
                    >
                        Cancelled ({stats.cancelled})
                    </button>
                </div>
            </div>

            <ToastContainer
                closeOnClick
                pauseOnFocusLoss
            />
            {/* Empty Bookings */}
            {
                filteredAppointments.length === 0 && <EmptyBookings></EmptyBookings>
            }
            {/* Appointment List */}
            {
                filteredAppointments.length > 0 && (
                    <AppointmentList 
                        key={appointmentList.id} 
                        onCancel={handleCancel} 
                        onReschedule={handleReschedule}
                        appointmentList={filteredAppointments}
                    />
                )
            }
        </div>
    );
};

export default MyBookings;