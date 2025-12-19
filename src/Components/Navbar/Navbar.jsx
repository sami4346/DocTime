import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const [isAdmin, setIsAdmin] = useState(false);
    const [userProfile, setUserProfile] = useState(null);
    const [isDoctor, setIsDoctor] = useState(false);

    useEffect(() => {
        if (user) {
            setIsAdmin(user.email === 'admin@doctime.com');
            // Load user profile from MongoDB
            const loadUserProfile = async () => {
                try {
                    const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/users/${user.uid}`);
                    if (res.ok) {
                        const profileData = await res.json();
                        setUserProfile(profileData);
                        setIsDoctor(profileData?.role === 'doctor');
                    }
                } catch (error) {
                    console.error('Error loading user profile for navbar:', error);
                }
            };
            loadUserProfile();
        } else {
            setIsAdmin(false);
            setUserProfile(null);
            setIsDoctor(false);
        }
    }, [user]);

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            console.error("Failed to log out:", error);
        }
    };

    const links = <>
        <NavLink to="/" className={({ isActive }) => (isActive ? 'border-b-3 border-[#176AE5] pb-1' : '')}><li className='font-medium'>Home</li></NavLink>
        <NavLink to="/my-bookings" className={({ isActive }) => (isActive ? 'border-b-3 border-[#176AE5] pb-1' : '')}><li className='font-medium'>My-Bookings</li></NavLink>
        {isDoctor && (
            <NavLink to="/doctor/dashboard" className={({ isActive }) => (isActive ? 'border-b-3 border-[#176AE5] pb-1' : '')}><li className='font-medium'>Doctor Dashboard</li></NavLink>
        )}
        <NavLink to="/symptom-checker" className={({ isActive }) => (isActive ? 'border-b-3 border-[#176AE5] pb-1' : '')}><li className='font-medium'>AI Health Check</li></NavLink>
        <NavLink to="/blogs" className={({ isActive }) => (isActive ? 'border-b-3 border-[#176AE5] pb-1' : '')}><li className='font-medium'>Blogs</li></NavLink>
        <NavLink to="/contactUs" className={({ isActive }) => (isActive ? 'border-b-3 border-[#176AE5] pb-1' : '')}><li className='font-medium'>Contact Us</li></NavLink>
    </>

    return (
        <div className="navbar w-full px-4 py-5 mb-5">
            <div className="navbar-start ml-0 pl-0">
                <div className="dropdown">
                    <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16" /> </svg>
                    </div>
                    {/* small device */}
                    <ul
                        tabIndex={0}
                        className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow gap-4">
                        {links}
                    </ul>
                </div>
                <div className='flex items-center'>
                    <img className='hidden md:block lg:h-[46px] lg:w-[46px]' src="logo.png" alt="Logo" />
                    <a className="btn btn-ghost text-[32px] font-extrabold hover:bg-[#176AE5] hover:text-white ">CareTime</a>
                </div>
            </div>
            {/* Large Device */}
            <div className="navbar-center hidden lg:flex ">
                <ul className="menu menu-horizontal px-1 lg:gap-12 opacity-70 text-[18px]">
                    {links}
                </ul>
            </div>
            <div className="navbar-end flex items-center gap-4">
                {user ? (
                    <>
                        <div className="dropdown dropdown-end">
                            <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar">
                                <div className="w-10 rounded-full">
                                    <img
                                        alt="User avatar"
                                        src={userProfile?.photoURL || user.photoURL || "/images/default-doctor.png"}
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24'%3E%3Cpath fill='%23176AE5' d='M12 4a4 4 0 0 1 4 4a4 4 0 0 1-4 4a4 4 0 0 1-4-4a4 4 0 0 1 4-4m0 10c4.42 0 8 1.79 8 4v2H4v-2c0-2.21 3.58-4 8-4'/%3E%3C/svg%3E";
                                        }}
                                    />
                                </div>
                            </div>
                            <ul tabIndex={0} className="mt-3 z-[1] p-2 shadow menu menu-sm dropdown-content bg-base-100 rounded-box w-52">
                                <li className="text-center font-medium py-2 text-gray-600">{user.displayName}</li>
                                <li><NavLink to="/profile">Profile</NavLink></li>
                                {isAdmin && (
                                    <li><NavLink to="/admin/dashboard" className="text-blue-600 font-semibold">Admin Dashboard</NavLink></li>
                                )}
                                {isDoctor && (
                                    <li><NavLink to="/doctor/dashboard" className="text-blue-600 font-semibold">Doctor Dashboard</NavLink></li>
                                )}
                                <li><button onClick={handleLogout}>Logout</button></li>
                            </ul>
                        </div>
                        <NavLink to="/emergency" className="btn bg-[#176AE5] text-white font-bold lg:text-[20px] rounded-full lg:px-[30px] lg:py-[20px] transition hover:bg-[#EFEFEF] hover:text-[#176AE5] duration-300 hover:border-3 hover:border-[#176AE5]">Emergency</NavLink>
                    </>
                ) : (
                    <>
                        <NavLink to="/login">
                            <button className="btn btn-ghost font-bold lg:text-[18px]">Login</button>
                        </NavLink>
                        <NavLink to="/register">
                            <button className="btn bg-[#176AE5] text-white font-bold lg:text-[18px] rounded-full lg:px-[30px] lg:py-[20px] transition hover:bg-[#EFEFEF] hover:text-[#176AE5] duration-300 hover:border-3 hover:border-[#176AE5]">Register</button>
                        </NavLink>
                    </>
                )}
            </div>
        </div>
    );
};

export default Navbar;
