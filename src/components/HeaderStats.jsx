import { Building2, GraduationCap, Users } from 'lucide-react'

export default function HeaderStats({ totalStudents, activeDepartments }) {
  return (
    <header className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5 sm:gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs sm:h-12 sm:w-12">
            <GraduationCap className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Student Management App
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage student records in one place.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3">
          <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
            <div className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-200/70 text-slate-700 min-[480px]:flex sm:h-9 sm:w-9">
              <Users className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-wide whitespace-nowrap text-slate-600 uppercase sm:text-xs">
                Total Students
              </p>
              <p
                data-testid="total-students-count"
                className="text-lg font-bold text-slate-900 tabular-nums sm:text-xl"
              >
                {totalStudents}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
            <div className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-200/70 text-slate-700 min-[480px]:flex sm:h-9 sm:w-9">
              <Building2 className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-wide whitespace-nowrap text-slate-600 uppercase sm:text-xs">
                Total Departments
              </p>
              <p
                data-testid="active-departments-count"
                className="text-lg font-bold text-slate-900 tabular-nums sm:text-xl"
              >
                {activeDepartments}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
