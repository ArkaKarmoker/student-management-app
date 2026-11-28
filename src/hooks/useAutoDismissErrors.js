import { useEffect } from 'react'

export const ERROR_AUTO_DISMISS_MS = 5000

/**
 * Clears inline validation errors automatically after a timeout so empty/invalid
 * submit warnings do not linger indefinitely; resets whenever `errors` updates.
 */
export function useAutoDismissErrors(errors, setErrors, delayMs = ERROR_AUTO_DISMISS_MS) {
  const hasErrors = Object.values(errors).some(Boolean)

  useEffect(() => {
    if (!hasErrors) return undefined

    const timerId = setTimeout(() => {
      setErrors({})
    }, delayMs)

    return () => clearTimeout(timerId)
  }, [errors, hasErrors, setErrors, delayMs])
}
