import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useEffect, useState } from 'react';

const RoleProtectedRoute = ({ children, allowedRoles = [] }) => {
    const { user, loading } = useAuth();
    const location = useLocation();
    const [userRole, setUserRole] = useState(null);
    const [roleLoading, setRoleLoading] = useState(true);

    useEffect(() => {
        const loadUserRole = async () => {
            if (!user?.uid) {
                setRoleLoading(false);
                return;
            }

            try {
                const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/users/${user.uid}`);
                if (res.ok) {
                    const userData = await res.json();
                    setUserRole(userData?.role || 'user');
                    // Check if admin by email
                    if (user.email === 'admin@doctime.com') {
                        setUserRole('admin');
                    }
                }
            } catch (error) {
                console.error('Error loading user role:', error);
                setUserRole('patient');
            } finally {
                setRoleLoading(false);
            }
        };

        loadUserRole();
    }, [user?.uid, user?.email]);

    if (loading || roleLoading) {
        return (
            <div className="min-h-screen flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // If no roles specified, allow all authenticated users
    if (allowedRoles.length === 0) {
        return children;
    }

    // Check if user has required role
    if (!allowedRoles.includes(userRole)) {
        return (
            <div className="min-h-screen flex justify-center items-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
                    <p className="text-gray-600 mb-4">
                        You don't have permission to access this page.
                    </p>
                    <Navigate to="/" replace />
                </div>
            </div>
        );
    }

    return children;
};

export default RoleProtectedRoute;
