import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { API_ENDPOINTS, handleApiError } from '../../utils/api';

// Standalone doctor registration page (original flow)
const DoctorRegistration = () => {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [, setUploading] = useState(false);
    const [formState, setFormState] = useState({
        available_days: '',
        address: '',
        city: '',
        lat: '',
        lng: '',
        start: '09:00',
        end: '17:00',
        blockedDates: '',
        onlineConsult: false
    });
    const [userRole, setUserRole] = useState(null);
    const [roleLoading, setRoleLoading] = useState(true);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
        }
    };

    const uploadImage = async () => {
        if (!selectedFile) return '';

        setUploading(true);
        try {
            // Convert file to base64 for MongoDB storage
            const reader = new FileReader();
            return new Promise((resolve, reject) => {
                reader.onload = () => {
                    const base64String = reader.result.split(',')[1]; // Remove data:image/... prefix
                    resolve(`data:${selectedFile.type};base64,${base64String}`);
                };
                reader.onerror = () => reject(new Error('Failed to read file'));
                reader.readAsDataURL(selectedFile);
            });
        } catch (error) {
            console.error('Error processing image:', error);
            throw new Error('Failed to process image');
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // Ensure user is authenticated before submitting
        if (!user) {
            setError('You must be logged in to register as a doctor.');
            setLoading(false);
            return;
        }

        const form = e.target;
        let imageUrl = '';

        // Upload image if a file was selected
        if (selectedFile) {
            imageUrl = await uploadImage();
        }

        const doctorData = {
            uid: user.uid,
            email: user.email,
            name: form.name.value,
            image: imageUrl,
            education: form.education.value,
            speciality: form.speciality.value,
            experience: form.experience.value,
            registration_number: form.registration_number.value,
            fee: parseInt(form.fee.value, 10),
            hospital: form.hospital.value,
            phone: form.phone.value,
            available_days: (formState.available_days || '').split(',').map(day => day.trim()).filter(Boolean),
            consultationHours: { start: formState.start, end: formState.end },
            onlineConsult: !!formState.onlineConsult,
            blockedDates: (formState.blockedDates || '').split(',').map(d => d.trim()).filter(Boolean).map(d => new Date(d)),
            location: {
                clinicName: form.hospital.value,
                address: formState.address,
                city: formState.city,
                lat: formState.lat ? parseFloat(formState.lat) : undefined,
                lng: formState.lng ? parseFloat(formState.lng) : undefined
            }
        };

        try {
            const response = await fetch(API_ENDPOINTS.doctors, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(doctorData)
            });

            await handleApiError(response);
            await response.json();

            navigate('/doctor/dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Load user role and guard access
    useEffect(() => {
        const loadRole = async () => {
            if (!user) return;
            try {
                const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/users/${user.uid}`);
                if (res.ok) {
                    const data = await res.json();
                    setUserRole(data?.role || 'patient');
                } else {
                    setUserRole('patient');
                }
            } catch (e) {
                console.error('Failed to load user role for doctor registration', e);
                setUserRole('patient');
            } finally {
                setRoleLoading(false);
            }
        };
        loadRole();
    }, [user]);

    // Redirect to login if auth finished loading and there's no user
    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
        }
    }, [authLoading, user, navigate]);

    // If patient, prevent access
    useEffect(() => {
        if (!roleLoading && userRole === 'patient') {
            setError('Your account is a patient profile. Doctor registration is only available for doctor accounts created at signup.');
            const t = setTimeout(() => navigate('/profile'), 1500);
            return () => clearTimeout(t);
        }
    }, [roleLoading, userRole, navigate]);

    if (authLoading || roleLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (userRole === 'patient') {
        return (
            <div className="max-w-3xl mx-auto p-8 text-center">
                <h2 className="text-2xl font-bold mb-4">Doctor registration unavailable</h2>
                <p className="text-gray-600">
                    Your account was created as a patient. Please contact support if you need to create a doctor account.
                </p>
                <div className="mt-6">
                    <button className="btn btn-primary" onClick={() => navigate('/profile')}>Go to Profile</button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto p-6">
            <h2 className="text-3xl font-bold text-center mb-8">Doctor Registration</h2>
            {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}
            
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block mb-2">Full Name</label>
                        <input type="text" name="name" required className="w-full p-2 border rounded" />
                    </div>
                    
                    <div>
                        <label className="block mb-2">Profile Image</label>
                        <input type="file" name="imageFile" accept="image/*" onChange={handleFileChange} className="w-full p-2 border rounded" />
                        <small className="text-gray-500">Upload a profile image</small>
                    </div>

                    <div>
                        <label className="block mb-2">Education</label>
                        <input type="text" name="education" required className="w-full p-2 border rounded" placeholder="MBBS, MD, etc." />
                    </div>

                    <div>
                        <label className="block mb-2">Speciality</label>
                        <input type="text" name="speciality" required className="w-full p-2 border rounded" />
                    </div>

                    <div>
                        <label className="block mb-2">Experience</label>
                        <input type="text" name="experience" required className="w-full p-2 border rounded" placeholder="10+ years" />
                    </div>

                    <div>
                        <label className="block mb-2">Registration Number</label>
                        <input type="text" name="registration_number" required className="w-full p-2 border rounded" />
                    </div>

                    <div>
                        <label className="block mb-2">Consultation Fee</label>
                        <input type="number" name="fee" required className="w-full p-2 border rounded" />
                    </div>

                    <div>
                        <label className="block mb-2">Hospital/Clinic Name</label>
                        <input type="text" name="hospital" required className="w-full p-2 border rounded" />
                    </div>

                    <div>
                        <label className="block mb-2">Phone Number</label>
                        <input type="tel" name="phone" required className="w-full p-2 border rounded" />
                    </div>

                    <div>
                        <label className="block mb-2">Available Days</label>
                        <input 
                            type="text" 
                            name="available_days" 
                            required 
                            value={formState.available_days}
                            onChange={(e) => setFormState(prev => ({ ...prev, available_days: e.target.value }))}
                            className="w-full p-2 border rounded" 
                            placeholder="Monday, Wednesday, Friday" />
                        <small className="text-gray-500">Separate days with commas</small>
                    </div>

                    <div>
                        <label className="block mb-2">Consultation Start (e.g., 09:00 AM)</label>
                        <input 
                            type="text" 
                            name="start" 
                            className="w-full p-2 border rounded"
                            value={formState.start}
                            onChange={(e) => setFormState(prev => ({ ...prev, start: e.target.value }))}
                        />
                    </div>

                    <div>
                        <label className="block mb-2">Consultation End (e.g., 05:00 PM)</label>
                        <input 
                            type="text" 
                            name="end" 
                            className="w-full p-2 border rounded"
                            value={formState.end}
                            onChange={(e) => setFormState(prev => ({ ...prev, end: e.target.value }))}
                        />
                    </div>

                    <div>
                        <label className="block mb-2">Clinic Address</label>
                        <input 
                            type="text" 
                            name="address" 
                            className="w-full p-2 border rounded"
                            value={formState.address}
                            onChange={(e) => setFormState(prev => ({ ...prev, address: e.target.value }))}
                        />
                    </div>

                    <div>
                        <label className="block mb-2">City</label>
                        <input 
                            type="text" 
                            name="city" 
                            className="w-full p-2 border rounded"
                            value={formState.city}
                            onChange={(e) => setFormState(prev => ({ ...prev, city: e.target.value }))}
                        />
                    </div>

                    <div>
                        <label className="block mb-2">Latitude</label>
                        <input 
                            type="number" 
                            step="any"
                            name="lat" 
                            className="w-full p-2 border rounded"
                            value={formState.lat}
                            onChange={(e) => setFormState(prev => ({ ...prev, lat: e.target.value }))}
                        />
                    </div>

                    <div>
                        <label className="block mb-2">Longitude</label>
                        <input 
                            type="number" 
                            step="any"
                            name="lng" 
                            className="w-full p-2 border rounded"
                            value={formState.lng}
                            onChange={(e) => setFormState(prev => ({ ...prev, lng: e.target.value }))}
                        />
                    </div>

                    <div>
                        <label className="block mb-2">Blocked Dates (YYYY-MM-DD, comma separated)</label>
                        <input 
                            type="text" 
                            name="blockedDates" 
                            className="w-full p-2 border rounded"
                            value={formState.blockedDates}
                            onChange={(e) => setFormState(prev => ({ ...prev, blockedDates: e.target.value }))}
                            placeholder="2025-12-25, 2025-12-31"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <input 
                            type="checkbox" 
                            id="onlineConsult" 
                            checked={formState.onlineConsult}
                            onChange={(e) => setFormState(prev => ({ ...prev, onlineConsult: e.target.checked }))}
                        />
                        <label htmlFor="onlineConsult" className="font-medium">Offers online consultation</label>
                    </div>
                </div>

                <div className="text-center">
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 disabled:bg-blue-300"
                    >
                        {loading ? 'Registering...' : 'Register as Doctor'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default DoctorRegistration;
