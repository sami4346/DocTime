import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const ProtectedRoute = ({ children }) => {
    const { user, loading, logout } = useAuth();
    const location = useLocation();
    const [revoked, setRevoked] = useState(false);
    const [checkingAccess, setCheckingAccess] = useState(false);

    useEffect(() => {
        const checkAccess = async () => {
            if (!user?.uid) return;
            try {
                setCheckingAccess(true);
                const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/users/${user.uid}`);
                if (res.ok) {
                    const profile = await res.json();
                    if (profile?.revoked) {
                        setRevoked(true);
                        await logout();
                    }
                }
            } catch (e) {
                console.error('Failed to check access', e);
            } finally {
                setCheckingAccess(false);
            }
        };
        checkAccess();
    }, [user?.uid, logout]);

    if (loading || checkingAccess) {
        return (
            <div className="min-h-screen flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    if (revoked) {
        return (
            <div className="min-h-screen flex flex-col justify-center items-center text-center p-6">
                <h1 className="text-2xl font-bold mb-2">Access revoked</h1>
                <p className="text-gray-600 mb-4">
                    Your account has been revoked. If you have any questions, feel free to contact us at{' '}
                    <a className="text-blue-600 underline" href="/contactUs">this link</a>.
                </p>
                <div className="flex gap-3">
                    <a href="/contactUs" className="btn btn-primary">Contact Us</a>
                    <a href="/login" className="btn">Back to Login</a>
                </div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
};

export default ProtectedRoute;
