'use strict';

const STORAGE_KEY = 'medical-practice-patients';
const patientList = document.querySelector('#patientList');
const emptyState = document.querySelector('#emptyState');
const successMessage = document.querySelector('#successMessage');
const formErrors = document.querySelector('#formErrors');
const patientDisplay = document.querySelector('#patientDisplay');
const patientMessage = document.querySelector('#patientMessage');
const patientForm = document.querySelector('#patientForm');
const addPatientButton = document.querySelector('#addPatientButton');
const cancelButton = document.querySelector('#cancelButton');

let patients = loadPatients();

renderPatients();

addPatientButton.addEventListener('click', () => {
  document.querySelector('#firstName').focus();
});

cancelButton.addEventListener('click', () => {
  patientForm.reset();
  clearValidationErrors();
  clearMessage();
});

patientForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(patientForm).entries());
  const errors = validatePatient(data);

    showValidationErrors(errors);
        if (errors.length > 0) {
            clearMessage();
        return;
    }

  const patient = createPatient(data, patients.map((record) => record.id));
  const updatedPatients = [...patients, patient];

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPatients));
    patients = updatedPatients;
    renderPatients();
    patientForm.reset();
    clearValidationErrors();
    showMessage(`Patient saved successfully. Patient ID: ${patient.id}`);
  } catch (error) {
    showMessage('The patient could not be saved in this browser. Check browser storage and try again.', true);
  }
});

patientForm.addEventListener('input', () => {
  if (!formErrors.hidden) {
    const data = Object.fromEntries(new FormData(patientForm).entries());
    showValidationErrors(validatePatient(data), false);
  }
});

function loadPatients() {
  try {
    const savedRecords = localStorage.getItem(STORAGE_KEY);
    if (!savedRecords) {
      return [];
    }
    const parsedRecords = JSON.parse(savedRecords);
    if (!Array.isArray(parsedRecords)) {
      throw new Error('Saved patient data is not a list.');
    }
    return parsedRecords.filter((patient) => patient && patient.id);
  } catch (error) {
    showMessage('Saved patient records could not be loaded from this browser.', true);
    return [];
  }
}

function renderPatients() {
  patientList.replaceChildren();
  emptyState.hidden = patients.length > 0;
  for (const patient of patients) {
    const card = document.createElement('article');
    card.className = 'patient-card';
    const name = document.createElement('h3');
    name.textContent = `${patient.firstName} ${patient.lastName}`;
    const id = document.createElement('p');
    id.className = 'patient-id';
    id.textContent = `Patient ID: ${patient.id}`;
    const age = document.createElement('p');
    age.textContent = `Age: ${patient.age}`;
    const bmi = document.createElement('p');
    bmi.textContent = `BMI: ${Number(patient.bmi).toFixed(1)} (${patient.bmiCategory})`;
    card.append(name, id, age, bmi);
    patientList.append(card);
  }
}

function showValidationErrors(errors, moveFocus = true) {
  formErrors.replaceChildren();
  patientForm.querySelectorAll('[aria-invalid="true"]').forEach((field) => {
    field.removeAttribute('aria-invalid');
  });
  if (errors.length === 0) {
    formErrors.hidden = true;
    return;
  }

  const list = document.createElement('ul');

  for (const error of errors) {
    const item = document.createElement('li');
    item.textContent = error.message;
    list.append(item);
    const field = patientForm.elements.namedItem(error.field);
    if (field) {
      field.setAttribute('aria-invalid', 'true');
    }
  }
  formErrors.append(list);
  formErrors.hidden = false;
  if (moveFocus) {
    formErrors.focus();
  }
}

function clearValidationErrors() {
  formErrors.replaceChildren();
  formErrors.hidden = true;
  patientForm.querySelectorAll('[aria-invalid="true"]').forEach((field) => {
    field.removeAttribute('aria-invalid');
  });
}

function showMessage(message, isError = false) {
  successMessage.textContent = message;
  successMessage.classList.toggle('error-message', isError);
  successMessage.hidden = false;
}

function clearMessage() {
  successMessage.textContent = '';
  successMessage.classList.remove('error-message');
  successMessage.hidden = true;
}