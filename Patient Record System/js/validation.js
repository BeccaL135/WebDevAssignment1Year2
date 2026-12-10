'use strict';

function validatePatient(data) {
  const errors = [];
  const namePattern = /^[\p{L}][\p{L}\p{M} '-]*[\p{L}]$/u;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const firstName = (data.firstName || '').trim();
  const lastName = (data.lastName || '').trim();

  if (!firstName) {
    errors.push({ field: 'firstName', message: 'Enter a first name.' });
  } else if (firstName.length < 2 || firstName.length > 20 || !namePattern.test(firstName)) {
    errors.push({
      field: 'firstName',
      message: 'First name must be 2–20 characters and use letters, spaces, hyphens or apostrophes.'
    });
  }

    if (!lastName) {
    errors.push({ field: 'lastName', message: 'Enter a last name.' });
  } else if (lastName.length < 2 || lastName.length > 20 || !namePattern.test(lastName)) {
    errors.push({
      field: 'lastName',
      message: 'Last name must be 2–30 characters and use letters, spaces, hyphens or apostrophes.'
    });
  }

  const date = data.dateOfBirth || '';
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const age = calculateAge(date);

if (!dateMatch || age === null) {
    errors.push({
      field: 'dateOfBirth',
      message: 'Enter a real date of birth.'
    });
  } else {
    const today = new Date();
    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-');

    if (date > todayString) {
      errors.push({
        field: 'dateOfBirth',
        message: 'Date of birth cannot be in the future.'
      });
    } else if (age < 0 || age > 120) {
      errors.push({
        field: 'dateOfBirth',
        message: 'Age must be between 0 and 120 years.'
      });
    }
  }
  
  if (!['Female', 'Male', 'Other'].includes(data.sex)) {
    errors.push({ field: 'sex', message: 'Choose an option for sex.' });
  }

  const height = Number(data.height);
  if (!data.height || !Number.isFinite(height) || height < 30 || height > 200) {
    errors.push({ field: 'height', message: 'Height must be a number between 30 and 200 cm.' });
  }

  const weight = Number(data.weight);
  if (!data.weight || !Number.isFinite(weight) || weight < 1 || weight > 200) {
    errors.push({ field: 'weight', message: 'Weight must be a number between 1 and 200 kg.' });
  }

  const mobile = (data.mobile || '').replace(/[\s()-]/g, '');
  if (!/^07\d{9}$/.test(mobile)) {
    errors.push({ field: 'mobile', message: 'Enter an 11-digit UK mobile number beginning with 07.' });
  }

  if (!emailPattern.test((data.email || '').trim())) {
    errors.push({ field: 'email', message: 'Enter a valid email address.' });
  }

  return errors;
}


