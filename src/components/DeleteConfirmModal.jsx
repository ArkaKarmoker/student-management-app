import { useEffect } from 'react'
import { Trash2, X } from 'lucide-react'

export default function DeleteConfirmModal({ students = [], onConfirm, onCancel }) {
  const count = students.length

  useEffect(() => {
    if (count === 0) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCancel()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [count, onCancel])

  if (count === 0) return null

  const isBulk = count > 1

  return (
    <div
      onClick={onCancel}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        aria-describedby="delete-modal-description"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
      >
        <h2 id="delete-modal-title" className="text-base font-semibold text-slate-900">
          {isBulk ? 'Delete Students' : 'Delete Student'}
        </h2>
        <p id="delete-modal-description" className="mt-1.5 text-sm leading-relaxed text-slate-600">
          {isBulk ? (
            <>
              Are you sure you want to remove{' '}
              <span className="font-medium text-slate-900">{count} selected students</span>?
            </>
          ) : (
            <>
              Are you sure you want to remove{' '}
              <span className="font-medium text-slate-900">{students[0].name}</span>?
            </>
          )}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium whitespace-nowrap text-slate-700 transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none"
          >
            <X className="h-4 w-4 shrink-0" aria-hidden="true" />
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold whitespace-nowrap text-white shadow-2xs transition hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
