import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { FaBell, FaCheckCircle, FaExclamationCircle, FaInfoCircle } from 'react-icons/fa';

const Notifications = () => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadNotifications = async () => {
            if (!user?.uid) {
                setLoading(false);
                return;
            }

            try {
                // Fetch appointments for notification purposes
                const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/appointments?patientUid=${user.uid}`);
                if (res.ok) {
                    const appointments = await res.json();
                    
                    // Generate notifications from appointments
                    const notificationList = [];
                    const now = new Date();
                    
                    appointments.forEach(apt => {
                        const aptDate = new Date(apt.appointmentDate);
                        const hoursUntil = (aptDate - now) / (1000 * 60 * 60);
                        
                        // Upcoming appointment reminder (24 hours before)
                        if (hoursUntil > 0 && hoursUntil <= 24 && apt.status === 'accepted') {
                            notificationList.push({
                                id: `reminder-${apt._id}`,
                                type: 'reminder',
                                title: 'Appointment Reminder',
                                message: `Your appointment with ${apt.doctorName} is tomorrow at ${apt.timeSlot}`,
                                date: apt.appointmentDate,
                                appointmentId: apt._id,
                                read: false
                            });
                        }
                        
                        // Status change notifications
                        if (apt.status === 'pending') {
                            notificationList.push({
                                id: `pending-${apt._id}`,
                                type: 'info',
                                title: 'Appointment Pending',
                                message: `Your appointment request with ${apt.doctorName} is pending approval`,
                                date: apt.createdAt || aptDate,
                                appointmentId: apt._id,
                                read: false
                            });
                        }
                        
                        if (apt.status === 'accepted') {
                            notificationList.push({
                                id: `accepted-${apt._id}`,
                                type: 'success',
                                title: 'Appointment Accepted',
                                message: `Your appointment with ${apt.doctorName} has been confirmed`,
                                date: apt.updatedAt || aptDate,
                                appointmentId: apt._id,
                                read: false
                            });
                        }
                        
                        if (apt.status === 'cancelled') {
                            notificationList.push({
                                id: `cancelled-${apt._id}`,
                                type: 'warning',
                                title: 'Appointment Cancelled',
                                message: `Your appointment with ${apt.doctorName} has been cancelled`,
                                date: apt.updatedAt || aptDate,
                                appointmentId: apt._id,
                                read: false
                            });
                        }
                    });
                    
                    // Sort by date (newest first)
                    notificationList.sort((a, b) => new Date(b.date) - new Date(a.date));
                    setNotifications(notificationList);
                }
            } catch (error) {
                console.error('Error loading notifications:', error);
            } finally {
                setLoading(false);
            }
        };

        loadNotifications();
    }, [user?.uid]);

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'success':
                return <FaCheckCircle className='text-green-500' />;
            case 'warning':
                return <FaExclamationCircle className='text-yellow-500' />;
            case 'reminder':
                return <FaBell className='text-blue-500' />;
            default:
                return <FaInfoCircle className='text-blue-500' />;
        }
    };

    if (loading) {
        return (
            <div className='flex justify-center items-center p-8'>
                <div className='animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500'></div>
            </div>
        );
    }

    if (notifications.length === 0) {
        return (
            <div className='bg-white rounded-2xl shadow-sm p-8 text-center'>
                <FaBell className='text-gray-400 text-4xl mx-auto mb-4' />
                <p className='text-gray-600'>No notifications at this time</p>
            </div>
        );
    }

    return (
        <div className='bg-white rounded-2xl shadow-sm p-6'>
            <div className='flex items-center gap-3 mb-6'>
                <FaBell className='text-blue-500 text-2xl' />
                <h2 className='text-2xl font-bold'>Notifications</h2>
                {notifications.filter(n => !n.read).length > 0 && (
                    <span className='badge badge-primary'>
                        {notifications.filter(n => !n.read).length}
                    </span>
                )}
            </div>
            
            <div className='space-y-3'>
                {notifications.map(notification => (
                    <div
                        key={notification.id}
                        className={`p-4 rounded-lg border-l-4 ${
                            notification.type === 'success' ? 'border-green-500 bg-green-50' :
                            notification.type === 'warning' ? 'border-yellow-500 bg-yellow-50' :
                            notification.type === 'reminder' ? 'border-blue-500 bg-blue-50' :
                            'border-blue-500 bg-blue-50'
                        }`}
                    >
                        <div className='flex items-start gap-3'>
                            <div className='mt-1'>
                                {getNotificationIcon(notification.type)}
                            </div>
                            <div className='flex-1'>
                                <h3 className='font-semibold mb-1'>{notification.title}</h3>
                                <p className='text-sm text-gray-700 mb-2'>{notification.message}</p>
                                <p className='text-xs text-gray-500'>
                                    {new Date(notification.date).toLocaleString()}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Notifications;
