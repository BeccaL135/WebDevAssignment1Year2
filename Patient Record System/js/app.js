'use strict';

const STORAGE_KEY = 'medical-practice-patients';
const patientList = document.querySelector('#patientRows');
const emptyState = document.querySelector('#emptyState');
const successMessage = document.querySelector('#successMessage');
const formErrors = document.querySelector('#formErrors');
const patientDisplay = document.querySelector('#patientDisplay');
const patientMessage = document.querySelector('#patientMessage');
const patientForm = document.querySelector('#patientForm');
const addPatientButton = document.querySelector('#addPatientButton');
const cancelButton = document.querySelector('#cancelButton');
const searchInput = document.querySelector('#searchInput');
const tableArea = document.querySelector('#tableArea');
const noResults = document.querySelector('#noResults');
const detailsPanel = document.querySelector('#detailsPanel');
const detailsContent = document.querySelector('#detailsContent');
const detailsTitle = document.querySelector('#detailsTitle');
const formTitle = document.querySelector('#form-title');
const saveButton = document.querySelector('#saveButton');
const editPatientButton = document.querySelector('#editPatientButton');
const deletePatientButton = document.querySelector('#deletePatientButton');
const deleteConfirmation = document.querySelector('#deleteConfirmation');
const confirmDeleteButton = document.querySelector('#confirmDeleteButton');
const cancelDeleteButton = document.querySelector('#cancelDeleteButton');
const categoryFilter = document.querySelector('#categoryFilter');
const sortSelect = document.querySelector('#sortSelect');

let patients = loadPatients();
let selectedPatientId = null;
let editingPatientId = null;

renderPatients();

addPatientButton.addEventListener('click', () => {
  document.querySelector('#firstName').focus();
});

cancelButton.addEventListener('click', () => {
  patientForm.reset();
  editingPatientId = null;
  formTitle.textContent = 'Patient form';
  saveButton.textContent = 'Save patient';
  clearValidationErrors();
  clearMessage();
});

searchInput.addEventListener('input', renderPatients);

categoryFilter.addEventListener('change', renderPatients);
sortSelect.addEventListener('change', renderPatients);

patientList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-patient-id]');
  if (!button) return;

  const patient = patients.find((record) => record.id === button.dataset.patientId);
  if (patient) showPatientDetails(patient);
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

  const originalPatient = editingPatientId
    ? patients.find((patient) => patient.id === editingPatientId)
    : null;

  const patient = createPatient(
    data,
    patients.map((record) => record.id),
    originalPatient
  );

  const updatedPatients = originalPatient ? patients.map((record) => record.id === editingPatientId ? patient : record): [...patients, patient];

  try {
    const patientData = JSON.stringify(updatedPatients);
    localStorage.setItem(STORAGE_KEY, patientData);
    sessionStorage.setItem(STORAGE_KEY, patientData);
    patients = updatedPatients;
  } catch (error) {
    showMessage(
      'The patient could not be saved.',
      true
    );
    return;
  }

  renderPatients();
    patientForm.reset();
    editingPatientId = null;
    formTitle.textContent = 'Patient form';
    saveButton.textContent = 'Save patient';
    clearValidationErrors();
    nameButton.textContent =`${patient.firstName} ${patient.lastName}`;
    showPatientDetails(patient);
    showMessage(
    originalPatient
    ? `Patient updated. Patient ID: ${patient.id}`
    : `Patient saved successfully. Patient ID: ${patient.id}`
    );
        console.log(
    'Saved Patients:',
    JSON.parse(localStorage.getItem(STORAGE_KEY))
    );
});

editPatientButton.addEventListener('click', () => {
  const patient = patients.find((record) => record.id === selectedPatientId);
  if (!patient) return;

  editingPatientId = patient.id;
  formTitle.textContent = 'Edit patient';
  saveButton.textContent = 'Save changes';

  for (const field of [
    'firstName',
    'lastName',
    'dateOfBirth',
    'sex',
    'height',
    'weight',
    'mobile',
    'email',
    'healthInfo'
  ]) {
    patientForm.elements[field].value = patient[field] ?? '';
  }

  deleteConfirmation.hidden = true;
  clearValidationErrors();
  clearMessage();
  document.querySelector('#firstName').focus();
});

deletePatientButton.addEventListener('click', () => {
  deleteConfirmation.hidden = false;
});

cancelDeleteButton.addEventListener('click', () => {
  deleteConfirmation.hidden = true;
});

confirmDeleteButton.addEventListener('click', () => {
  const updatedPatients = patients.filter(
    (patient) => patient.id !== selectedPatientId
  );

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPatients));
    patients = updatedPatients;
    selectedPatientId = null;
    detailsPanel.hidden = true;
    deleteConfirmation.hidden = true;
    renderPatients();
    showMessage('Patient record deleted.');
  } catch (error) {
    showMessage('The patient could not be deleted from this browser. Check browser storage and try again.', true);
  }
});

function loadPatients() {
  try {
    const localData = localStorage.getItem(STORAGE_KEY);
    const sessionData = sessionStorage.getItem(STORAGE_KEY);
    const savedRecords = localStorage.getItem(STORAGE_KEY);
    if (!savedRecords) {
      return [];
    }
    const parsedRecords = JSON.parse(savedRecords);
    if (!Array.isArray(parsedRecords)) {
      return [];
    }
    return parsedRecords;
    } catch (error) {
        console.error(error);
    showMessage('Saved patient records could not be loaded from this browser.', true);
    return [];
  }
}

function renderPatients() {
  renderStatistics();

  const query = searchInput.value.trim().toLocaleLowerCase('en-GB');
  const selectedCategory = categoryFilter.value;
  const sortOrder = sortSelect.value;

  const matchingPatients = patients.filter((patient) => {
    const searchableText = [
      patient.firstName,
      patient.lastName,
      patient.id,
      patient.email,
      patient.mobile
    ].join(' ').toLocaleLowerCase('en-GB');

    const bmi = calculateBMI(patient.height, patient.weight);
    const category = getBMICategory(bmi);
    const matchesSearch = searchableText.includes(query);
    const matchesCategory =
      selectedCategory === 'all' ||
      getBMICategory(calculateBMI(patient.height, patient.weight)) === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const sortFunctions = {
    'name-asc': (a, b) =>
      `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`, 'en-GB'),
    'name-desc': (a, b) =>
      `${b.lastName} ${b.firstName}`.localeCompare(`${a.lastName} ${a.firstName}`, 'en-GB'),
    'age-desc': (a, b) => calculateAge(b.dateOfBirth) - calculateAge(a.dateOfBirth),
    'age-asc': (a, b) => calculateAge(a.dateOfBirth) - calculateAge(b.dateOfBirth),
    'bmi-desc': (a, b) =>
      calculateBMI(b.height, b.weight) - calculateBMI(a.height, a.weight),
    'bmi-asc': (a, b) =>
      calculateBMI(a.height, a.weight) - calculateBMI(b.height, b.weight)
  };

  matchingPatients.sort(sortFunctions[sortOrder]|| sortFunctions['name-asc']);

  patientList.replaceChildren();
  emptyState.hidden = patients.length > 0;
  tableArea.hidden = matchingPatients.length === 0;
  noResults.hidden = patients.length === 0 || matchingPatients.length > 0;

  for (const patient of matchingPatients) {
    const row = document.createElement('tr');

    const nameCell = document.createElement('td');
    const nameButton = document.createElement('button');
    nameButton.type = 'button';
    nameButton.className = 'patient-name-button';
    nameButton.dataset.patientId = patient.id;
    nameButton.textContent = `${patient.firstName} ${patient.lastName}`;
    nameCell.append(nameButton);

    const idCell = document.createElement('td');
    idCell.className = 'patient-id';
    idCell.textContent = patient.id;

    const ageCell = document.createElement('td');
    ageCell.textContent =calculateAge(patient.dateOfBirth);

    const bmi = calculateBMI(patient.height, patient.weight);

    const bmiCell = document.createElement('td');
    bmiCell.textContent = bmi.toFixed(1);

    const categoryCell = document.createElement('td');
    categoryCell.textContent = getBMICategory(bmi);

    const detailsCell = document.createElement('td');
    const detailsButton = document.createElement('button');
    detailsButton.type = 'button';
    detailsButton.className = 'view-button';
    detailsButton.dataset.patientId = patient.id;
    detailsButton.textContent = 'View';
    detailsCell.append(detailsButton);

    row.append(nameCell, idCell, ageCell, bmiCell, categoryCell, detailsCell);
    patientList.append(row);
  }
}

function renderStatistics() {
  document.querySelector('#totalPatients').textContent = patients.length;

  for (const sex of ['Male', 'Female']) {
    const group = patients.filter((patient) => patient.sex === sex);
    const average =
    group.length
        ? group.reduce(
        (total, patient) =>
            total + calculateBMI(patient.height, patient.weight),
        0
        ) / group.length
        : null;
    document.querySelector(`#avg${sex}`).textContent = average === null ? '—' : average.toFixed(1);
  }

  const femalePatientsAge50Plus = patients.filter((patient) => patient.sex === 'Female' && calculateAge(patient.dateOfBirth) >= 50).length;

  document.querySelector('#female50').textContent = femalePatientsAge50Plus;

  const categoryCounts = {
    Underweight: 0,
    Normal: 0,
    Overweight: 0,
    Obese: 0
  };

  for (const patient of patients) {
    const category = getBMICategory(calculateBMI(patient.height, patient.weight));
    if (Object.hasOwn(categoryCounts, category)) {
      categoryCounts[category] ++;
    }
  }

  document.querySelector('#countUnderweight').textContent = categoryCounts.Underweight;
  document.querySelector('#countNormal').textContent = categoryCounts.Normal;
  document.querySelector('#countOverweight').textContent = categoryCounts.Overweight;
  document.querySelector('#countObese').textContent = categoryCounts.Obese;
}

function showPatientDetails(patient, moveFocus = true) {
  selectedPatientId = patient.id;
  deleteConfirmation.hidden = true;

  const age = calculateAge(patient.dateOfBirth);
  const bmi = calculateBMI(patient.height, patient.weight);
  const category = getBMICategory(bmi);
  const details = [
    ['Patient ID', patient.id],
    ['First name', patient.firstName],
    ['Last name', patient.lastName],
    ['Date of birth', patient.dateOfBirth],
    ['Age', `${patient.age} years`],
    ['Sex', patient.sex],
    ['Height', `${patient.height} cm`],
    ['Weight', `${patient.weight} kg`],
    ['BMI', Number(patient.bmi).toFixed(1)],
    ['BMI category', patient.bmiCategory],
    ['Mobile', patient.mobile],
    ['Email', patient.email],
    ['Health information', patient.healthInfo || 'None provided']
    ]
    selectedPatientId = patient.id;
    ;

    detailsTitle.textContent = `Patient details: ${patient.firstName} ${patient.lastName}`;
    
    const list = document.createElement('dl');
    list.className = 'details-grid';

  for (const [label, value] of details) {
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    list.append(term, description);
  }

  detailsContent.replaceChildren(list);
  detailsPanel.hidden = false;
  if (moveFocus) {
    scrollToElement(detailsPanel);
    detailsPanel.focus();
  }
}

function formatDate(dateString) {
  if (!dateString) return 'Not recorded';

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);
  if (!match) return dateString;

  return `${match[3]}/${match[2]}/${match[1]}`;
}

function formatDateTime(dateString) {
  if (!dateString) return 'Not recorded';

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'Not recorded';

  return date.toLocaleString('en-GB');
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
function exportPatientsToCSV() {
  if (patients.length === 0) {
    showMessage('There are no patient records to export.', true);
    successMessage.focus();
    return;
  }

  const fields = [
    ['Patient ID', (patient) => patient.id],
    ['First name', (patient) => patient.firstName],
    ['Last name', (patient) => patient.lastName],
    ['Date of birth', (patient) => patient.dateOfBirth],
    ['Age', (patient) => calculateAge(patient.dateOfBirth)],
    ['Sex', (patient) => patient.sex],
    ['Height (cm)', (patient) => patient.height],
    ['Weight (kg)', (patient) => patient.weight],
    ['BMI', (patient) => {
      const bmi = calculateBMI(patient.height, patient.weight);
      return bmi === null ? '' : bmi.toFixed(1);
    }],
    ['BMI category', (patient) =>
      getBMICategory(calculateBMI(patient.height, patient.weight))],
    ['Mobile', (patient) => patient.mobile],
    ['Email', (patient) => patient.email],
    ['Health information', (patient) => patient.healthInfo],
    ['Created', (patient) => patient.createdAt]
  ];

  const csvCell = (value) => {
    let text = String(value ?? '');
    if (/^[\s]*[=+\-@]/.test(text)) {
      text = `'${text}`;
    }

    return `"${text.replace(/"/g, '""')}"`;
  };

  const rows = [
    fields.map(([heading]) => csvCell(heading)).join(','),
    ...patients.map((patient) =>
      fields.map(([, valueFor]) => csvCell(valueFor(patient))).join(',')
    )
  ];

  const blob = new Blob([`\uFEFF${rows.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = 'patient-records.csv';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  showMessage('CSV export downloaded.');
}
function scrollToElement(element) {
  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  element.scrollIntoView({
    behavior: reduceMotion ? 'auto' : 'smooth',
    block: 'start'
  });
}