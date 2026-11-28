const CSV_HEADERS = ['Student Name', 'Email', 'Phone Number', 'Department']
const FORMULA_INJECTION_PATTERN = /^[=@\t\r]|^[+-](?![0-9\s()-]+$)/

export function escapeCsvCell(rawValue) {
  let value = String(rawValue ?? '')

  if (FORMULA_INJECTION_PATTERN.test(value)) {
    value = `'${value}`
  }

  const needsQuotes =
    value.includes(',') ||
    value.includes('"') ||
    value.includes('\n') ||
    value.includes('\r') ||
    value !== value.trim()

  if (needsQuotes) {
    return `"${value.replace(/"/g, '""')}"`
  }

  return value
}

export function buildStudentsCsv(students = []) {
  const headerLine = CSV_HEADERS.map(escapeCsvCell).join(',')
  const dataLines = students.map((student) =>
    [student.name, student.email, student.phone, student.department]
      .map(escapeCsvCell)
      .join(','),
  )

  return `\uFEFF${[headerLine, ...dataLines].join('\r\n')}`
}

export function getExportFilename(prefix = 'students') {
  const now = new Date()
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  return `${prefix}-${yyyy}-${mm}-${dd}.csv`
}

export function downloadStudentsCsv(students = [], filename = getExportFilename()) {
  if (!Array.isArray(students) || students.length === 0) return false

  const csvContent = buildStudentsCsv(students)
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const objectUrl = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = objectUrl
  link.download = filename
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  URL.revokeObjectURL(objectUrl)
  return true
}
