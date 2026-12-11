'use strict';

function createPatient(details, existingIds = [], originalPatient = null) {
  const height = Number(details.height);
  const weight = Number(details.weight);
  const bmi = calculateBMI(height, weight);
  const now = new Date().toISOString();

  const id = originalPatient ? originalPatient.id : details.id || generateUniquePatientId(existingIds);

  const createdAt = originalPatient ? originalPatient.createdAt : details.createdAt || now;

  return {
    id,
    createdAt,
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
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOfBirth || '');
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const birthDate = new Date(Date.UTC(year, month - 1, day));

  if (
    birthDate.getUTCFullYear() !== year ||
    birthDate.getUTCMonth() !== month - 1 ||
    birthDate.getUTCDate() !== day
    ) {
        return null;
    }
    const date = new Date();

    const today = new Date();
    let age = today.getFullYear() - year;

    const birthdayHasNotPassed = today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day);
    if (birthdayHasNotPassed) {
    age -= 1;
  }
    return age;
}

function calculateBMI(heightCm, weightKg) {
  const height = Number(heightCm);
  const weight = Number(weightKg);

  if (
    !Number.isFinite(height) ||
    !Number.isFinite(weight) ||
    height <= 0 ||
    weight <= 0
  ) {
    return null;
  }

  const heightMetres = height / 100;
  return weight / (heightMetres * heightMetres);
}

function getBMICategory(bmi) {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}