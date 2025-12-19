const MALE_PLACEHOLDER = '/images/default-doctor-male.svg';
const FEMALE_PLACEHOLDER = '/images/default-doctor-female.svg';
const NEUTRAL_PLACEHOLDER = '/images/default-doctor.png';

// Choose an avatar image for a doctor based on provided photo and gender.
export const getDoctorAvatar = (doctor = {}) => {
    const photo = doctor.image || doctor.photoURL;
    if (photo) return photo;

    const gender = (doctor.gender || '').toString().toLowerCase();
    if (gender === 'male') return MALE_PLACEHOLDER;
    if (gender === 'female') return FEMALE_PLACEHOLDER;

    return NEUTRAL_PLACEHOLDER;
};
