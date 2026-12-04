'use strict';

function createPatient(details) {
  const height = Number(details.height);
  const weight = Number(details.weight);
  const age = calculateAge(details.dateOfBirth);
  const bmi = calculateBMI(height, weight);

  return {
    firstName: details.firstName.trim(),
    lastName: details.lastName.trim(),
    dateOfBirth: details.dateOfBirth,
    age,
    sex: details.sex,
    height,
    weight,
    bmi,
    bmiCategory: getBMICategory(bmi),
    mobile: details.mobile.trim(),
    email: details.email.trim(),
    healthInfo: details.healthInfo.trim()
  };
}

function calculateAge(dateOfBirth) {
  const birthDate = new Date(`${dateOfBirth}T00:00:00`);
  const today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();
  const birthdayHasNotPassed =
    today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() &&
      today.getDate() < birthDate.getDate());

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