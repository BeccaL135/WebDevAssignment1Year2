'use strict';

const patientList = document.querySelector('#patientList');
const patientForm = document.querySelector('#patientForm');
const addPatientButton = document.querySelector('#addPatientButton');
const cancelButton = document.querySelector('#cancelButton');

// Buttons and form are placeholders for now.
addPatientButton.addEventListener('click', () => {
  document.querySelector('#firstName').focus();
});

cancelButton.addEventListener('click', () => {
  patientForm.reset();
});

patientForm.addEventListener('submit', (event) => {
  event.preventDefault();
});