import { todayIsoDate } from './formatters'

// These rules mirror the backend (EmployeeRequestDto.cs) so users get instant feedback.
// The backend still validates everything, because a browser can never be fully trusted.
const NAME_PATTERN = /^[\p{L} .'-]+$/u
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^\+?[0-9\s\-()]{7,20}$/

export const GENDER_OPTIONS = ['Male', 'Female', 'Other']

export const emptyEmployeeForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  gender: '',
  dateOfBirth: '',
  jobTitle: '',
  salary: '',
  hireDate: '',
  departmentId: '',
  address: '',
  isActive: true,
}

/** Converts an employee from the API into form values (everything as strings for the inputs). */
export function employeeToFormValues(employee) {
  return {
    firstName: employee.firstName,
    lastName: employee.lastName,
    email: employee.email,
    phone: employee.phone,
    gender: employee.gender,
    dateOfBirth: employee.dateOfBirth,
    jobTitle: employee.jobTitle,
    salary: String(employee.salary),
    hireDate: employee.hireDate,
    departmentId: String(employee.departmentId),
    address: employee.address ?? '',
    isActive: employee.isActive,
  }
}

/** Converts form values into the JSON body the API expects. */
export function formValuesToPayload(values) {
  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    gender: values.gender,
    dateOfBirth: values.dateOfBirth || null,
    jobTitle: values.jobTitle.trim(),
    salary: values.salary === '' ? null : Number(values.salary),
    hireDate: values.hireDate || null,
    departmentId: values.departmentId === '' ? null : Number(values.departmentId),
    address: values.address.trim() || null,
    isActive: values.isActive,
  }
}

function validateName(value, label) {
  const name = value.trim()
  if (!name) return `${label} is required.`
  if (name.length > 50) return `${label} cannot exceed 50 characters.`
  if (!NAME_PATTERN.test(name)) return `${label} can only contain letters, spaces, apostrophes, periods and hyphens.`
  return null
}

function yearsBefore(isoDate, years) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return `${year - years}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** Returns an object like { email: 'Please enter a valid email address.' }. Empty object = valid. */
export function validateEmployee(values) {
  const errors = {}
  const today = todayIsoDate()

  const firstNameError = validateName(values.firstName, 'First name')
  if (firstNameError) errors.firstName = firstNameError

  const lastNameError = validateName(values.lastName, 'Last name')
  if (lastNameError) errors.lastName = lastNameError

  const email = values.email.trim()
  if (!email) errors.email = 'Email is required.'
  else if (email.length > 100) errors.email = 'Email cannot exceed 100 characters.'
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Please enter a valid email address.'

  const phone = values.phone.trim()
  if (!phone) errors.phone = 'Phone number is required.'
  else if (!PHONE_PATTERN.test(phone))
    errors.phone = 'Use 7-20 digits; spaces, dashes, brackets and a leading + are allowed.'

  if (!GENDER_OPTIONS.includes(values.gender)) errors.gender = 'Please select a gender.'

  // "yyyy-MM-dd" strings can be compared alphabetically, which is the same as comparing dates.
  if (!values.dateOfBirth) errors.dateOfBirth = 'Date of birth is required.'
  else if (values.dateOfBirth < '1900-01-01') errors.dateOfBirth = 'Please enter a realistic date of birth.'
  else if (values.dateOfBirth > yearsBefore(today, 18)) errors.dateOfBirth = 'Employee must be at least 18 years old.'

  const jobTitle = values.jobTitle.trim()
  if (!jobTitle) errors.jobTitle = 'Job title is required.'
  else if (jobTitle.length > 100) errors.jobTitle = 'Job title cannot exceed 100 characters.'

  const salary = Number(values.salary)
  if (values.salary === '') errors.salary = 'Salary is required.'
  else if (Number.isNaN(salary) || salary < 1 || salary > 100_000_000)
    errors.salary = 'Salary must be between 1 and 100,000,000.'

  if (!values.hireDate) errors.hireDate = 'Hire date is required.'
  else if (values.hireDate > today) errors.hireDate = 'Hire date cannot be in the future.'
  else if (values.dateOfBirth && values.hireDate <= values.dateOfBirth)
    errors.hireDate = 'Hire date must be after the date of birth.'

  if (!values.departmentId) errors.departmentId = 'Please select a department.'

  if (values.address.trim().length > 250) errors.address = 'Address cannot exceed 250 characters.'

  return errors
}

/** Phone and address only. Mirrors EmployeeSelfUpdateDto. */
export function validatePersonalInfo({ phone, address }) {
  const errors = {}
  if (!phone || !PHONE_PATTERN.test(phone.trim())) {
    errors.phone = 'Phone number must be 7-20 characters and contain only digits, spaces, dashes, brackets and an optional leading +.'
  }
  if ((address ?? '').trim().length > 250) {
    errors.address = 'Address cannot exceed 250 characters.'
  }
  return errors
}
