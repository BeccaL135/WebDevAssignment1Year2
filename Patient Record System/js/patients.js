'use strict';

function createPatient(details, existingIds = [], originalPatient = null) {
  const height = Number(details.height);
  const weight = Number(details.weight);
  const bmi = calculateBMI(height, weight);
  const now = new Date().toISOString();

  const id = originalPatient
    ? originalPatient.id
    : details.id || generateUniquePatientId(existingIds);

  const createdAt = originalPatient
    ? originalPatient.createdAt
    : details.createdAt || now;

  return {
    id,
    firstName: details.firstName.trim(),
    lastName: details.lastName.trim(),
    dateOfBirth: details.dateOfBirth,
    age: calculateAge(details.dateOfBirth),
    sex: details.sex,
    height,
    weight,
    bmi,
    bmiCategory: getBMICategory(bmi),
    mobile: details.mobile.trim(),
    email: details.email.trim(),
    healthInfo: (details.healthInfo || '').trim()
  };
}

function generateUniquePatientId(existingIds) {
  let id;
  do {
    const randomPart = globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : Math.random().toString(36).slice(2, 10);
    id = `PAT-${Date.now()}-${randomPart}`;
  } while (existingIds.includes(id));
  return id;
}

function calculateAge(dateOfBirth) {
  const birthDate = new Date(`${dateOfBirth}T00:00:00`);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const birthdayHasNotPassed =
    today.getMonth() < birthDate.getMonth() || (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate());
  if (birthdayHasNotPassed) {
    age -= 1;
  }
  return age;
}

function calculateBMI(heightCm, weightKg) {
  const heightMetres = heightCm / 100;
  return weightKg / (heightMetres * heightMetres);
}

function getBMICategory(bmi) {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}