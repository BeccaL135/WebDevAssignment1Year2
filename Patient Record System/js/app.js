'use strict';

const patientDisplay = document.querySelector('#patientDisplay');
const patientMessage = document.querySelector('#patientMessage');
const patientForm = document.querySelector('#patientForm');
const addPatientButton = document.querySelector('#addPatientButton');
const cancelButton = document.querySelector('#cancelButton');

addPatientButton.addEventListener('click', () => {
  document.querySelector('#firstName').focus();
});

cancelButton.addEventListener('click', () => {
  patientForm.reset();
  patientDisplay.replaceChildren();
  patientMessage.textContent = 'Enter details in the form to display a sample record.';
});

patientForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(patientForm).entries());
  const errors = validatePatient(data);

  if (errors.length > 0) {
    patientMessage.textContent = errors.join(' ');
    patientDisplay.replaceChildren();
    return;
  }

  const patient = createPatient(data);
  displayPatient(patient);
});

function displayPatient(patient) {
  const details = [
    ['Name', `${patient.firstName} ${patient.lastName}`],
    ['Date of birth', patient.dateOfBirth],
    ['Age', `${patient.age} years`],
    ['Sex', patient.sex],
    ['Height', `${patient.height} cm`],
    ['Weight', `${patient.weight} kg`],
    ['BMI', patient.bmi.toFixed(1)],
    ['BMI category', patient.bmiCategory],
    ['Mobile', patient.mobile],
    ['Email', patient.email],
    ['Health information', patient.healthInfo || 'None provided']
  ];

  const list = document.createElement('dl');

  for (const [label, value] of details) {
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    list.append(term, description);
  }

  patientDisplay.replaceChildren(list);
  patientMessage.textContent = 'Patient details and calculations:';
}