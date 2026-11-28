import { useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  ChevronsUpDown,
  ChevronUp,
  Download,
  Mail,
  Pencil,
  Phone,
  SearchX,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { DEFAULT_BADGE_STYLE, DEPARTMENT_BADGE_STYLES } from '../constants/departments'

const SORTABLE_COLUMNS = [
  { key: 'name', label: 'Student Name', paddingClass: 'px-3 py-3.5' },
  { key: 'email', label: 'Email', paddingClass: 'px-3 py-3.5' },
  { key: 'phone', label: 'Phone', paddingClass: 'px-3 py-3.5' },
  { key: 'department', label: 'Department', paddingClass: 'px-3 py-3.5' },
]

export default function StudentList({
  students,
  totalCount,
  searchQuery,
  selectedDepartment = '',
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAllVisible,
  onClearSelection,
  onBulkExport,
  onBulkDelete,
  onEditStudent,
  onDeleteStudent,
  onLoadSampleData,
}) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' })
  const selectAllCheckboxRef = useRef(null)

  const selectedIdSet = new Set(selectedIds)
  const visibleIds = students.map((student) => student.id)
  const visibleSelectedCount = visibleIds.filter((id) => selectedIdSet.has(id)).length
  const allVisibleSelected = students.length > 0 && visibleSelectedCount === students.length
  const someVisibleSelected = visibleSelectedCount > 0 && !allVisibleSelected

  useEffect(() => {
    if (selectAllCheckboxRef.current) {
      selectAllCheckboxRef.current.indeterminate = someVisibleSelected
    }
  }, [someVisibleSelected])

  function handleSort(columnKey) {
    setSortConfig((prev) => {
      if (prev.key !== columnKey) {
        return { key: columnKey, direction: 'asc' }
      }
      if (prev.direction === 'asc') {
        return { key: columnKey, direction: 'desc' }
      }
      return { key: null, direction: 'asc' }
    })
  }

  if (totalCount === 0) {
    return (
      <section
        aria-label="Empty student list"
        className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-xs"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Users className="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-slate-900">No students added yet</h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
          Use the form to add your first student record, or load sample student data to explore
          search, edit, and delete features right away.
        </p>
        <button
          type="button"
          onClick={onLoadSampleData}
          className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-medium text-blue-700 transition hover:bg-blue-100"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Load Sample Students
        </button>
      </section>
    )
  }

  const bulkActionBar = selectedIds.length > 0 && (
    <div
      role="region"
      aria-label="Bulk selection actions"
      className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-100 bg-blue-50/70 px-4 py-2.5"
    >
      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold text-blue-900 tabular-nums sm:text-sm">
          {selectedIds.length} student{selectedIds.length === 1 ? '' : 's'} selected
        </span>
        <button
          type="button"
          onClick={onClearSelection}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-blue-100/70 hover:text-slate-900"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          Clear selection
        </button>
      </div>

      <div className="flex items-center gap-2">
        {onBulkExport && (
          <button
            type="button"
            onClick={onBulkExport}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-blue-700 shadow-2xs transition hover:border-blue-300 hover:bg-blue-50 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Export Selected ({selectedIds.length})
          </button>
        )}

        <button
          type="button"
          onClick={onBulkDelete}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white shadow-2xs transition hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-1 focus-visible:outline-none"
        >
          <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Delete Selected ({selectedIds.length})
        </button>
      </div>
    </div>
  )

  if (students.length === 0) {
    const trimmedQuery = searchQuery.trim()
    let emptyHint

    if (trimmedQuery && selectedDepartment) {
      emptyHint = (
        <>
          Try adjusting{' '}
          <span className="font-medium text-slate-800">&ldquo;{trimmedQuery}&rdquo;</span> or
          changing the <span className="font-medium text-slate-800">{selectedDepartment}</span>{' '}
          filter.
        </>
      )
    } else if (trimmedQuery) {
      emptyHint = (
        <>
          Try checking the spelling for{' '}
          <span className="font-medium text-slate-800">&ldquo;{trimmedQuery}&rdquo;</span> or
          searching a different name.
        </>
      )
    } else {
      emptyHint = (
        <>
          There are currently no records under{' '}
          <span className="font-medium text-slate-800">{selectedDepartment}</span>.
        </>
      )
    }

    return (
      <section
        aria-label="No matching students"
        className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
      >
        {bulkActionBar}
        <div className="px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <SearchX className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-3.5 text-base font-semibold text-slate-900">No students found</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{emptyHint}</p>
        </div>
      </section>
    )
  }

  const sortedStudents = sortConfig.key
    ? [...students].sort((a, b) => {
        const valA = a[sortConfig.key] || ''
        const valB = b[sortConfig.key] || ''
        const comparison = valA.localeCompare(valB, undefined, {
          numeric: true,
          sensitivity: 'base',
        })
        return sortConfig.direction === 'asc' ? comparison : -comparison
      })
    : students

  const sortedVisibleIds = sortedStudents.map((student) => student.id)

  return (
    <section
      aria-label="Student directory"
      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
    >
      {bulkActionBar}

      {/* Mobile Select-All Bar */}
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 md:hidden">
        <span className="text-xs font-medium text-slate-600">
          {allVisibleSelected ? 'All visible students selected' : 'Select students to bulk delete'}
        </span>
        <button
          type="button"
          onClick={() => onToggleSelectAllVisible(sortedVisibleIds)}
          className="cursor-pointer text-xs font-semibold text-blue-600 transition hover:text-blue-700"
        >
          {allVisibleSelected ? 'Deselect all' : 'Select all'}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="block w-full text-left md:table">
          <thead className="hidden border-b border-slate-200 bg-slate-50/90 text-[11px] font-semibold tracking-wider text-slate-600 uppercase md:table-header-group">
            <tr>
              <th scope="col" className="w-10 py-3.5 pr-1 pl-4">
                <input
                  ref={selectAllCheckboxRef}
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={() => onToggleSelectAllVisible(sortedVisibleIds)}
                  aria-label="Select all students"
                  className="h-4 w-4 cursor-pointer rounded border-slate-300 align-middle accent-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
                />
              </th>
              {SORTABLE_COLUMNS.map((column) => {
                const isActive = sortConfig.key === column.key
                const ariaSort = isActive
                  ? sortConfig.direction === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none'

                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={ariaSort}
                    className="p-0"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort(column.key)}
                      className={`group flex w-full cursor-pointer items-center justify-between gap-1.5 select-none uppercase transition-colors hover:bg-slate-100/90 focus-visible:bg-slate-100 focus-visible:outline-none ${column.paddingClass} ${
                        isActive ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span className="whitespace-nowrap">{column.label}</span>
                      {isActive ? (
                        sortConfig.direction === 'asc' ? (
                          <ChevronUp
                            className="h-3.5 w-3.5 shrink-0 text-blue-600"
                            aria-hidden="true"
                          />
                        ) : (
                          <ChevronDown
                            className="h-3.5 w-3.5 shrink-0 text-blue-600"
                            aria-hidden="true"
                          />
                        )
                      ) : (
                        <ChevronsUpDown
                          className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-colors group-hover:text-slate-600"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </th>
                )
              })}
              <th scope="col" className="px-4 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="block divide-y divide-slate-200 space-y-3 p-3 md:table-row-group md:space-y-0 md:p-0">
            {sortedStudents.map((student) => {
              const isSelected = selectedIdSet.has(student.id)
              const badgeStyle =
                DEPARTMENT_BADGE_STYLES[student.department] || DEFAULT_BADGE_STYLE

              return (
                <tr
                  key={student.id}
                  aria-selected={isSelected}
                  className={`block rounded-xl border p-4 transition md:table-row md:rounded-none md:border-0 md:p-0 ${
                    isSelected
                      ? 'border-blue-300 bg-blue-50/50 hover:bg-blue-50/80'
                      : 'border-slate-200/90 bg-white hover:bg-slate-50/70'
                  }`}
                >
                  {/* Row Selection Checkbox */}
                  <td className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2 md:mb-0 md:table-cell md:w-10 md:border-0 md:py-3.5 md:pr-1 md:pl-4">
                    <span className="text-xs font-medium text-slate-500 md:hidden">
                      Select student
                    </span>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(event) =>
                        onToggleSelect(
                          student.id,
                          Boolean(event.nativeEvent?.shiftKey),
                          sortedVisibleIds,
                        )
                      }
                      aria-label={`Select ${student.name}`}
                      className="h-4 w-4 cursor-pointer rounded border-slate-300 align-middle accent-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
                    />
                  </td>

                  {/* Student Name */}
                  <td className="block pb-2.5 md:table-cell md:px-3 md:py-3.5">
                    <p className="text-sm leading-snug font-semibold text-slate-900 md:whitespace-nowrap">
                      {student.name}
                    </p>
                  </td>

                  {/* Email */}
                  <td className="flex items-center justify-between gap-2 py-1.5 text-xs text-slate-600 sm:text-sm md:table-cell md:px-3 md:py-3.5 md:text-[13px]">
                    <span className="text-xs font-medium text-slate-400 md:hidden">Email</span>
                    <span className="inline-flex items-center gap-1.5 break-all md:break-normal">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400 md:hidden" aria-hidden="true" />
                      {student.email}
                    </span>
                  </td>

                  {/* Phone */}
                  <td className="flex items-center justify-between gap-2 py-1.5 text-xs text-slate-600 sm:text-sm md:table-cell md:px-3 md:py-3.5 md:text-[13px] whitespace-nowrap">
                    <span className="text-xs font-medium text-slate-400 md:hidden">Phone</span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400 md:hidden" aria-hidden="true" />
                      {student.phone}
                    </span>
                  </td>

                  {/* Department */}
                  <td className="flex items-center justify-between gap-2 py-1.5 md:table-cell md:px-3 md:py-3.5">
                    <span className="text-xs font-medium text-slate-400 md:hidden">
                      Department
                    </span>
                    <span
                      className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-medium leading-snug ring-1 ring-inset ${badgeStyle}`}
                    >
                      {student.department}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="mt-3 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-3 md:mt-0 md:table-cell md:border-0 md:px-4 md:py-3.5 md:text-right whitespace-nowrap">
                    <div className="flex w-full items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditStudent(student)}
                        aria-label={`Edit ${student.name}`}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 md:flex-initial"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteStudent(student.id)}
                        aria-label={`Delete ${student.name}`}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50/70 px-2.5 py-1.5 text-xs font-medium text-red-700 transition hover:border-red-300 hover:bg-red-100 md:flex-initial"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
