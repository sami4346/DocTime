import React, { useState, useEffect } from 'react';
import successDoctor from '../../assets/success-doctor.png';
import successReview from '../../assets/success-review.png';
import successPatients from '../../assets/success-patients.png'
import successStaffs from '../../assets/success-staffs.png'
import CountUp from 'react-countup';


const MedicalServices = () => {
    const [statistics, setStatistics] = useState({
        totalDoctors: 0,
        totalReviews: 0,
        totalPatients: 0,
        totalStaffs: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStatistics = async () => {
            try {
                const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/statistics`);
                if (res.ok) {
                    const data = await res.json();
                    setStatistics({
                        totalDoctors: data.totalDoctors || 0,
                        totalReviews: data.totalReviews || 0,
                        totalPatients: data.totalPatients || 0,
                        totalStaffs: data.totalStaffs || 0
                    });
                }
            } catch (error) {
                console.error('Error fetching statistics:', error);
                // Keep default values of 0 on error
            } finally {
                setLoading(false);
            }
        };

        fetchStatistics();
    }, []);

    return (
        <div className='grid md:grid-cols-2 lg:grid-cols-4 gap-6 justify-center items-center'>
            <div className="card bg-base-100 w-full shadow-sm rounded-2xl flex items-start px-12 py-10">
                <figure>
                    <img
                        src={successDoctor}
                        alt="Success Doctor" />
                </figure>
                <div>
                    <h2 className='text-[64px] font-extrabold'>
                        {loading ? (
                            <span className='text-gray-400'>-</span>
                        ) : (
                            <>
                                <CountUp end={statistics.totalDoctors} duration={2.5} delay={0.5} />+
                            </>
                        )}
                    </h2>
                    <p className='font-semibold text-2xl opacity-60'>Total Doctors</p>
                </div>
            </div>

            <div className="card bg-base-100 w-full shadow-sm rounded-2xl flex items-start px-12 py-10">
                <figure>
                    <img
                        src={successReview}
                        alt="Success Review" />
                </figure>
                <div>
                    <h2 className='text-[64px] font-extrabold'>
                        {loading ? (
                            <span className='text-gray-400'>-</span>
                        ) : (
                            <>
                                <CountUp end={statistics.totalReviews} duration={2.5} delay={0.5} />+
                            </>
                        )}
                    </h2>
                    <p className='font-semibold text-2xl opacity-60'>Total Reviews</p>
                </div>
            </div>

            <div className="card bg-base-100 w-full shadow-sm rounded-2xl flex items-start px-12 py-10">
                <figure>
                    <img
                        src={successPatients}
                        alt="Success Patients" />
                </figure>
                <div>
                    <h2 className='text-[64px] font-extrabold'>
                        {loading ? (
                            <span className='text-gray-400'>-</span>
                        ) : (
                            <>
                                <CountUp end={statistics.totalPatients} duration={2.5} delay={0.5} />+
                            </>
                        )}
                    </h2>
                    <p className='font-semibold text-2xl opacity-60'>Total Patients</p>
                </div>
            </div>

            <div className="card bg-base-100 w-full shadow-sm rounded-2xl flex items-start px-12 py-10">
                <figure>
                    <img
                        src={successStaffs}
                        alt="Success Staffs" />
                </figure>
                <div>
                    <h2 className='text-[64px] font-extrabold'>
                        {loading ? (
                            <span className='text-gray-400'>-</span>
                        ) : (
                            <>
                                <CountUp end={statistics.totalStaffs} duration={2.5} delay={0.5} />+
                            </>
                        )}
                    </h2>
                    <p className='font-semibold text-2xl opacity-60'>Total Staffs</p>
                </div>
            </div>
        </div>
    );
};

export default MedicalServices;