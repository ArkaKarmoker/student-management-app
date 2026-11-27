import { useEffect, useState } from 'react'
import { Check, PencilLine, X } from 'lucide-react'
import {
  DEFAULT_DOT_STYLE,
  DEPARTMENT_DOT_STYLES,
  DEPARTMENTS,
} from '../constants/departments'
import { validateStudentForm } from '../utils/validation'
import DropdownSelect from './DropdownSelect'

export default function EditStudentModal({
  student,
  existingStudents,
  onUpdateStudent,
  onClose,
}) {
  const [formData, setFormData] = useState(() => ({
    name: student.name,
    email: student.email,
    phone: student.phone,
    department: student.department,
  }))
  const [errors, setErrors] = useState({})

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault()
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  const departmentNames =
    student.department && !DEPARTMENTS.includes(student.department)
      ? [student.department, ...DEPARTMENTS]
      : DEPARTMENTS

  const departmentOptions = departmentNames.map((dept) => ({
    value: dept,
    label: dept,
    dotClass: DEPARTMENT_DOT_STYLES[dept] || DEFAULT_DOT_STYLE,
  }))

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  function handleDepartmentSelect(selectedDept) {
    setFormData((prev) => ({ ...prev, department: selectedDept }))
    if (errors.department) {
      setErrors((prev) => ({ ...prev, department: '' }))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()

    const { isValid, errors: validationErrors } = validateStudentForm(
      formData,
      existingStudents,
      student.id,
    )

    if (!isValid) {
      setErrors(validationErrors)
      return
    }

    onUpdateStudent({
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      department: formData.department.trim(),
    })
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <PencilLine className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="edit-modal-title" className="text-lg font-semibold text-slate-900">
                Edit Student
              </h2>
              <p className="text-xs text-slate-500">
                Update information for{' '}
                <span className="font-medium text-slate-700">{student.name}</span>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit modal"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="edit-student-name"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Student Name
            </label>
            <input
              id="edit-student-name"
              name="name"
              type="text"
              autoFocus
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Arka Karmoker"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'edit-student-name-error' : undefined}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition ${
                errors.name
                  ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                  : 'border-slate-300 bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15'
              }`}
            />
            {errors.name && (
              <p
                id="edit-student-name-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-600"
              >
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="edit-student-email"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Email
            </label>
            <input
              id="edit-student-email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="e.g. arka.karmoker@northsouth.edu"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'edit-student-email-error' : undefined}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition ${
                errors.email
                  ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                  : 'border-slate-300 bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15'
              }`}
            />
            {errors.email && (
              <p
                id="edit-student-email-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-600"
              >
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="edit-student-phone"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Phone Number
            </label>
            <input
              id="edit-student-phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="e.g. +880 1712-345678"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'edit-student-phone-error' : undefined}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition ${
                errors.phone
                  ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                  : 'border-slate-300 bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15'
              }`}
            />
            {errors.phone && (
              <p
                id="edit-student-phone-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-600"
              >
                {errors.phone}
              </p>
            )}
          </div>

          <div>
            <label
              id="edit-student-department-label"
              htmlFor="edit-student-department"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Department
            </label>
            <DropdownSelect
              id="edit-student-department"
              labelId="edit-student-department-label"
              name="department"
              value={formData.department}
              onChange={handleDepartmentSelect}
              options={departmentOptions}
              placeholder="Select department"
              hasError={Boolean(errors.department)}
              ariaDescribedBy={errors.department ? 'edit-student-department-error' : undefined}
            />
            {errors.department && (
              <p
                id="edit-student-department-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-600"
              >
                {errors.department}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium whitespace-nowrap text-slate-700 transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none"
            >
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
              Cancel
            </button>

            <button
              type="submit"
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-xs transition hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              Update Student
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
