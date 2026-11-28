import { Download, Search, SlidersHorizontal, X } from 'lucide-react'
import {
  DEFAULT_DOT_STYLE,
  DEPARTMENT_DOT_STYLES,
  DEPARTMENTS,
} from '../constants/departments'
import DropdownSelect from './DropdownSelect'

export default function SearchBar({
  searchQuery,
  onSearchChange,
  selectedDepartment,
  onDepartmentChange,
  customDepartments = [],
  totalCount,
  filteredCount,
  onExportCsv,
}) {
  const hasActiveFilter =
    searchQuery.trim().length > 0 || Boolean(selectedDepartment)

  const allDepartments = [
    ...DEPARTMENTS,
    ...customDepartments.filter((dept) => !DEPARTMENTS.includes(dept)),
  ]

  const filterOptions = [
    { value: '', label: 'All Departments', dotClass: null },
    ...allDepartments.map((dept) => ({
      value: dept,
      label: dept,
      dotClass: DEPARTMENT_DOT_STYLES[dept] || DEFAULT_DOT_STYLE,
    })),
  ]

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs md:flex-row md:items-center">
      {/* Search by Student Name */}
      <div className="relative min-w-0 flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="text"
          role="searchbox"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search students by name..."
          aria-label="Search students by name"
          className="w-full rounded-xl border border-slate-300 bg-slate-50/60 py-2.5 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/15"
        />
        {searchQuery.length > 0 && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search input"
            className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Filter by Department + Clear Option + Student Count + Export CSV */}
      <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap md:shrink-0">
        <div className="min-w-0 flex-1 sm:w-52 sm:flex-initial">
          <DropdownSelect
            ariaLabel="Filter by department"
            value={selectedDepartment}
            onChange={onDepartmentChange}
            options={filterOptions}
            placeholder="All Departments"
            leadingIcon={SlidersHorizontal}
            highlightActive
            menuClassName="left-0 right-0 sm:left-auto sm:right-0 sm:w-80"
          />
        </div>

        {selectedDepartment && (
          <button
            type="button"
            onClick={() => onDepartmentChange('')}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold whitespace-nowrap text-slate-600 shadow-2xs transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Clear
          </button>
        )}

        <div className="ml-auto flex items-center gap-2.5 sm:ml-0 sm:border-l sm:border-slate-200 sm:py-1 sm:pl-3 md:shrink-0">
          <p
            aria-live="polite"
            className={`text-xs font-medium whitespace-nowrap tabular-nums ${
              hasActiveFilter ? 'text-slate-700' : 'text-slate-500'
            }`}
          >
            {hasActiveFilter
              ? `Showing ${filteredCount} of ${totalCount} student${totalCount === 1 ? '' : 's'}`
              : `${totalCount} student${totalCount === 1 ? '' : 's'} listed`}
          </p>

          {filteredCount > 0 && onExportCsv && (
            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold whitespace-nowrap text-slate-700 shadow-2xs transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Export CSV
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
