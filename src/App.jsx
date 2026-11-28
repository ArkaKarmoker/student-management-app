import { useEffect, useState } from 'react'
import { Toaster, toast } from 'sonner'
import DeleteConfirmModal from './components/DeleteConfirmModal'
import EditStudentModal from './components/EditStudentModal'
import HeaderStats from './components/HeaderStats'
import SearchBar from './components/SearchBar'
import StudentForm from './components/StudentForm'
import StudentList from './components/StudentList'
import { SAMPLE_STUDENTS, STORAGE_KEY } from './constants/departments'
import { downloadStudentsCsv, getExportFilename } from './utils/csv'
import { createStudentId, loadStoredStudents } from './utils/validation'

export default function App() {
  const [students, setStudents] = useState(() => loadStoredStudents(STORAGE_KEY))
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState([])
  const [lastClickedId, setLastClickedId] = useState(null)
  const [editingStudent, setEditingStudent] = useState(null)
  const [pendingDeleteStudents, setPendingDeleteStudents] = useState([])

  // Save student records in LocalStorage whenever the list changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students))
    } catch {
      // Ignore storage write issues in restricted browser contexts
    }
  }, [students])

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
    toast.success(`Added ${newStudent.name} to the student list.`)
  }

  function handleUpdateStudent(studentValues) {
    if (!editingStudent) return

    setStudents((prev) =>
      prev.map((student) =>
        student.id === editingStudent.id ? { ...student, ...studentValues } : student,
      ),
    )
    setEditingStudent(null)
    toast.info(`Updated ${studentValues.name}'s information.`)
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

  function restoreDeletedEntries(entries) {
    if (!entries?.length) return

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
    toast.success(
      restoredCount === 1
        ? `Restored ${sortedEntries[0].student.name}.`
        : `Restored ${restoredCount} students.`,
    )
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
    toast.error(
      removedCount === 1
        ? `Removed ${removedEntries[0].student.name}.`
        : `Removed ${removedCount} students.`,
      {
        action: {
          label: 'Undo',
          onClick: () => restoreDeletedEntries(removedEntries),
        },
      },
    )
  }

  function handleLoadSampleData() {
    setStudents((prev) => (prev.length === 0 ? SAMPLE_STUDENTS : prev))
    toast.success(`Loaded ${SAMPLE_STUDENTS.length} sample students.`)
  }

  function handleExportFilteredCsv() {
    if (filteredStudents.length === 0) return

    const didExport = downloadStudentsCsv(filteredStudents, getExportFilename('students'))
    if (didExport) {
      toast.success(
        `Exported ${filteredStudents.length} student${filteredStudents.length === 1 ? '' : 's'} to CSV.`,
      )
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
      toast.success(
        `Exported ${selectedRecords.length} selected student${selectedRecords.length === 1 ? '' : 's'} to CSV.`,
      )
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Toaster
        position="bottom-right"
        richColors
        closeButton
        toastOptions={{ duration: 4500 }}
      />

      <div className="mx-auto max-w-[1360px] space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <HeaderStats
          totalStudents={students.length}
          activeDepartments={activeDepartments}
        />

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
