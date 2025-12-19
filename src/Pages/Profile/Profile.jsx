import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

const Profile = () => {
    const { user, updateUserProfile } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [role, setRole] = useState(null);
    const [roleLoading, setRoleLoading] = useState(true);
    const [doctorProfile, setDoctorProfile] = useState(null);
    const [doctorLoading, setDoctorLoading] = useState(false);
    const [isExistingDoctor, setIsExistingDoctor] = useState(false);
    const [doctorForm, setDoctorForm] = useState({
        name: '',
        gender: '',
        education: '',
        speciality: '',
        experience: '',
        registration_number: '',
        fee: '',
        hospital: '',
        phone: '',
        available_days: '',
        start: '09:00',
        end: '17:00',
        address: '',
        city: '',
        lat: '',
        lng: '',
        blockedDates: '',
        onlineConsult: false,
        image: ''
    });
    const [doctorImageFile, setDoctorImageFile] = useState(null);
    const [formData, setFormData] = useState({
        displayName: user?.displayName || '',
        photoURL: user?.photoURL || '',
        phone: '',
        address: '',
        medicalHistory: '',
        age: '',
        gender: ''
    });
    const [selectedFile, setSelectedFile] = useState(null);
    const [, setUploading] = useState(false);
    const [, setUserProfile] = useState(null);

    // Load user profile from MongoDB on component mount
    useEffect(() => {
        const loadUserProfile = async () => {
            if (!user?.uid) return;

            try {
                const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/users/${user.uid}`);
                if (res.ok) {
                    const profileData = await res.json();
                    setUserProfile(profileData);
                    setRole(profileData?.role || 'patient');
                    // Update form data with loaded profile
                    setFormData(prev => ({
                        ...prev,
                        displayName: profileData.displayName || prev.displayName,
                        photoURL: profileData.photoURL || prev.photoURL,
                        phone: profileData.phone || '',
                        address: profileData.address || '',
                        medicalHistory: profileData.medicalHistory || '',
                        age: profileData.age || '',
                        gender: profileData.gender || ''
                    }));
                }
            } catch (error) {
                console.error('Error loading user profile:', error);
            }
            setRoleLoading(false);
        };

        loadUserProfile();
    }, [user?.uid]);

    // Load doctor professional profile if applicable
    useEffect(() => {
        const loadDoctor = async () => {
            if (!user?.uid) return;
            if (role !== 'doctor') return;
            setDoctorLoading(true);
            try {
                const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/doctors/${user.uid}`);
                if (res.ok) {
                    const doctorData = await res.json();
                    setDoctorProfile(doctorData);
                    setIsExistingDoctor(true);
                    setDoctorForm({
                        name: doctorData.name || '',
                        education: doctorData.education || '',
                        speciality: doctorData.speciality || '',
                        experience: doctorData.experience || '',
                        gender: doctorData.gender || '',
                        registration_number: doctorData.registration_number || '',
                        fee: doctorData.fee || '',
                        hospital: doctorData.hospital || '',
                        phone: doctorData.phone || '',
                        available_days: doctorData.available_days?.join(', ') || '',
                        start: doctorData.consultationHours?.start || '09:00',
                        end: doctorData.consultationHours?.end || '17:00',
                        address: doctorData.location?.address || '',
                        city: doctorData.location?.city || '',
                        lat: doctorData.location?.lat ?? '',
                        lng: doctorData.location?.lng ?? '',
                        blockedDates: (doctorData.blockedDates || []).map(d => new Date(d).toISOString().slice(0,10)).join(', '),
                        onlineConsult: !!doctorData.onlineConsult,
                        image: doctorData.image || ''
                    });
                } else if (res.status === 404) {
                    setIsExistingDoctor(false);
                }
            } catch (e) {
                console.error('Error loading doctor profile:', e);
                setIsExistingDoctor(false);
            } finally {
                setDoctorLoading(false);
            }
        };
        loadDoctor();
    }, [role, user?.uid]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            // Preview the selected image
            const reader = new FileReader();
            reader.onload = (e) => {
                setFormData(prev => ({
                    ...prev,
                    photoURL: e.target.result
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const uploadImage = async () => {
        if (!selectedFile) return formData.photoURL;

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

    const handleDoctorFormChange = (e) => {
        const { name, value, type, checked } = e.target;
        setDoctorForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleDoctorImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setDoctorImageFile(file);
        const reader = new FileReader();
        reader.onload = (ev) => {
            setDoctorForm(prev => ({ ...prev, image: ev.target.result }));
        };
        reader.readAsDataURL(file);
    };

    const uploadDoctorImage = async () => {
        if (!doctorImageFile) return doctorForm.image;
        setUploading(true);
        try {
            const reader = new FileReader();
            return await new Promise((resolve, reject) => {
                reader.onload = () => {
                    const base64String = reader.result.split(',')[1];
                    resolve(`data:${doctorImageFile.type};base64,${base64String}`);
                };
                reader.onerror = () => reject(new Error('Failed to read doctor image'));
                reader.readAsDataURL(doctorImageFile);
            });
        } finally {
            setUploading(false);
        }
    };

    const handleDoctorSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        try {
            if (!user?.uid) throw new Error('User UID not available');
            const requiredFields = ['name','education','speciality','experience','hospital','phone'];
            const missing = requiredFields.filter(f => !doctorForm[f]);
            if (!isExistingDoctor && !doctorForm.registration_number) missing.push('registration_number');
            if (!doctorForm.fee) missing.push('fee');
            if (missing.length) {
                throw new Error(`Please fill: ${missing.join(', ')}`);
            }

            const image = await uploadDoctorImage();

            const payloadBase = {
                name: doctorForm.name,
                education: doctorForm.education,
                speciality: doctorForm.speciality,
                experience: doctorForm.experience,
                gender: doctorForm.gender || undefined,
                fee: doctorForm.fee ? Number(doctorForm.fee) : undefined,
                hospital: doctorForm.hospital,
                phone: doctorForm.phone,
                available_days: doctorForm.available_days.split(',').map(d => d.trim()).filter(Boolean),
                consultationHours: { start: doctorForm.start, end: doctorForm.end },
                location: {
                    address: doctorForm.address,
                    city: doctorForm.city,
                    lat: doctorForm.lat === '' ? undefined : Number(doctorForm.lat),
                    lng: doctorForm.lng === '' ? undefined : Number(doctorForm.lng),
                },
                blockedDates: doctorForm.blockedDates
                    ? doctorForm.blockedDates.split(',').map(d => d.trim()).filter(Boolean).map(d => new Date(d))
                    : [],
                onlineConsult: !!doctorForm.onlineConsult,
                image
            };
            const payload = isExistingDoctor
                ? payloadBase
                : {
                    ...payloadBase,
                    uid: user.uid,
                    email: user.email,
                    registration_number: doctorForm.registration_number
                };
            const url = isExistingDoctor
                ? `${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/doctors/${user.uid}`
                : `${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/doctors`;
            const method = isExistingDoctor ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                if (res.status === 404 && isExistingDoctor) {
                    throw new Error('Doctor profile not found. Please complete doctor details.');
                }
                throw new Error(body.error || 'Failed to update doctor profile');
            }
            setIsExistingDoctor(true);
            setSuccess(isExistingDoctor ? 'Doctor profile updated successfully!' : 'Doctor profile created successfully!');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            let photoURL = formData.photoURL;

            // Upload image if a file was selected
            if (selectedFile) {
                photoURL = await uploadImage();
            }

            // Update Firebase profile displayName only (photoURL stored in MongoDB)
            await updateUserProfile(formData.displayName, '');

            // Persist extended profile to our MongoDB backend
            // NOTE: in production you should verify auth tokens server-side.
            if (!user?.uid) {
                throw new Error('User UID not available');
            }

            const payload = {
                uid: user.uid,
                email: user.email || '',
                displayName: formData.displayName,
                photoURL: photoURL,
                phone: formData.phone,
                address: formData.address,
                medicalHistory: role === 'doctor' ? undefined : formData.medicalHistory,
                age: role === 'doctor' ? undefined : (formData.age ? Number(formData.age) : undefined),
                gender: role === 'doctor' ? undefined : (formData.gender || undefined)
            };

            // Create AbortController for timeout
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

            const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/users/${user.uid}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!res.ok) {
                const errBody = await res.json().catch(() => ({}));
                throw new Error(errBody.error || 'Failed to save profile to server');
            }

            setSuccess('Profile updated successfully!');
            setSelectedFile(null); // Reset selected file after successful upload
        } catch (err) {
            if (err.name === 'AbortError') {
                setError('Request timed out. Please check your connection and try again.');
            } else {
                setError('Failed to update profile: ' + err.message);
            }
        } finally {
            setLoading(false);
        }
    };

    if (roleLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <div className="bg-white rounded-lg shadow px-5 py-6 sm:px-6">
                    <h2 className="text-3xl font-extrabold text-gray-900 mb-2 text-center">
                        {role === 'doctor' ? 'Doctor Profile' : 'Patient Profile'}
                    </h2>
                    <p className="text-center text-sm text-gray-500 mb-4">
                        {role === 'doctor'
                            ? 'Manage contact details here. Professional details are managed via Doctor Dashboard.'
                            : 'Update your personal details and medical history.'}
                    </p>

                    <ProfileQuickLinks />

                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
                            <span className="block sm:inline">{error}</span>
                        </div>
                    )}

                    {success && (
                        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">
                            <span className="block sm:inline">{success}</span>
                        </div>
                    )}

                    {role === 'doctor' && (
                        <div className="mb-8">
                            <h3 className="text-xl font-semibold mb-3">Doctor Professional Profile</h3>
                            <form onSubmit={handleDoctorSubmit} className="space-y-4 bg-blue-50 border border-blue-100 rounded-lg p-4">
                                {doctorLoading && <p className="text-sm text-blue-700">Loading doctor profile...</p>}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium">Full Name</label>
                                        <input name="name" value={doctorForm.name} onChange={handleDoctorFormChange} className="input input-bordered w-full" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium">Gender</label>
                                        <select
                                            name="gender"
                                            value={doctorForm.gender}
                                            onChange={handleDoctorFormChange}
                                            className="select select-bordered w-full"
                                        >
                                            <option value="">Select gender</option>
                                            <option value="male">Male</option>
                                            <option value="female">Female</option>
                                            <option value="other">Other / Prefer not to say</option>
                                        </select>
                                        <p className="text-xs text-gray-500">Used to choose the correct default avatar if no photo is uploaded.</p>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <label className="block text-sm font-medium">Profile Image</label>
                                        {doctorForm.image && (
                                            <div className="w-24 h-24 rounded-lg overflow-hidden border">
                                                <img src={doctorForm.image} alt="Doctor" className="w-full h-full object-cover" />
                                            </div>
                                        )}
                                        <input type="file" accept="image/*" onChange={handleDoctorImageChange} />
                                        <p className="text-xs text-gray-500">Upload a professional photo (stored as base64).</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium">Education</label>
                                        <input name="education" value={doctorForm.education} onChange={handleDoctorFormChange} className="input input-bordered w-full" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium">Speciality</label>
                                        <input name="speciality" value={doctorForm.speciality} onChange={handleDoctorFormChange} className="input input-bordered w-full" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium">Experience</label>
                                        <input name="experience" value={doctorForm.experience} onChange={handleDoctorFormChange} className="input input-bordered w-full" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium">Registration Number</label>
                                        <input
                                            name="registration_number"
                                            value={doctorForm.registration_number}
                                            onChange={handleDoctorFormChange}
                                            disabled={isExistingDoctor}
                                            className={`input input-bordered w-full ${isExistingDoctor ? 'bg-gray-100' : ''}`}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium">Consultation Fee</label>
                                        <input type="number" name="fee" value={doctorForm.fee} onChange={handleDoctorFormChange} className="input input-bordered w-full" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium">Hospital/Clinic</label>
                                        <input name="hospital" value={doctorForm.hospital} onChange={handleDoctorFormChange} className="input input-bordered w-full" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium">Phone</label>
                                        <input name="phone" value={doctorForm.phone} onChange={handleDoctorFormChange} className="input input-bordered w-full" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium">Available Days</label>
                                        <input name="available_days" value={doctorForm.available_days} onChange={handleDoctorFormChange} className="input input-bordered w-full" placeholder="Monday, Wednesday" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-sm font-medium">Start</label>
                                            <input name="start" value={doctorForm.start} onChange={handleDoctorFormChange} className="input input-bordered w-full" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium">End</label>
                                            <input name="end" value={doctorForm.end} onChange={handleDoctorFormChange} className="input input-bordered w-full" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium">Address</label>
                                        <input name="address" value={doctorForm.address} onChange={handleDoctorFormChange} className="input input-bordered w-full" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium">City</label>
                                        <input name="city" value={doctorForm.city} onChange={handleDoctorFormChange} className="input input-bordered w-full" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium">Latitude</label>
                                        <input type="number" step="any" name="lat" value={doctorForm.lat} onChange={handleDoctorFormChange} className="input input-bordered w-full" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium">Longitude</label>
                                        <input type="number" step="any" name="lng" value={doctorForm.lng} onChange={handleDoctorFormChange} className="input input-bordered w-full" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium">Blocked Dates (YYYY-MM-DD, comma separated)</label>
                                        <input name="blockedDates" value={doctorForm.blockedDates} onChange={handleDoctorFormChange} className="input input-bordered w-full" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input type="checkbox" name="onlineConsult" checked={doctorForm.onlineConsult} onChange={handleDoctorFormChange} />
                                        <span className="text-sm">Offers online consultation</span>
                                    </div>
                                </div>
                                <div className="flex justify-end">
                                    <button type="submit" className="btn btn-primary" disabled={loading}>
                                        {loading ? 'Saving...' : 'Save Doctor Profile'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {role !== 'doctor' && (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Profile Picture Preview */}
                            <div className="flex justify-center">
                                <div className="w-32 h-32 rounded-full overflow-hidden">
                                    <img
                                        src={formData.photoURL || user?.photoURL || "/images/default-doctor.png"}
                                        alt="Profile"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </div>

                            {/* Form Fields */}
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="displayName" className="block text-sm font-medium text-gray-700">
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        name="displayName"
                                        id="displayName"
                                        value={formData.displayName}
                                        onChange={handleChange}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="photoFile" className="block text-sm font-medium text-gray-700">
                                        Profile Picture
                                    </label>
                                    <input
                                        type="file"
                                        name="photoFile"
                                        id="photoFile"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    />
                                    <p className="mt-1 text-sm text-gray-500">Upload a new profile picture</p>
                                </div>

                                <div>
                                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                                        Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        id="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                                        Address
                                    </label>
                                    <input
                                        type="text"
                                        name="address"
                                        id="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="age" className="block text-sm font-medium text-gray-700">
                                        Age
                                    </label>
                                    <input
                                        type="number"
                                        name="age"
                                        id="age"
                                        value={formData.age}
                                        onChange={handleChange}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="gender" className="block text-sm font-medium text-gray-700">
                                        Gender
                                    </label>
                                    <select
                                        name="gender"
                                        id="gender"
                                        value={formData.gender}
                                        onChange={handleChange}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    >
                                        <option value="">Select</option>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>

                                <div className="sm:col-span-2">
                                    <label htmlFor="medicalHistory" className="block text-sm font-medium text-gray-700">
                                        Medical History
                                    </label>
                                    <textarea
                                        name="medicalHistory"
                                        id="medicalHistory"
                                        rows={4}
                                        value={formData.medicalHistory}
                                        onChange={handleChange}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                        placeholder="List any medical conditions, allergies, or medications..."
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="btn bg-[#176AE5] text-white font-bold text-lg rounded-full px-8 py-3 transition hover:bg-[#EFEFEF] hover:text-[#176AE5] duration-300 hover:border-2 hover:border-[#176AE5]"
                                >
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

const ProfileQuickLinks = () => {
    const { user } = useAuth();
    const [role, setRole] = useState('patient');

    useEffect(() => {
        const load = async () => {
            if (!user?.uid) return;
            try {
                const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/users/${user.uid}`);
                if (res.ok) {
                    const data = await res.json();
                    setRole(data?.role || 'user');
                }
            } catch (e) {
                console.error('Failed to load role in quick links:', e);
            }
        };
        load();
    }, [user?.uid]);

    return (
        <div className="mb-6 flex flex-wrap gap-3 justify-center">
            <a href="/my-bookings" className="btn btn-sm">My Appointments</a>
            {role === 'doctor' && (
                <a href="/doctor/dashboard" className="btn btn-sm btn-primary">Doctor Dashboard</a>
            )}
            {user?.email === 'admin@doctime.com' && (
                <a href="/admin/dashboard" className="btn btn-sm">Admin Dashboard</a>
            )}
        </div>
    );
};

export default Profile;
