import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { API_ENDPOINTS, handleApiError } from '../../utils/api';
import { getDoctorAvatar } from '../../utils/doctorAvatar';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [doctors, setDoctors] = useState([]);
    const [users, setUsers] = useState([]);
    const [activeTab, setActiveTab] = useState('doctors'); // 'doctors', 'users'
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('all'); // 'all', 'pending', 'verified'
    const [searchTerm, setSearchTerm] = useState('');
    const [userSearchTerm, setUserSearchTerm] = useState('');

    const [isAdmin, setIsAdmin] = useState(false);
    const [checkingAdmin, setCheckingAdmin] = useState(true);

    useEffect(() => {
        if (user) {
            setIsAdmin(user.email === 'admin@doctime.com');
            setCheckingAdmin(false);
        } else {
            setIsAdmin(false);
            setCheckingAdmin(false);
        }
    }, [user]);

    useEffect(() => {
        if (user && isAdmin && !checkingAdmin) {
            fetchDoctors();
            fetchUsers();
        }
    }, [user, isAdmin, checkingAdmin]);

    const fetchDoctors = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_ENDPOINTS.doctors}?all=true`);
            await handleApiError(response);
            const data = await response.json();
            setDoctors(data);
        } catch (err) {
            setError(err.message || 'Failed to fetch doctors');
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/users`);
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: 'Failed to fetch users' }));
                console.error('Failed to fetch users:', errorData);
                setError(errorData.error || 'Failed to fetch users');
                setUsers([]);
                return;
            }
            const data = await response.json();
            setUsers(data || []);
        } catch (err) {
            console.error('Failed to fetch users:', err);
            setError('Failed to fetch users: ' + err.message);
            setUsers([]);
        }
    };

    const handleToggleAccess = async (uid, revoked) => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/users/${uid}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ revoked })
            });
            if (!response.ok) {
                const err = await response.json().catch(() => ({}));
                throw new Error(err.error || 'Failed to update access');
            }
            const updated = await response.json();
            setUsers(prev => prev.map(u => u.uid === uid ? updated : u));
        } catch (e) {
            console.error('Failed to toggle access', e);
            setError(e.message || 'Failed to update access');
        }
    };

    if (checkingAdmin) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!user || !isAdmin) {
        return <Navigate to="/" replace />;
    }

    const handleVerify = async (uid) => {
        try {
            setLoading(true);
            const response = await fetch(`${API_ENDPOINTS.doctors}/${uid}/verify`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            await handleApiError(response);
            await response.json();

            setDoctors(doctors.map(doctor =>
                doctor.uid === uid ? { ...doctor, isVerified: true } : doctor
            ));

            // Show success message
            setError('');
        } catch (err) {
            setError(err.message || 'Failed to verify doctor');
        } finally {
            setLoading(false);
        }
    };

    const handleUnverify = async (uid) => {
        try {
            setLoading(true);
            const response = await fetch(`${API_ENDPOINTS.doctors}/${uid}/unverify`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            await handleApiError(response);
            await response.json();

            setDoctors(doctors.map(doctor =>
                doctor.uid === uid ? { ...doctor, isVerified: false } : doctor
            ));

            // Show success message
            setError('');
        } catch (err) {
            setError(err.message || 'Failed to unverify doctor');
        } finally {
            setLoading(false);
        }
    };

    const filteredDoctors = doctors
        .filter(doctor => {
            if (filter === 'pending') return !doctor.isVerified;
            if (filter === 'verified') return doctor.isVerified;
            return true;
        })
        .filter(doctor => 
            searchTerm === '' ||
            doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            doctor.registration_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
            doctor.speciality.toLowerCase().includes(searchTerm.toLowerCase())
        );

    if (loading) return <div className="text-center py-8">Loading...</div>;
    if (error) return <div className="text-red-500 text-center py-8">{error}</div>;

    const filteredUsers = users.filter(u => 
        userSearchTerm === '' ||
        u.email?.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
        u.displayName?.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
        u.uid?.toLowerCase().includes(userSearchTerm.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto p-6">
            <h2 className="text-3xl font-bold mb-6">Admin Dashboard</h2>
            
            {/* Tabs */}
            <div className="tabs tabs-boxed mb-6">
                <button 
                    className={`tab ${activeTab === 'doctors' ? 'tab-active' : ''}`}
                    onClick={() => setActiveTab('doctors')}
                >
                    Doctor Management ({doctors.length})
                </button>
                <button 
                    className={`tab ${activeTab === 'users' ? 'tab-active' : ''}`}
                    onClick={() => setActiveTab('users')}
                >
                    User Management ({users.length})
                </button>
            </div>

            {activeTab === 'doctors' && (
                <>
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-2xl font-semibold">Doctor Management</h3>
                        <div className="flex gap-4">
                    <select 
                        className="px-4 py-2 border rounded-md"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    >
                        <option value="all">All Doctors</option>
                        <option value="pending">Pending Verification</option>
                        <option value="verified">Verified Doctors</option>
                    </select>
                    <input
                        type="text"
                        placeholder="Search doctors..."
                        className="px-4 py-2 border rounded-md"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    {error}
                </div>
            )}
            
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Registration #</th>
                                <th className="px-6 py-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Speciality</th>
                                <th className="px-6 py-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                                <th className="px-6 py-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredDoctors.map(doctor => (
                            <tr key={doctor.uid} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0 h-10 w-10">
                                            <img
                                                className="h-10 w-10 rounded-full"
                                                src={getDoctorAvatar(doctor)}
                                                alt=""
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = getDoctorAvatar({ gender: doctor.gender });
                                                }}
                                            />
                                        </div>
                                        <div className="ml-4">
                                            <div className="text-sm font-medium text-gray-900">{doctor.name}</div>
                                            <div className="text-sm text-gray-500">{doctor.hospital}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">{doctor.registration_number}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">{doctor.speciality}</div>
                                    <div className="text-sm text-gray-500">{doctor.experience}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">{doctor.phone}</div>
                                    <div className="text-sm text-gray-500">{doctor.email}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                        doctor.isVerified 
                                            ? 'bg-green-100 text-green-800' 
                                            : 'bg-yellow-100 text-yellow-800'
                                    }`}>
                                        {doctor.isVerified ? 'Verified' : 'Pending'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    {!doctor.isVerified ? (
                                        <button
                                            onClick={() => handleVerify(doctor.uid)}
                                            disabled={loading}
                                            className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 disabled:bg-blue-300"
                                        >
                                            {loading ? 'Verifying...' : 'Verify Doctor'}
                                        </button>
                                    ) : (
                                        <div className="flex gap-2">
                                            <span className="text-green-600">✓ Verified</span>
                                            <button
                                                onClick={() => handleUnverify(doctor.uid)}
                                                disabled={loading}
                                                className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 disabled:bg-red-300 text-xs"
                                            >
                                                {loading ? 'Unverifying...' : 'Unverify'}
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {filteredDoctors.length === 0 && (
                            <tr>
                                <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                                    {searchTerm 
                                        ? 'No doctors found matching your search'
                                        : filter === 'pending' 
                                            ? 'No pending verifications'
                                            : filter === 'verified'
                                                ? 'No verified doctors yet'
                                                : 'No doctors registered yet'
                                    }
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            </div>
                </>
            )}

            {activeTab === 'users' && (
                <>
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-2xl font-semibold">User Management</h3>
                        <input
                            type="text"
                            placeholder="Search users..."
                            className="px-4 py-2 border rounded-md"
                            value={userSearchTerm}
                            onChange={(e) => setUserSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                        <th className="px-6 py-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                        <th className="px-6 py-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                                        <th className="px-6 py-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                        <th className="px-6 py-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                                        <th className="px-6 py-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Access</th>
                                        <th className="px-6 py-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredUsers.map(user => (
                                        <tr key={user.uid} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-10 w-10">
                                                        <img className="h-10 w-10 rounded-full" src={user.photoURL || '/images/default-doctor.png'} alt="" />
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-900">{user.displayName || 'N/A'}</div>
                                                        <div className="text-sm text-gray-500">UID: {user.uid}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">{user.email || 'N/A'}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">{user.phone || 'N/A'}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                                    user.role === 'admin' 
                                                        ? 'bg-purple-100 text-purple-800'
                                                        : user.role === 'doctor'
                                                        ? 'bg-blue-100 text-blue-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {user.role || 'user'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">
                                                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${user.revoked ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                                                    {user.revoked ? 'Revoked' : 'Active'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <button
                                                    className={`btn btn-xs ${user.revoked ? 'btn-success' : 'btn-error'}`}
                                                    onClick={() => handleToggleAccess(user.uid, !user.revoked)}
                                                    disabled={loading}
                                                >
                                                    {user.revoked ? 'Unrevoke' : 'Revoke'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredUsers.length === 0 && (
                                        <tr>
                                            <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                                                {userSearchTerm ? 'No users found matching your search' : 'No users found'}
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default AdminDashboard;
