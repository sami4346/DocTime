import React, { useState, useEffect } from 'react';
import Doctor from '../Doctor/Doctor';

const Doctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [filteredDoctors, setFilteredDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showAll, setShowAll] = useState(false);
    const [filters, setFilters] = useState({
        speciality: '',
        city: '',
        minFee: '',
        maxFee: '',
        day: '',
        searchQuery: ''
    });

    const specialities = ['Cardiologist', 'Dentist', 'Pediatrician', 'General Physician', 'Orthopedic Surgeon', 'Dermatologist', 'Neurologist', 'Psychiatrist'];
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    const fetchDoctors = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (filters.speciality) params.append('speciality', filters.speciality);
            if (filters.city) params.append('city', filters.city);
            if (filters.minFee) params.append('minFee', filters.minFee);
            if (filters.maxFee) params.append('maxFee', filters.maxFee);
            if (filters.day) params.append('day', filters.day);
            
            const url = `${import.meta.env.VITE_API_BASE || 'http://localhost:5000'}/api/doctors${params.toString() ? '?' + params.toString() : ''}`;
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error('Failed to fetch doctors');
            }
            const data = await response.json();
            setDoctors(data);
            setError('');
        } catch (err) {
            console.error(err);
            setError(err.message || 'Failed to fetch doctors');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, [filters.speciality, filters.city, filters.minFee, filters.maxFee, filters.day]);

    useEffect(() => {
        applyFilters();
    }, [doctors, filters.searchQuery]);


    const applyFilters = () => {
        let filtered = [...doctors];
        
        // Apply search query filter (search in name, speciality, hospital)
        if (filters.searchQuery) {
            const query = filters.searchQuery.toLowerCase();
            filtered = filtered.filter(doctor => 
                doctor.name?.toLowerCase().includes(query) ||
                doctor.speciality?.toLowerCase().includes(query) ||
                doctor.hospital?.toLowerCase().includes(query)
            );
        }
        
        setFilteredDoctors(filtered);
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const clearFilters = () => {
        setFilters({
            speciality: '',
            city: '',
            minFee: '',
            maxFee: '',
            day: '',
            searchQuery: ''
        });
    };

    if (loading) return (
        <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4">Loading doctors...</p>
        </div>
    );

    if (error) return (
        <div className="text-red-500 text-center py-8">
            <p>{error}</p>
            <button 
                onClick={fetchDoctors}
                className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
                Try Again
            </button>
        </div>
    );

    if (!doctors.length) return (
        <div className="text-center py-8">
            <p className="text-gray-600">No doctors available at the moment.</p>
            <p className="text-sm text-gray-500 mt-2">Check back later or contact support for assistance.</p>
        </div>
    );

    const visibleDoctors = showAll ? filteredDoctors : filteredDoctors.slice(0, 6);

    const handleToggle = () => {
        setShowAll(prev => !prev);
    }

    return (
        <div>
            {/* Filter Section */}
            <div className='bg-white rounded-2xl p-6 mb-8 shadow-sm'>
                <div className='flex flex-wrap items-center justify-between gap-4 mb-4'>
                    <h3 className='font-bold text-xl'>Search & Filter Doctors</h3>
                    <button onClick={clearFilters} className='btn btn-sm btn-outline'>Clear Filters</button>
                </div>
                
                {/* Search Bar */}
                <div className='mb-4'>
                    <input 
                        type="text" 
                        placeholder="Search by name, specialty, or hospital..." 
                        className="input input-bordered w-full"
                        value={filters.searchQuery}
                        onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                    />
                </div>

                {/* Filters */}
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
                    <div>
                        <label className='label'>Specialization</label>
                        <select 
                            className='select select-bordered w-full'
                            value={filters.speciality}
                            onChange={(e) => handleFilterChange('speciality', e.target.value)}
                        >
                            <option value=''>All Specializations</option>
                            {specialities.map(spec => (
                                <option key={spec} value={spec}>{spec}</option>
                            ))}
                        </select>
                    </div>
                    
                    <div>
                        <label className='label'>City</label>
                        <input 
                            type="text" 
                            placeholder="Enter city"
                            className="input input-bordered w-full"
                            value={filters.city}
                            onChange={(e) => handleFilterChange('city', e.target.value)}
                        />
                    </div>

                    <div>
                        <label className='label'>Min Fee</label>
                        <input 
                            type="number" 
                            placeholder="Min"
                            className="input input-bordered w-full"
                            value={filters.minFee}
                            onChange={(e) => handleFilterChange('minFee', e.target.value)}
                        />
                    </div>

                    <div>
                        <label className='label'>Max Fee</label>
                        <input 
                            type="number" 
                            placeholder="Max"
                            className="input input-bordered w-full"
                            value={filters.maxFee}
                            onChange={(e) => handleFilterChange('maxFee', e.target.value)}
                        />
                    </div>

                    <div>
                        <label className='label'>Available Day</label>
                        <select 
                            className='select select-bordered w-full'
                            value={filters.day}
                            onChange={(e) => handleFilterChange('day', e.target.value)}
                        >
                            <option value=''>Any Day</option>
                            {days.map(day => (
                                <option key={day} value={day}>{day}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Results Count */}
            <div className='mb-4'>
                <p className='text-sm opacity-70'>
                    Showing {filteredDoctors.length} doctor{filteredDoctors.length !== 1 ? 's' : ''}
                </p>
            </div>

            {/* Doctors Grid */}
            {filteredDoctors.length === 0 ? (
                <div className='text-center py-8'>
                    <p className='text-gray-600'>No doctors found matching your criteria.</p>
                    <button onClick={clearFilters} className='mt-4 btn btn-sm btn-primary'>Clear Filters</button>
                </div>
            ) : (
                <>
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center w-4/5 md:w-full mx-auto'>
                        {
                            visibleDoctors.map(doctor => <Doctor key={doctor.uid} doctor={doctor}></Doctor>)
                        }
                    </div>
                    {filteredDoctors.length > 6 && (
                        <div className='text-center mt-[48px]'>
                            <button onClick={handleToggle}
                                className="btn  btn-outline rounded-3xl bg-[#176AE5] text-white hover:bg-white hover:text-[#176AE5] hover:border-2 hover:border-[#176AE5] text-[20px] font-bold p-6 ">
                                {showAll ? 'Show Less' : 'View All Doctors'}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Doctors;
