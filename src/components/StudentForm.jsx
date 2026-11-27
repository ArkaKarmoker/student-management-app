import { useState } from 'react'
import { Check, PencilLine, UserPlus, X } from 'lucide-react'
import {
  DEFAULT_DOT_STYLE,
  DEPARTMENT_DOT_STYLES,
  DEPARTMENTS,
} from '../constants/departments'
import { validateStudentForm } from '../utils/validation'
import DropdownSelect from './DropdownSelect'

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  department: '',
}

export default function StudentForm({
  editingStudent,
  existingStudents,
  onSaveStudent,
  onCancelEdit,
}) {
  const isEditing = Boolean(editingStudent)

  const [formData, setFormData] = useState(() =>
    editingStudent
      ? {
          name: editingStudent.name,
          email: editingStudent.email,
          phone: editingStudent.phone,
          department: editingStudent.department,
        }
      : EMPTY_FORM,
  )
  const [errors, setErrors] = useState({})

  const departmentNames =
    editingStudent?.department && !DEPARTMENTS.includes(editingStudent.department)
      ? [editingStudent.department, ...DEPARTMENTS]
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
      editingStudent?.id ?? null,
    )

    if (!isValid) {
      setErrors(validationErrors)
      return
    }

    onSaveStudent({
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      department: formData.department.trim(),
    })

    if (!isEditing) {
      setFormData(EMPTY_FORM)
      setErrors({})
    }
  }

  return (
    <section
      aria-labelledby="student-form-heading"
      className={`rounded-2xl border bg-white p-6 shadow-xs transition-colors ${
        isEditing ? 'border-blue-400 ring-2 ring-blue-500/15' : 'border-slate-200/80'
      }`}
    >
      <div className="mb-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-lg ${
              isEditing ? 'bg-amber-100 text-amber-700' : 'bg-blue-50 text-blue-600'
            }`}
          >
            {isEditing ? (
              <PencilLine className="h-5 w-5" aria-hidden="true" />
            ) : (
              <UserPlus className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
          <div>
            <h2 id="student-form-heading" className="text-lg font-semibold text-slate-900">
              {isEditing ? 'Edit Student' : 'Add New Student'}
            </h2>
            <p className="text-xs text-slate-500">
              {isEditing
                ? `Updating record for ${editingStudent.name}`
                : 'Fill in all details below to register a student.'}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="student-name"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Student Name
          </label>
          <input
            id="student-name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Arka Karmoker"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'student-name-error' : undefined}
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition ${
              errors.name
                ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                : 'border-slate-300 bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15'
            }`}
          />
          {errors.name && (
            <p id="student-name-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="student-email"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Email
          </label>
          <input
            id="student-email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="e.g. arka.karmoker@northsouth.edu"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'student-email-error' : undefined}
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition ${
              errors.email
                ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                : 'border-slate-300 bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15'
            }`}
          />
          {errors.email && (
            <p id="student-email-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="student-phone"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Phone Number
          </label>
          <input
            id="student-phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            placeholder="e.g. +880 1712-345678"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'student-phone-error' : undefined}
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition ${
              errors.phone
                ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                : 'border-slate-300 bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15'
            }`}
          />
          {errors.phone && (
            <p id="student-phone-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
              {errors.phone}
            </p>
          )}
        </div>

        <div>
          <label
            id="student-department-label"
            htmlFor="student-department"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Department
          </label>
          <DropdownSelect
            id="student-department"
            labelId="student-department-label"
            name="department"
            value={formData.department}
            onChange={handleDepartmentSelect}
            options={departmentOptions}
            placeholder="Select department"
            hasError={Boolean(errors.department)}
            ariaDescribedBy={errors.department ? 'student-department-error' : undefined}
          />
          {errors.department && (
            <p
              id="student-department-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600"
            >
              {errors.department}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button
            type="submit"
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-xs transition hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            {isEditing ? (
              <>
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                Update Student
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                Add Student
              </>
            )}
          </button>

          {isEditing && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium whitespace-nowrap text-slate-700 transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none"
            >
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
