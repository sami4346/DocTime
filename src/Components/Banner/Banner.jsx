import React from 'react';
import bannerImg from '../../assets/banner-img-1.png'

const Banner = () => {
    return (
        <div className='border-3 bg-linear-to-b from-[#FFFFFF]/0 to-[#FFFFFF]/100 border-white w-11/12 mx-auto rounded-3xl mb-20'>
            {/* title and description */}
            <div className='pt-8 lg:pt-16 w-3/4 mx-auto mb-6'>
                <h1 className='font-extrabold text-2xl lg:text-5xl text-center mb-4'>Dependable Care, Backed by Trusted <br className='hidden' />Professionals.</h1>
                <p className='font-medium text-center'>Our platform connects you with verified, experienced doctors across various specialties — all at your convenience. Whether it's a routine checkup or urgent consultation, book appointments in minutes and receive quality care you can trust.</p>
            </div>

            {/* image */}
            <div className='flex justify-center items-center pb-[64px] w-4/5 lg:w-4/6 mx-auto'>
                <img src={bannerImg} alt="Banner Image" className="aspect-video w-full object-cover" />
            </div>
        </div>
    );
};

export default Banner;