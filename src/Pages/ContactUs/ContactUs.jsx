import { useState } from 'react';
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaClock } from 'react-icons/fa';
import { ToastContainer, toast } from 'react-toastify';

const ContactUs = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                throw new Error(body.error || 'Failed to send message');
            }
            toast.success('Thank you for contacting us! We will get back to you soon.');
            setFormData({ name: '', email: '', subject: '', message: '' });
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8'>
            <ToastContainer />
            <div className='max-w-7xl mx-auto'>
                {/* Header */}
                <div className='text-center mb-12'>
                    <h1 className='text-4xl font-extrabold text-gray-900 mb-4'>Contact Us</h1>
                    <p className='text-lg text-gray-600'>
                        Have a question? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
                    </p>
                </div>

                <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
                    {/* Contact Information */}
                    <div className='bg-white rounded-2xl shadow-lg p-8'>
                        <h2 className='text-2xl font-bold mb-6'>Get in Touch</h2>
                        
                        <div className='space-y-6'>
                            <div className='flex items-start gap-4'>
                                <FaMapMarkerAlt className='text-blue-500 text-xl mt-1' />
                                <div>
                                    <h3 className='font-semibold mb-1'>Address</h3>
                                    <p className='text-gray-600'>
                                        123 Medical Plaza<br />
                                        Healthcare District<br />
                                        City, State 12345
                                    </p>
                                </div>
                            </div>

                            <div className='flex items-start gap-4'>
                                <FaPhone className='text-blue-500 text-xl mt-1' />
                                <div>
                                    <h3 className='font-semibold mb-1'>Phone</h3>
                                    <p className='text-gray-600'>
                                        <a href='tel:+1234567890' className='hover:text-blue-500'>
                                            +1 (234) 567-890
                                        </a>
                                    </p>
                                </div>
                            </div>

                            <div className='flex items-start gap-4'>
                                <FaEnvelope className='text-blue-500 text-xl mt-1' />
                                <div>
                                    <h3 className='font-semibold mb-1'>Email</h3>
                                    <p className='text-gray-600'>
                                        <a href='mailto:support@doctime.com' className='hover:text-blue-500'>
                                            support@doctime.com
                                        </a>
                                    </p>
                                </div>
                            </div>

                            <div className='flex items-start gap-4'>
                                <FaClock className='text-blue-500 text-xl mt-1' />
                                <div>
                                    <h3 className='font-semibold mb-1'>Business Hours</h3>
                                    <p className='text-gray-600'>
                                        Monday - Friday: 9:00 AM - 6:00 PM<br />
                                        Saturday: 10:00 AM - 4:00 PM<br />
                                        Sunday: Closed
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className='bg-white rounded-2xl shadow-lg p-8'>
                        <h2 className='text-2xl font-bold mb-6'>Send us a Message</h2>
                        
                        <form onSubmit={handleSubmit} className='space-y-6'>
                            <div>
                                <label htmlFor='name' className='block text-sm font-medium text-gray-700 mb-1'>
                                    Your Name
                                </label>
                                <input
                                    type='text'
                                    id='name'
                                    name='name'
                                    required
                                    value={formData.name}
                                    onChange={handleChange}
                                    className='w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500'
                                    placeholder='John Doe'
                                />
                            </div>

                            <div>
                                <label htmlFor='email' className='block text-sm font-medium text-gray-700 mb-1'>
                                    Your Email
                                </label>
                                <input
                                    type='email'
                                    id='email'
                                    name='email'
                                    required
                                    value={formData.email}
                                    onChange={handleChange}
                                    className='w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500'
                                    placeholder='john@example.com'
                                />
                            </div>

                            <div>
                                <label htmlFor='subject' className='block text-sm font-medium text-gray-700 mb-1'>
                                    Subject
                                </label>
                                <input
                                    type='text'
                                    id='subject'
                                    name='subject'
                                    required
                                    value={formData.subject}
                                    onChange={handleChange}
                                    className='w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500'
                                    placeholder='How can we help?'
                                />
                            </div>

                            <div>
                                <label htmlFor='message' className='block text-sm font-medium text-gray-700 mb-1'>
                                    Message
                                </label>
                                <textarea
                                    id='message'
                                    name='message'
                                    required
                                    rows={6}
                                    value={formData.message}
                                    onChange={handleChange}
                                    className='w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500'
                                    placeholder='Your message here...'
                                />
                            </div>

                            <button
                                type='submit'
                                disabled={loading}
                                className='w-full btn bg-[#176AE5] text-white font-bold text-lg rounded-full py-3 hover:bg-[#1354b8] transition disabled:bg-gray-400'
                            >
                                {loading ? 'Sending...' : 'Send Message'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactUs;
