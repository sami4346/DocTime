import { useState, useEffect } from 'react';
import { FaMapMarkerAlt, FaPhone, FaHospital } from 'react-icons/fa';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const NearbyClinicsMap = () => {
    const [clinics, setClinics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userLocation, setUserLocation] = useState(null);
    const [selectedClinic, setSelectedClinic] = useState(null);

    const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

    useEffect(() => {
        // Get user's current location
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setUserLocation({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    });
                },
                (error) => {
                    console.error('Error getting location:', error);
                    // Default to a sample location if geolocation fails
                    setUserLocation({ lat: 23.8103, lng: 90.4125 }); // Dhaka, Bangladesh
                }
            );
        } else {
            setUserLocation({ lat: 23.8103, lng: 90.4125 }); // Default location
        }
    }, []);

    useEffect(() => {
        const loadClinics = async () => {
            try {
                const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/doctors`);
                if (res.ok) {
                    const doctors = await res.json();
                    // Filter doctors with location data
                    const clinicsWithLocation = doctors
                        .filter(doc => doc.location && doc.location.lat && doc.location.lng)
                        .map(doc => ({
                            id: doc.uid,
                            name: doc.hospital || doc.name,
                            address: doc.location.address || '',
                            city: doc.location.city || '',
                            lat: doc.location.lat,
                            lng: doc.location.lng,
                            phone: doc.phone,
                            speciality: doc.speciality,
                            doctorName: doc.name
                        }));
                    
                    // Sort by distance if user location is available
                    if (userLocation) {
                        clinicsWithLocation.sort((a, b) => {
                            const distA = calculateDistance(userLocation.lat, userLocation.lng, a.lat, a.lng);
                            const distB = calculateDistance(userLocation.lat, userLocation.lng, b.lat, b.lng);
                            return distA - distB;
                        });
                    }
                    
                    setClinics(clinicsWithLocation.slice(0, 10)); // Top 10 nearest
                }
            } catch (error) {
                console.error('Error loading clinics:', error);
            } finally {
                setLoading(false);
            }
        };

        if (userLocation) {
            loadClinics();
        }
    }, [userLocation]);

    // Calculate distance between two coordinates (Haversine formula)
    const calculateDistance = (lat1, lng1, lat2, lng2) => {
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    };

    const formatDistance = (km) => {
        if (km < 1) return `${Math.round(km * 1000)}m away`;
        return `${km.toFixed(1)}km away`;
    };

    if (loading) {
        return (
            <div className='flex justify-center items-center p-8'>
                <div className='animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500'></div>
            </div>
        );
    }

    if (clinics.length === 0) {
        return (
            <div className='bg-white rounded-2xl shadow-sm p-8 text-center'>
                <FaHospital className='text-gray-400 text-4xl mx-auto mb-4' />
                <p className='text-gray-600'>No clinics with location data available</p>
            </div>
        );
    }

    return (
        <div className='bg-white rounded-2xl shadow-sm p-6'>
            <div className='flex items-center gap-3 mb-6'>
                <FaMapMarkerAlt className='text-blue-500 text-2xl' />
                <h2 className='text-2xl font-bold'>Nearby Clinics</h2>
            </div>

            {/* Leaflet Map Integration */}
            <div className='mb-6 h-96 rounded-lg overflow-hidden border'>
                <MapContainer
                    center={userLocation || [23.8103, 90.4125]}
                    zoom={12}
                    style={{ height: '100%', width: '100%' }}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {/* User location marker */}
                    {userLocation && (
                        <Marker
                            position={[userLocation.lat, userLocation.lng]}
                            icon={L.divIcon({
                                html: '<div style="background-color: #3B82F6; border: 2px solid white; border-radius: 50%; width: 20px; height: 20px;"></div>',
                                className: 'custom-user-marker',
                                iconSize: [20, 20],
                                iconAnchor: [10, 10],
                            })}
                        >
                            <Popup>
                                <div className='text-center'>
                                    <strong>Your Location</strong>
                                </div>
                            </Popup>
                        </Marker>
                    )}

                    {/* Clinic markers */}
                    {clinics.map(clinic => (
                        <Marker
                            key={clinic.id}
                            position={[clinic.lat, clinic.lng]}
                            icon={L.divIcon({
                                html: '<div style="background-color: #DC2626; border: 2px solid white; border-radius: 50% 50% 50% 0; transform: rotate(45deg); width: 20px; height: 20px;"></div>',
                                className: 'custom-clinic-marker',
                                iconSize: [20, 20],
                                iconAnchor: [10, 20],
                            })}
                        >
                            <Popup>
                                <div className='p-2 max-w-xs'>
                                    <h3 className='font-semibold text-lg mb-1'>{clinic.name}</h3>
                                    <p className='text-sm text-gray-600 mb-1'>{clinic.doctorName} - {clinic.speciality}</p>
                                    {clinic.address && (
                                        <p className='text-sm text-gray-600 mb-1'>{clinic.address}</p>
                                    )}
                                    {clinic.city && (
                                        <p className='text-sm text-gray-600 mb-2'>{clinic.city}</p>
                                    )}
                                    {clinic.phone && (
                                        <a
                                            href={`tel:${clinic.phone}`}
                                            className='text-sm text-blue-600 hover:underline flex items-center gap-1'
                                        >
                                            <FaPhone className='text-xs' />
                                            {clinic.phone}
                                        </a>
                                    )}
                                    {userLocation && (
                                        <p className='text-sm font-medium text-gray-700 mt-2'>
                                            {formatDistance(calculateDistance(userLocation.lat, userLocation.lng, clinic.lat, clinic.lng))}
                                        </p>
                                    )}
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </div>

            {/* Clinics List */}
            <div className='space-y-4'>
                {clinics.map(clinic => (
                    <div key={clinic.id} className='border rounded-lg p-4 hover:shadow-md transition'>
                        <div className='flex items-start justify-between'>
                            <div className='flex-1'>
                                <div className='flex items-center gap-2 mb-2'>
                                    <FaHospital className='text-blue-500' />
                                    <h3 className='font-semibold text-lg'>{clinic.name}</h3>
                                </div>
                                <p className='text-sm text-gray-600 mb-1'>{clinic.doctorName} - {clinic.speciality}</p>
                                {clinic.address && (
                                    <p className='text-sm text-gray-600 mb-1'>{clinic.address}</p>
                                )}
                                {clinic.city && (
                                    <p className='text-sm text-gray-600 mb-2'>{clinic.city}</p>
                                )}
                                {clinic.phone && (
                                    <a 
                                        href={`tel:${clinic.phone}`}
                                        className='text-sm text-blue-600 hover:underline flex items-center gap-1'
                                    >
                                        <FaPhone className='text-xs' />
                                        {clinic.phone}
                                    </a>
                                )}
                            </div>
                            {userLocation && (
                                <div className='text-right'>
                                    <span className='text-sm font-medium text-gray-700'>
                                        {formatDistance(calculateDistance(userLocation.lat, userLocation.lng, clinic.lat, clinic.lng))}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <div className='mt-6 p-4 bg-green-50 rounded-lg'>
                <p className='text-sm text-green-800'>
                    <strong>Map Features:</strong> Interactive OpenStreetMap showing nearby clinics with distance calculations.
                    Click on markers to view clinic details. No API key required!
                </p>
            </div>
        </div>
    );
};

export default NearbyClinicsMap;
