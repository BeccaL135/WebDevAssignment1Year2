'use strict';

function validatePatient(data) {
  const errors = [];

  const requiredFields = [
    ['firstName', 'First name'],
    ['lastName', 'Last name'],
    ['dateOfBirth', 'Date of birth'],
    ['sex', 'Sex'],
    ['height', 'Height'],
    ['weight', 'Weight'],
    ['mobile', 'Mobile'],
    ['email', 'Email']
  ];

  for (const [field, label] of requiredFields) {
    if (!String(data[field] || '').trim()) {
      errors.push(`${label} is required.`);
    }
  }

  if (data.height && !Number.isFinite(Number(data.height))) {
    errors.push('Height must be a number.');
  }

  if (data.weight && !Number.isFinite(Number(data.weight))) {
    errors.push('Weight must be a number.');
  }

  return errors;
}