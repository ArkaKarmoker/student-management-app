const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_ALLOWED_CHARS = /^[0-9+\-()\s]+$/

export function validateStudentForm(values, existingStudents = [], editingId = null) {
  const errors = {}

  const trimmedName = (values.name || '').trim()
  const trimmedEmail = (values.email || '').trim()
  const trimmedPhone = (values.phone || '').trim()
  const trimmedDepartment = (values.department || '').trim()

  if (!trimmedName) {
    errors.name = 'Student name is required.'
  } else if (trimmedName.length < 2) {
    errors.name = 'Student name must be at least 2 characters.'
  }

  if (!trimmedEmail) {
    errors.email = 'Email is required.'
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.'
  } else {
    const isDuplicate = existingStudents.some(
      (student) =>
        student.id !== editingId &&
        student.email.trim().toLowerCase() === trimmedEmail.toLowerCase(),
    )
    if (isDuplicate) {
      errors.email = 'A student with this email already exists.'
    }
  }

  if (!trimmedPhone) {
    errors.phone = 'Phone number is required.'
  } else {
    const digitCount = trimmedPhone.replace(/\D/g, '').length
    if (!PHONE_ALLOWED_CHARS.test(trimmedPhone) || digitCount < 7 || digitCount > 15) {
      errors.phone = 'Please enter a valid phone number (7–15 digits).'
    }
  }

  if (!trimmedDepartment) {
    errors.department = 'Please select a department.'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

export function createStudentId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `stu_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

export function loadStoredStudents(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    return parsed.filter(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.email === 'string' &&
        typeof item.phone === 'string' &&
        typeof item.department === 'string',
    )
  } catch {
    return []
  }
}
