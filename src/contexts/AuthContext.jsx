/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged,
    GoogleAuthProvider,
    signInWithPopup,
    sendPasswordResetEmail,
    updateProfile
} from 'firebase/auth';
import { auth } from '../firebase/firebase.config';

export const AuthContext = createContext();

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [revoked, setRevoked] = useState(false);
    const [revokedMessage, setRevokedMessage] = useState('');

    // Sign up with email and password
    function signup(email, password) {
        return createUserWithEmailAndPassword(auth, email, password);
    }

    // Login with email and password
    function login(email, password) {
        return signInWithEmailAndPassword(auth, email, password);
    }

    // Logout
    function logout() {
        return signOut(auth);
    }

    // Google Sign in
    function signInWithGoogle() {
        const provider = new GoogleAuthProvider();
        return signInWithPopup(auth, provider);
    }

    // Reset Password
    function resetPassword(email) {
        return sendPasswordResetEmail(auth, email);
    }

    // Update user profile
    function updateUserProfile(displayName, photoURL) {
        return updateProfile(auth.currentUser, {
            displayName: displayName,
            photoURL: photoURL
        });
    }

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setLoading(true);
            setUser(currentUser);

            if (currentUser?.uid) {
                try {
                    const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/users/${currentUser.uid}`);
                    if (res.ok) {
                        const profile = await res.json();
                        if (profile?.revoked) {
                            setRevoked(true);
                            setRevokedMessage('Your account has been revoked. If you have any questions, please contact support at the contact page.');
                            setUser(null);
                            await signOut(auth);
                            setLoading(false);
                            return;
                        } else {
                            setRevoked(false);
                            setRevokedMessage('');
                        }
                    }
                } catch (e) {
                    console.error('Failed to check revoked status', e);
                }
            } else {
                // Not logged in; keep any existing revoked message until user tries again
                setRevoked(false);
            }

            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const clearRevokedMessage = () => setRevokedMessage('');

    const value = {
        user,
        loading,
        revoked,
        revokedMessage,
        clearRevokedMessage,
        signup,
        login,
        logout,
        signInWithGoogle,
        resetPassword,
        updateUserProfile
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}
