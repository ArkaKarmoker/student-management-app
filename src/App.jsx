import { useEffect, useState } from 'react'
import { CheckCircle2, Info, RotateCcw, Trash2, X } from 'lucide-react'
import DeleteConfirmModal from './components/DeleteConfirmModal'
import EditStudentModal from './components/EditStudentModal'
import HeaderStats from './components/HeaderStats'
import SearchBar from './components/SearchBar'
import StudentForm from './components/StudentForm'
import StudentList from './components/StudentList'
import { SAMPLE_STUDENTS, STORAGE_KEY } from './constants/departments'
import { downloadStudentsCsv, getExportFilename } from './utils/csv'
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
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState([])
  const [lastClickedId, setLastClickedId] = useState(null)
  const [editingStudent, setEditingStudent] = useState(null)
  const [pendingDeleteStudents, setPendingDeleteStudents] = useState([])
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

  const existingIdSet = new Set(students.map((student) => student.id))
  const activeSelectedIds = selectedIds.filter((id) => existingIdSet.has(id))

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

  function handleAddStudent(studentValues) {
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

  function handleUpdateStudent(studentValues) {
    if (!editingStudent) return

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
  }

  function handleToggleSelect(studentId, isShiftClick = false, orderedVisibleIds = []) {
    setSelectedIds((prev) => {
      const validPrev = prev.filter((id) => existingIdSet.has(id))
      const isCurrentlySelected = validPrev.includes(studentId)

      if (isShiftClick && lastClickedId && orderedVisibleIds.length > 0) {
        const startIdx = orderedVisibleIds.indexOf(lastClickedId)
        const endIdx = orderedVisibleIds.indexOf(studentId)

        if (startIdx !== -1 && endIdx !== -1) {
          const [from, to] = startIdx < endIdx ? [startIdx, endIdx] : [endIdx, startIdx]
          const rangeIds = orderedVisibleIds.slice(from, to + 1)

          if (isCurrentlySelected) {
            const removeSet = new Set(rangeIds)
            return validPrev.filter((id) => !removeSet.has(id))
          }
          return [...new Set([...validPrev, ...rangeIds])]
        }
      }

      if (isCurrentlySelected) {
        return validPrev.filter((id) => id !== studentId)
      }
      return [...validPrev, studentId]
    })
    setLastClickedId(studentId)
  }

  function handleToggleSelectAllVisible(visibleIds) {
    if (visibleIds.length === 0) return

    setSelectedIds((prev) => {
      const validPrev = prev.filter((id) => existingIdSet.has(id))
      const prevSet = new Set(validPrev)
      const allVisibleSelected = visibleIds.every((id) => prevSet.has(id))

      if (allVisibleSelected) {
        const visibleSet = new Set(visibleIds)
        return validPrev.filter((id) => !visibleSet.has(id))
      }
      return [...new Set([...validPrev, ...visibleIds])]
    })
  }

  function handleClearSelection() {
    setSelectedIds([])
    setLastClickedId(null)
  }

  function handleSelectAllFiltered(allFilteredIds) {
    setSelectedIds((prev) => {
      const validPrev = prev.filter((id) => existingIdSet.has(id))
      return [...new Set([...validPrev, ...allFilteredIds])]
    })
  }

  function handleSearchChange(nextQuery) {
    setSearchQuery(nextQuery)
    setCurrentPage(1)
  }

  function handleDepartmentFilterChange(nextDepartment) {
    setSelectedDepartment(nextDepartment)
    setCurrentPage(1)
  }

  function handleRequestDelete(studentId) {
    const target = students.find((student) => student.id === studentId)
    if (target) {
      setPendingDeleteStudents([target])
    }
  }

  function handleRequestBulkDelete() {
    if (activeSelectedIds.length === 0) return
    const selectedSet = new Set(activeSelectedIds)
    const targets = students.filter((student) => selectedSet.has(student.id))
    if (targets.length > 0) {
      setPendingDeleteStudents(targets)
    }
  }

  function handleConfirmDelete() {
    if (pendingDeleteStudents.length === 0) return

    const deleteIdSet = new Set(pendingDeleteStudents.map((student) => student.id))
    const removedEntries = students
      .map((student, index) => ({ student, index }))
      .filter(({ student }) => deleteIdSet.has(student.id))

    setPendingDeleteStudents([])
    if (removedEntries.length === 0) return

    setStudents((prev) => prev.filter((student) => !deleteIdSet.has(student.id)))
    setSelectedIds((prev) => prev.filter((id) => !deleteIdSet.has(id)))

    if (editingStudent && deleteIdSet.has(editingStudent.id)) {
      setEditingStudent(null)
    }

    const removedCount = removedEntries.length
    setNotification({
      tone: 'danger',
      message:
        removedCount === 1
          ? `Removed ${removedEntries[0].student.name}.`
          : `Removed ${removedCount} students.`,
      undoData: { entries: removedEntries },
    })
  }

  function handleUndoDelete() {
    if (!notification?.undoData?.entries?.length) return

    const { entries } = notification.undoData
    const sortedEntries = [...entries].sort((a, b) => a.index - b.index)

    setStudents((prev) => {
      const next = [...prev]
      for (const { student: restoredStudent, index } of sortedEntries) {
        const alreadyExists = next.some(
          (item) =>
            item.id === restoredStudent.id ||
            item.email.toLowerCase() === restoredStudent.email.toLowerCase(),
        )
        if (!alreadyExists) {
          const insertAt = Math.min(index, next.length)
          next.splice(insertAt, 0, restoredStudent)
        }
      }
      return next
    })

    const restoredCount = sortedEntries.length
    setNotification({
      tone: 'success',
      message:
        restoredCount === 1
          ? `Restored ${sortedEntries[0].student.name}.`
          : `Restored ${restoredCount} students.`,
      undoData: null,
    })
  }

  function handleLoadSampleData() {
    setStudents((prev) => (prev.length === 0 ? SAMPLE_STUDENTS : prev))
    setNotification({
      tone: 'success',
      message: `Loaded ${SAMPLE_STUDENTS.length} sample students.`,
      undoData: null,
    })
  }

  function handleExportFilteredCsv() {
    if (filteredStudents.length === 0) return

    const didExport = downloadStudentsCsv(filteredStudents, getExportFilename('students'))
    if (didExport) {
      setNotification({
        tone: 'success',
        message: `Exported ${filteredStudents.length} student${filteredStudents.length === 1 ? '' : 's'} to CSV.`,
        undoData: null,
      })
    }
  }

  function handleExportSelectedCsv() {
    if (activeSelectedIds.length === 0) return

    const selectedSet = new Set(activeSelectedIds)
    const selectedRecords = students.filter((student) => selectedSet.has(student.id))
    const didExport = downloadStudentsCsv(
      selectedRecords,
      getExportFilename('selected-students'),
    )
    if (didExport) {
      setNotification({
        tone: 'success',
        message: `Exported ${selectedRecords.length} selected student${selectedRecords.length === 1 ? '' : 's'} to CSV.`,
        undoData: null,
      })
    }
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
              existingStudents={students}
              onAddStudent={handleAddStudent}
            />
          </div>

          <div className="min-w-0 flex-1 space-y-4">
            <SearchBar
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
              selectedDepartment={selectedDepartment}
              onDepartmentChange={handleDepartmentFilterChange}
              customDepartments={uniqueStudentDepartments}
              totalCount={students.length}
              filteredCount={filteredStudents.length}
            />

            <StudentList
              students={filteredStudents}
              totalCount={students.length}
              searchQuery={searchQuery}
              selectedDepartment={selectedDepartment}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
              selectedIds={activeSelectedIds}
              onToggleSelect={handleToggleSelect}
              onToggleSelectAllVisible={handleToggleSelectAllVisible}
              onSelectAllFiltered={handleSelectAllFiltered}
              onClearSelection={handleClearSelection}
              onExportCsv={handleExportFilteredCsv}
              onBulkExport={handleExportSelectedCsv}
              onBulkDelete={handleRequestBulkDelete}
              onEditStudent={setEditingStudent}
              onDeleteStudent={handleRequestDelete}
              onLoadSampleData={handleLoadSampleData}
            />
          </div>
        </main>
      </div>

      {editingStudent && (
        <EditStudentModal
          key={editingStudent.id}
          student={editingStudent}
          existingStudents={students}
          onUpdateStudent={handleUpdateStudent}
          onClose={() => setEditingStudent(null)}
        />
      )}

      <DeleteConfirmModal
        students={pendingDeleteStudents}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDeleteStudents([])}
      />
    </div>
  )
}
