import React from 'react';
import { FaFacebookF, FaGithub, FaInstagram, FaLinkedin, FaTwitter, FaYoutube } from 'react-icons/fa';
import { NavLink } from 'react-router-dom';

const Footer = () => {

    const links = <>
        <NavLink to="/" className="link link-hover font-medium hover:text-[#176AE5]">Home</NavLink>
        <NavLink to="/my-bookings" className="link link-hover font-medium hover:text-[#176AE5]">My-Bookings</NavLink>
        <NavLink to="/blogs" className="link link-hover font-medium hover:text-[#176AE5]">Blogs</NavLink>
        <NavLink to="/contactUs" className="link link-hover font-medium hover:text-[#176AE5]">Contact Us</NavLink>
    </>


    return (
        <div>
            <footer className="footer footer-horizontal footer-center text-base-content rounded p-10 bg-white">
                {/* Logo + Title */}
                <nav>
                    <div className='flex items-center justify-center '>
                        <img className='h-[46px] w-[46px]' src="logo.png" alt="Logo" />
                        <span className="btn btn-ghost text-[32px] font-extrabold hover:bg-[#176AE5] hover:text-white">DocTime</span>
                    </div>
                </nav>
                {/* Links */}
                <nav className="grid grid-flow-col gap-4 border-b-3 border-base-300 lg:w-3/5 pb-12">
                    <div className='flex justify-center items-center lg:gap-12 lg:text-[18px] opacity-70 gap-4'>
                        {links}
                    </div>
                </nav>
                
                {/* copyrights */}
                <aside>
                    <p className='opacity-70 text-[18px]'>Copyright © {new Date().getFullYear()} - All right reserved by DocTime</p>
                </aside>
            </footer>
        </div>
    );
};

export default Footer;