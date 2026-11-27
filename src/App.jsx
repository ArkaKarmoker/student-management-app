import { useEffect, useState } from 'react'
import { CheckCircle2, Info, RotateCcw, Trash2, X } from 'lucide-react'
import DeleteConfirmModal from './components/DeleteConfirmModal'
import HeaderStats from './components/HeaderStats'
import SearchBar from './components/SearchBar'
import StudentForm from './components/StudentForm'
import StudentList from './components/StudentList'
import { SAMPLE_STUDENTS, STORAGE_KEY } from './constants/departments'
import { createStudentId, loadStoredStudents } from './utils/validation'

const NOTIFICATION_THEMES = {
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    iconColor: 'text-emerald-600',
    dismissButton: 'text-emerald-600/80 hover:bg-emerald-100 hover:text-emerald-900',
    Icon: CheckCircle2,
  },
  info: {
    container: 'border-blue-200 bg-blue-50 text-blue-900',
    iconColor: 'text-blue-600',
    dismissButton: 'text-blue-600/80 hover:bg-blue-100 hover:text-blue-900',
    Icon: Info,
  },
  danger: {
    container: 'border-rose-200 bg-rose-50 text-rose-900',
    iconColor: 'text-rose-600',
    dismissButton: 'text-rose-600/80 hover:bg-rose-100 hover:text-rose-900',
    Icon: Trash2,
  },
}

export default function App() {
  const [students, setStudents] = useState(() => loadStoredStudents(STORAGE_KEY))
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState('')
  const [editingStudent, setEditingStudent] = useState(null)
  const [studentPendingDelete, setStudentPendingDelete] = useState(null)
  const [notification, setNotification] = useState(null)

  // Save student records in LocalStorage whenever the list changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students))
    } catch {
      // Ignore storage write issues in restricted browser contexts
    }
  }, [students])

  // Auto-dismiss status notification banner
  useEffect(() => {
    if (!notification) return undefined
    const timerId = setTimeout(() => {
      setNotification(null)
    }, 5000)
    return () => clearTimeout(timerId)
  }, [notification])

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredStudents = students.filter((student) => {
    const matchesName = normalizedQuery
      ? student.name.toLowerCase().includes(normalizedQuery)
      : true
    const matchesDepartment = selectedDepartment
      ? student.department === selectedDepartment
      : true
    return matchesName && matchesDepartment
  })

  const uniqueStudentDepartments = [...new Set(students.map((student) => student.department))]
  const activeDepartments = uniqueStudentDepartments.length

  function handleSaveStudent(studentValues) {
    if (editingStudent) {
      setStudents((prev) =>
        prev.map((student) =>
          student.id === editingStudent.id ? { ...student, ...studentValues } : student,
        ),
      )
      setEditingStudent(null)
      setNotification({
        tone: 'info',
        message: `Updated ${studentValues.name}'s information.`,
        undoData: null,
      })
      return
    }

    const newStudent = {
      id: createStudentId(),
      ...studentValues,
    }
    setStudents((prev) => [...prev, newStudent])
    setNotification({
      tone: 'success',
      message: `Added ${newStudent.name} to the student list.`,
      undoData: null,
    })
  }

  function handleRequestDelete(studentId) {
    const target = students.find((student) => student.id === studentId)
    if (target) {
      setStudentPendingDelete(target)
    }
  }

  function handleConfirmDelete() {
    if (!studentPendingDelete) return

    const studentId = studentPendingDelete.id
    const targetIndex = students.findIndex((student) => student.id === studentId)
    setStudentPendingDelete(null)

    if (targetIndex === -1) return

    const removedStudent = students[targetIndex]
    setStudents((prev) => prev.filter((student) => student.id !== studentId))

    if (editingStudent?.id === studentId) {
      setEditingStudent(null)
    }

    setNotification({
      tone: 'danger',
      message: `Removed ${removedStudent.name}.`,
      undoData: { student: removedStudent, index: targetIndex },
    })
  }

  function handleUndoDelete() {
    if (!notification?.undoData) return

    const { student: restoredStudent, index } = notification.undoData
    setStudents((prev) => {
      const emailTaken = prev.some(
        (item) =>
          item.id === restoredStudent.id ||
          item.email.toLowerCase() === restoredStudent.email.toLowerCase(),
      )
      if (emailTaken) return prev

      const next = [...prev]
      const insertAt = Math.min(index, next.length)
      next.splice(insertAt, 0, restoredStudent)
      return next
    })
    setNotification({
      tone: 'success',
      message: `Restored ${restoredStudent.name}.`,
      undoData: null,
    })
  }

  function handleSelectEdit(student) {
    setEditingStudent(student)
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  function handleLoadSampleData() {
    setStudents((prev) => (prev.length === 0 ? SAMPLE_STUDENTS : prev))
    setNotification({
      tone: 'success',
      message: `Loaded ${SAMPLE_STUDENTS.length} sample students.`,
      undoData: null,
    })
  }

  const activeBannerTheme = notification
    ? NOTIFICATION_THEMES[notification.tone] || NOTIFICATION_THEMES.success
    : null
  const BannerIcon = activeBannerTheme ? activeBannerTheme.Icon : null

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-[1360px] space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <HeaderStats
          totalStudents={students.length}
          activeDepartments={activeDepartments}
        />

        {notification && activeBannerTheme && (
          <div
            role="status"
            aria-live="polite"
            data-tone={notification.tone}
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xs ${activeBannerTheme.container}`}
          >
            <div className="flex items-center gap-2.5">
              {BannerIcon && (
                <BannerIcon
                  className={`h-4 w-4 shrink-0 ${activeBannerTheme.iconColor}`}
                  aria-hidden="true"
                />
              )}
              <span>{notification.message}</span>
            </div>
            <div className="flex items-center gap-2">
              {notification.undoData && (
                <button
                  type="button"
                  onClick={handleUndoDelete}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 shadow-2xs transition hover:border-rose-300 hover:bg-rose-100/70"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Undo
                </button>
              )}
              <button
                type="button"
                onClick={() => setNotification(null)}
                aria-label="Dismiss notification"
                className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-md transition ${activeBannerTheme.dismissButton}`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <main className="flex flex-col gap-6 xl:flex-row xl:items-start">
          <div className="w-full xl:w-[340px] xl:shrink-0 xl:sticky xl:top-6">
            <StudentForm
              key={editingStudent ? editingStudent.id : 'create'}
              editingStudent={editingStudent}
              existingStudents={students}
              onSaveStudent={handleSaveStudent}
              onCancelEdit={() => setEditingStudent(null)}
            />
          </div>

          <div className="min-w-0 flex-1 space-y-4">
            <SearchBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedDepartment={selectedDepartment}
              onDepartmentChange={setSelectedDepartment}
              customDepartments={uniqueStudentDepartments}
              totalCount={students.length}
              filteredCount={filteredStudents.length}
            />

            <StudentList
              students={filteredStudents}
              totalCount={students.length}
              searchQuery={searchQuery}
              selectedDepartment={selectedDepartment}
              editingId={editingStudent?.id ?? null}
              onEditStudent={handleSelectEdit}
              onDeleteStudent={handleRequestDelete}
              onLoadSampleData={handleLoadSampleData}
            />
          </div>
        </main>
      </div>

      <DeleteConfirmModal
        student={studentPendingDelete}
        onConfirm={handleConfirmDelete}
        onCancel={() => setStudentPendingDelete(null)}
      />
    </div>
  )
}
