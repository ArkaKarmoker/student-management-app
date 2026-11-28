import { useEffect, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ChevronUp,
  Download,
  Mail,
  Minus,
  Pencil,
  Phone,
  SearchX,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { DEFAULT_BADGE_STYLE, DEPARTMENT_BADGE_STYLES } from '../constants/departments'
import DropdownSelect from './DropdownSelect'

const SORTABLE_COLUMNS = [
  { key: 'name', label: 'Student Name', paddingClass: 'px-3 py-3.5' },
  { key: 'email', label: 'Email', paddingClass: 'px-3 py-3.5' },
  { key: 'phone', label: 'Phone', paddingClass: 'px-3 py-3.5' },
  { key: 'department', label: 'Department', paddingClass: 'px-3 py-3.5' },
]

const PAGE_SIZE_OPTIONS = ['5', '10', '25', '50']

function getPaginationItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, 'ellipsis-end', totalPages]
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      'ellipsis-start',
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ]
  }

  return [
    1,
    'ellipsis-start',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    'ellipsis-end',
    totalPages,
  ]
}

function SelectionCheckbox({ checked, indeterminate = false, onChange, ariaLabel }) {
  const inputRef = useRef(null)
  const shiftKeyRef = useRef(false)

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate
    }
  }, [indeterminate])

  return (
    <span className="inline-grid h-4 w-4 shrink-0 grid-cols-1 place-items-center align-middle">
      <input
        ref={inputRef}
        type="checkbox"
        checked={checked}
        onClick={(event) => {
          shiftKeyRef.current = Boolean(event.shiftKey)
        }}
        onChange={(event) => {
          const isShift = shiftKeyRef.current || Boolean(event.nativeEvent?.shiftKey)
          shiftKeyRef.current = false
          onChange(event, isShift)
        }}
        aria-label={ariaLabel}
        className="col-start-1 row-start-1 m-0 h-4 w-4 cursor-pointer appearance-none rounded-[5px] border border-slate-300 bg-white shadow-2xs transition hover:border-blue-400 hover:bg-blue-50/40 checked:border-blue-600 checked:bg-blue-600 checked:hover:border-blue-700 checked:hover:bg-blue-700 indeterminate:border-blue-600 indeterminate:bg-blue-600 indeterminate:hover:border-blue-700 indeterminate:hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 focus-visible:outline-none"
      />
      {indeterminate ? (
        <Minus
          strokeWidth={3}
          aria-hidden="true"
          className="pointer-events-none col-start-1 row-start-1 h-3 w-3 text-white"
        />
      ) : (
        <Check
          strokeWidth={3}
          aria-hidden="true"
          className={`pointer-events-none col-start-1 row-start-1 h-3 w-3 text-white transition duration-150 ${
            checked ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
          }`}
        />
      )}
    </span>
  )
}

export default function StudentList({
  students,
  totalCount,
  searchQuery,
  selectedDepartment = '',
  currentPage = 1,
  onPageChange = () => {},
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAllVisible,
  onSelectAllFiltered,
  onClearSelection,
  onExportCsv,
  onBulkExport,
  onBulkDelete,
  onEditStudent,
  onDeleteStudent,
  onLoadSampleData,
}) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' })
  const [pageSize, setPageSize] = useState(5)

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

  const totalFilteredCount = sortedStudents.length
  const totalPages = Math.max(1, Math.ceil(totalFilteredCount / pageSize))
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages)
  const startIndex = (safeCurrentPage - 1) * pageSize
  const paginatedStudents = sortedStudents.slice(startIndex, startIndex + pageSize)

  const selectedIdSet = new Set(selectedIds)
  const pageVisibleIds = paginatedStudents.map((student) => student.id)
  const allFilteredIds = sortedStudents.map((student) => student.id)

  const pageSelectedCount = pageVisibleIds.filter((id) => selectedIdSet.has(id)).length
  const allPageSelected =
    paginatedStudents.length > 0 && pageSelectedCount === paginatedStudents.length
  const somePageSelected = pageSelectedCount > 0 && !allPageSelected

  const allFilteredSelected =
    allFilteredIds.length > 0 && allFilteredIds.every((id) => selectedIdSet.has(id))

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
    onPageChange(1)
  }

  function handlePageSizeChange(nextValue) {
    setPageSize(Number(nextValue))
    onPageChange(1)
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
      className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl border-b border-blue-100 bg-blue-50/70 px-4 py-2.5"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-semibold text-blue-900 tabular-nums sm:text-sm">
          {selectedIds.length} student{selectedIds.length === 1 ? '' : 's'} selected
        </span>

        {allPageSelected &&
          totalFilteredCount > paginatedStudents.length &&
          !allFilteredSelected &&
          onSelectAllFiltered && (
            <button
              type="button"
              onClick={() => onSelectAllFiltered(allFilteredIds)}
              className="inline-flex h-8 cursor-pointer items-center rounded-lg px-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100/80 hover:text-blue-900 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none"
            >
              Select all {totalFilteredCount} students
            </button>
          )}

        <button
          type="button"
          onClick={onClearSelection}
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-slate-600 transition hover:bg-blue-100/80 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none"
        >
          <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Clear selection
        </button>
      </div>

      <div className="flex items-center gap-2">
        {onBulkExport && (
          <button
            type="button"
            onClick={onBulkExport}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 text-xs font-semibold whitespace-nowrap text-blue-700 shadow-2xs transition hover:border-blue-300 hover:bg-blue-50 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Export Selected ({selectedIds.length})
          </button>
        )}

        <button
          type="button"
          onClick={onBulkDelete}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-red-600 bg-red-600 px-3 text-xs font-semibold whitespace-nowrap text-white shadow-2xs transition hover:border-red-700 hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-1 focus-visible:outline-none"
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
        className="rounded-2xl border border-slate-200/80 bg-white shadow-xs"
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

  const rangeStart = startIndex + 1
  const rangeEnd = Math.min(startIndex + paginatedStudents.length, totalFilteredCount)
  const hasActiveFilter = searchQuery.trim().length > 0 || Boolean(selectedDepartment)
  const rangeDisplay = rangeStart === rangeEnd ? `${rangeStart}` : `${rangeStart}–${rangeEnd}`

  let summaryText
  if (hasActiveFilter && totalPages === 1) {
    summaryText = `Showing ${totalFilteredCount} of ${totalCount} ${
      totalCount === 1 ? 'student' : 'students'
    }`
  } else if (hasActiveFilter) {
    summaryText = `Showing ${rangeDisplay} of ${totalFilteredCount} ${
      totalFilteredCount === 1 ? 'match' : 'matches'
    } (from ${totalCount})`
  } else {
    summaryText = `Showing ${rangeDisplay} of ${totalFilteredCount} ${
      totalFilteredCount === 1 ? 'student' : 'students'
    }`
  }
  const paginationItems = getPaginationItems(safeCurrentPage, totalPages)

  return (
    <section
      aria-label="Student directory"
      className="rounded-2xl border border-slate-200/80 bg-white shadow-xs"
    >
      {bulkActionBar}

      {/* Mobile Select-All Bar */}
      <div
        className={`flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 md:hidden ${
          selectedIds.length === 0 ? 'rounded-t-2xl' : ''
        }`}
      >
        <span className="text-xs font-medium text-slate-600">
          {allPageSelected ? 'All students on page selected' : 'Select students to bulk manage'}
        </span>
        <button
          type="button"
          onClick={() => onToggleSelectAllVisible(pageVisibleIds)}
          className="cursor-pointer text-xs font-semibold text-blue-600 transition hover:text-blue-700"
        >
          {allPageSelected ? 'Deselect page' : 'Select page'}
        </button>
      </div>

      <div className={`overflow-x-auto ${selectedIds.length === 0 ? 'md:rounded-t-2xl' : ''}`}>
        <table className="block w-full text-left md:table">
          <thead className="hidden border-b border-slate-200 bg-slate-50/90 text-[11px] font-semibold tracking-wider text-slate-600 uppercase md:table-header-group">
            <tr>
              <th scope="col" className="w-10 py-3.5 pr-1 pl-4">
                <SelectionCheckbox
                  checked={allPageSelected}
                  indeterminate={somePageSelected}
                  onChange={() => onToggleSelectAllVisible(pageVisibleIds)}
                  ariaLabel="Select all students"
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
            {paginatedStudents.map((student) => {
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
                    <SelectionCheckbox
                      checked={isSelected}
                      onChange={(_, isShift) =>
                        onToggleSelect(student.id, isShift, pageVisibleIds)
                      }
                      ariaLabel={`Select ${student.name}`}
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

      {/* Pagination, Export CSV & Rows Per Page Footer */}
      <div className="flex flex-col gap-2.5 rounded-b-2xl border-t border-slate-200 bg-slate-50/60 px-3.5 py-3 sm:gap-3 sm:px-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5 text-xs text-slate-600 lg:justify-start">
          <div className="order-1 flex items-center gap-2">
            <span className="font-medium text-slate-600">Rows:</span>
            <div className="w-[68px]">
              <DropdownSelect
                ariaLabel="Rows per page"
                value={String(pageSize)}
                onChange={handlePageSizeChange}
                options={PAGE_SIZE_OPTIONS}
                compact
                showDots={false}
                menuClassName="left-0 w-20"
              />
            </div>
          </div>

          <span
            className="hidden h-4 w-px bg-slate-200 sm:order-2 sm:inline-block"
            aria-hidden="true"
          />

          <p
            aria-live="polite"
            className="order-3 w-full border-t border-slate-200/80 pt-2.5 text-center text-xs font-medium text-slate-600 tabular-nums sm:order-3 sm:w-auto sm:border-0 sm:pt-0 sm:text-left"
          >
            {summaryText}
          </p>

          {onExportCsv && (
            <>
              <span
                className="hidden h-4 w-px bg-slate-200 lg:order-4 lg:inline-block"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={onExportCsv}
                className="order-2 inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold whitespace-nowrap text-slate-700 shadow-2xs transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none sm:order-5 sm:ml-auto lg:ml-0"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Export CSV
              </button>
            </>
          )}
        </div>

        <nav
          aria-label="Table pagination"
          className="flex w-full items-center justify-between gap-2 sm:justify-center sm:gap-1 sm:border-t sm:border-slate-200/80 sm:pt-2.5 lg:ml-auto lg:w-auto lg:justify-end lg:border-0 lg:pt-0"
        >
          <button
            type="button"
            onClick={() => onPageChange(safeCurrentPage - 1)}
            disabled={safeCurrentPage <= 1}
            aria-label="Previous page"
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-white sm:px-2.5"
          >
            <ChevronLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <span className="text-xs font-semibold text-slate-700 tabular-nums sm:hidden">
            Page {safeCurrentPage} of {totalPages}
          </span>

          <div className="hidden items-center gap-1 sm:flex">
            {paginationItems.map((item) => {
              if (typeof item === 'string') {
                return (
                  <span
                    key={item}
                    aria-hidden="true"
                    className="inline-flex h-8 w-8 items-center justify-center text-xs text-slate-400 select-none"
                  >
                    &hellip;
                  </span>
                )
              }

              const isCurrent = item === safeCurrentPage
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    if (!isCurrent) onPageChange(item)
                  }}
                  aria-label={`Page ${item}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-xs font-semibold tabular-nums transition focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none ${
                    isCurrent
                      ? 'cursor-default border-blue-600 bg-blue-600 text-white shadow-2xs focus-visible:ring-offset-1'
                      : 'cursor-pointer border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => onPageChange(safeCurrentPage + 1)}
            disabled={safeCurrentPage >= totalPages}
            aria-label="Next page"
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-white sm:px-2.5"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        </nav>
      </div>
    </section>
  )
}
