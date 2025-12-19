import React from 'react';
import { Navigate, createBrowserRouter } from "react-router-dom";
import Root from '../Pages/Root/Root';
import Home from '../Pages/Home/Home';
import MyBookings from '../Pages/MyBookings/MyBookings';
import Blogs from '../Pages/Blogs/Blogs';
import ErrorPage from '../Pages/ErrorPage/ErrorPage';
import DoctorDetails from '../Pages/DoctorDetails/DoctorDetails';
import NoDoctor from '../Pages/NoDoctor/NoDoctor';
import Login from '../Pages/Login/Login';
import Register from '../Pages/Register/Register';
import Profile from '../Pages/Profile/Profile';
import ProtectedRoute from '../Components/ProtectedRoute/ProtectedRoute';
import RoleProtectedRoute from '../Components/ProtectedRoute/RoleProtectedRoute';
import DoctorRegistration from '../Pages/DoctorRegistration/DoctorRegistration';
import AdminDashboard from '../Pages/AdminDashboard/AdminDashboard';
import DoctorDashboard from '../Pages/DoctorDashboard/DoctorDashboard';
import AppointmentConfirmation from '../Pages/AppointmentConfirmation/AppointmentConfirmation';
import ForgotPassword from '../Pages/ForgotPassword/ForgotPassword';
import ContactUs from '../Pages/ContactUs/ContactUs';
import Notifications from '../Components/Notifications/Notifications';
import SymptomChecker from '../Pages/SymptomChecker/SymptomChecker';
import Emergency from '../Pages/Emergency';

const router = createBrowserRouter([
    {
        path: "/",
        Component: Root,
        errorElement: <ErrorPage></ErrorPage>,
        children: [
            {
                index: true,
                path: "/",
                Component: Home
            },
            {
                path: "/home",
                element: <Navigate to="/" replace />
            },
            {
                path: "/login",
                Component: Login
            },
            {
                path: "/register",
                Component: Register
            },
            {
                path: "/my-bookings",
                element: (
                    <ProtectedRoute>
                        <MyBookings />
                    </ProtectedRoute>
                ),
                loader: async () => {
                    // server will provide appointments; keep loader light
                    return null;
                }
            },
            {
                path: "/blogs",
                loader: async () => {
                    await new Promise(resolve => setTimeout(resolve, 250));
                    return fetch('/blogs.json')
                },
                Component: Blogs
            },
            {
                path: "/profile",
                element: (
                    <ProtectedRoute>
                        <Profile />
                    </ProtectedRoute>
                )
            },
            {
                path: "/doctor-registration",
                element: (
                    <ProtectedRoute>
                        <DoctorRegistration />
                    </ProtectedRoute>
                )
            },
            {
                path: "/admin/dashboard",
                element: (
                    <RoleProtectedRoute allowedRoles={['admin']}>
                        <AdminDashboard />
                    </RoleProtectedRoute>
                )
            },
            {
                path: "/contactUs",
                Component: ContactUs
            },
            {
                path: "/symptom-checker",
                Component: SymptomChecker
            },
            {
                path: "/appointment-confirmation",
                element: (
                    <ProtectedRoute>
                        <AppointmentConfirmation />
                    </ProtectedRoute>
                )
            },
            {
                path: "/forgot-password",
                Component: ForgotPassword
            },
            {
                path: "/doctorDetails/:uid",
                element: (
                    <ProtectedRoute>
                        <DoctorDetails />
                    </ProtectedRoute>
                ),
                errorElement: <NoDoctor></NoDoctor>
            },
            {
                path: "/doctor/dashboard",
                element: (
                    <RoleProtectedRoute allowedRoles={['doctor', 'admin']}>
                        <DoctorDashboard />
                    </RoleProtectedRoute>
                )
            },
            {
                path: "/emergency",
                Component: Emergency
            },
        ]
    }
])

export default router;