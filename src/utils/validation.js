const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9]{10}$/;

export function validateLoginForm({ email, password }) {
  const errors = {};

  if (!email || !email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
}

export function validateRegistrationForm({
  fullName,
  email,
  phone,
  ward,
  address,
  password,
  confirmPassword,
  acceptTerms,
}) {
  const errors = {};

  if (!fullName || fullName.trim().length < 3) {
    errors.fullName = 'Full name must be at least 3 characters.';
  }

  if (!email || !email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  const digitsOnlyPhone = String(phone || '').replace(/\D/g, '');
  if (!digitsOnlyPhone) {
    errors.phone = '10-digit mobile number is required.';
  } else if (!PHONE_REGEX.test(digitsOnlyPhone)) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }

  if (!ward) {
    errors.ward = 'Please select your municipal ward.';
  }

  if (!address || address.trim().length < 10) {
    errors.address = 'Enter a complete residential correspondence address.';
  }

  if (!password) {
    errors.password = 'Create a password.';
  } else if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!acceptTerms) {
    errors.acceptTerms =
      'Please acknowledge the local browser storage notice to continue.';
  }

  return errors;
}

export function validateProfileForm({ fullName, email, phone, ward, address }) {
  const errors = {};

  if (!fullName || fullName.trim().length < 3) {
    errors.fullName = 'Full name must be at least 3 characters.';
  }

  if (!email || !email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  const digitsOnlyPhone = String(phone || '').replace(/\D/g, '');
  if (!digitsOnlyPhone) {
    errors.phone = '10-digit mobile number is required.';
  } else if (!PHONE_REGEX.test(digitsOnlyPhone)) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }

  if (!ward) {
    errors.ward = 'Please select your municipal ward.';
  }

  if (!address || address.trim().length < 10) {
    errors.address = 'Enter a complete residential correspondence address.';
  }

  return errors;
}

export function validatePropertyForm({
  propertyId,
  propertyName,
  propertyType,
  occupancy,
  ward,
  zone,
  address,
  builtUpAreaSqFt,
  plotAreaSqFt,
  floors,
  buildingAgeYears,
}) {
  const errors = {};

  if (!propertyId || propertyId.trim().length < 4) {
    errors.propertyId =
      'Enter a Property ID of at least 4 characters (e.g., PID-2026-001).';
  }

  if (!propertyName || propertyName.trim().length < 3) {
    errors.propertyName = 'Property name must be at least 3 characters.';
  }

  if (!propertyType) {
    errors.propertyType = 'Select a property type.';
  }

  if (!occupancy) {
    errors.occupancy = 'Select an occupancy category.';
  }

  if (!ward) {
    errors.ward = 'Select a municipal ward.';
  }

  if (!zone) {
    errors.zone = 'Select a municipal zone.';
  }

  if (!address || address.trim().length < 10) {
    errors.address = 'Enter a complete property address (at least 10 characters).';
  }

  const builtUp = Number(builtUpAreaSqFt);
  if (!builtUpAreaSqFt || Number.isNaN(builtUp) || builtUp < 100) {
    errors.builtUpAreaSqFt = 'Enter a built-up area of at least 100 sq. ft.';
  } else if (builtUp > 500000) {
    errors.builtUpAreaSqFt = 'Built-up area must not exceed 500,000 sq. ft.';
  }

  const plotArea = Number(plotAreaSqFt);
  if (!plotAreaSqFt || Number.isNaN(plotArea) || plotArea < 100) {
    errors.plotAreaSqFt = 'Enter a plot area of at least 100 sq. ft.';
  } else if (plotArea > 1000000) {
    errors.plotAreaSqFt = 'Plot area must not exceed 1,000,000 sq. ft.';
  }

  const floorCount = Number(floors);
  if (!floors || Number.isNaN(floorCount) || floorCount < 1 || floorCount > 100) {
    errors.floors = 'Enter a valid floor count between 1 and 100.';
  }

  const age = Number(buildingAgeYears);
  if (
    buildingAgeYears === '' ||
    buildingAgeYears === null ||
    buildingAgeYears === undefined ||
    Number.isNaN(age) ||
    age < 0 ||
    age > 150
  ) {
    errors.buildingAgeYears = 'Enter building age between 0 and 150 years.';
  }

  return errors;
}
