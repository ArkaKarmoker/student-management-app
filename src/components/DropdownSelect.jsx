import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

export default function DropdownSelect({
  id,
  labelId,
  ariaLabel,
  name,
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  leadingIcon: LeadingIcon = null,
  hasError = false,
  ariaDescribedBy,
  highlightActive = false,
  compact = false,
  showDots = true,
  menuClassName = 'left-0 right-0',
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const [openUpward, setOpenUpward] = useState(false)

  const containerRef = useRef(null)
  const optionRefs = useRef([])
  const listboxId = useId()

  const normalizedOptions = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt, dotClass: null } : opt,
  )

  const selectedIndex = normalizedOptions.findIndex((opt) => opt.value === value)
  const selectedOption = selectedIndex >= 0 ? normalizedOptions[selectedIndex] : null

  useEffect(() => {
    if (!isOpen) return undefined

    function handlePointerDownOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDownOutside)
    return () => {
      document.removeEventListener('mousedown', handlePointerDownOutside)
    }
  }, [isOpen])

  function scrollOptionIntoView(index) {
    const el = optionRefs.current[index]
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest' })
    }
  }

  function openMenu(initialIndex) {
    if (containerRef.current && typeof window !== 'undefined') {
      const rect = containerRef.current.getBoundingClientRect()
      const spaceBelow = window.innerHeight - rect.bottom
      const spaceAbove = rect.top
      setOpenUpward(spaceBelow < 270 && spaceAbove > spaceBelow)
    }

    const nextHighlight =
      typeof initialIndex === 'number' && initialIndex >= 0 ? initialIndex : -1
    const scrollTarget = nextHighlight >= 0 ? nextHighlight : selectedIndex

    setIsOpen(true)
    setHighlightedIndex(nextHighlight)
    if (scrollTarget >= 0) {
      requestAnimationFrame(() => scrollOptionIntoView(scrollTarget))
    }
  }

  function closeMenu() {
    setIsOpen(false)
    setHighlightedIndex(-1)
  }

  function handleSelectOption(optionValue) {
    onChange(optionValue)
    closeMenu()
  }

  function handleTriggerClick() {
    if (isOpen) {
      closeMenu()
    } else {
      openMenu()
    }
  }

  function handleKeyDown(event) {
    if (normalizedOptions.length === 0) return

    if (event.key === 'Escape') {
      if (isOpen) {
        event.preventDefault()
        event.stopPropagation()
        closeMenu()
      }
      return
    }

    if (event.key === 'Tab') {
      if (isOpen) {
        closeMenu()
      }
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!isOpen) {
        openMenu(selectedIndex >= 0 ? selectedIndex : 0)
      } else {
        const baseIndex = highlightedIndex >= 0 ? highlightedIndex : selectedIndex
        const nextIndex = (baseIndex + 1) % normalizedOptions.length
        setHighlightedIndex(nextIndex)
        scrollOptionIntoView(nextIndex)
      }
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!isOpen) {
        openMenu(selectedIndex >= 0 ? selectedIndex : normalizedOptions.length - 1)
      } else {
        const baseIndex = highlightedIndex >= 0 ? highlightedIndex : selectedIndex
        const prevIndex =
          baseIndex <= 0 ? normalizedOptions.length - 1 : baseIndex - 1
        setHighlightedIndex(prevIndex)
        scrollOptionIntoView(prevIndex)
      }
      return
    }

    if (event.key === 'Home' && isOpen) {
      event.preventDefault()
      setHighlightedIndex(0)
      scrollOptionIntoView(0)
      return
    }

    if (event.key === 'End' && isOpen) {
      event.preventDefault()
      const lastIndex = normalizedOptions.length - 1
      setHighlightedIndex(lastIndex)
      scrollOptionIntoView(lastIndex)
      return
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!isOpen) {
        openMenu(selectedIndex >= 0 ? selectedIndex : 0)
      } else if (highlightedIndex >= 0 && highlightedIndex < normalizedOptions.length) {
        handleSelectOption(normalizedOptions[highlightedIndex].value)
      } else {
        closeMenu()
      }
    }
  }

  const isHighlightedActive = highlightActive && Boolean(value)

  let triggerStateStyles =
    'border-slate-300 bg-white text-slate-900 hover:border-slate-400 focus-visible:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600/15'
  if (hasError) {
    triggerStateStyles =
      'border-red-400 bg-red-50/40 text-slate-900 focus-visible:border-red-500 focus-visible:ring-2 focus-visible:ring-red-500/15'
  } else if (isOpen) {
    triggerStateStyles = 'border-blue-600 bg-white text-slate-900 ring-2 ring-blue-600/15'
  } else if (isHighlightedActive) {
    triggerStateStyles =
      'border-blue-300 bg-blue-50/70 font-medium text-blue-900 hover:border-blue-400 focus-visible:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600/15'
  }

  const activeOptionId =
    isOpen && highlightedIndex >= 0 ? `${listboxId}-opt-${highlightedIndex}` : undefined

  return (
    <div ref={containerRef} className="relative">
      {name && <input type="hidden" name={name} value={value} />}

      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-activedescendant={activeOptionId}
        aria-labelledby={labelId}
        aria-label={ariaLabel}
        aria-invalid={hasError || undefined}
        aria-describedby={ariaDescribedBy}
        data-value={value}
        onClick={handleTriggerClick}
        onKeyDown={handleKeyDown}
        className={`flex w-full cursor-pointer items-center justify-between gap-1.5 border text-left outline-none transition ${
          compact
            ? 'h-8 rounded-lg bg-white px-2.5 text-xs font-semibold tabular-nums'
            : 'rounded-xl px-3.5 py-2.5 text-sm'
        } ${triggerStateStyles}`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {LeadingIcon ? (
            <LeadingIcon
              className={`h-4 w-4 shrink-0 ${
                isHighlightedActive || isOpen ? 'text-blue-600' : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
          ) : (
            showDots &&
            selectedOption?.dotClass && (
              <span
                aria-hidden="true"
                className={`h-2 w-2 shrink-0 rounded-full ${selectedOption.dotClass}`}
              />
            )
          )}

          <span
            className={`truncate ${
              selectedOption && value !== ''
                ? isHighlightedActive
                  ? 'text-blue-900'
                  : 'text-slate-900'
                : LeadingIcon
                  ? 'text-slate-700'
                  : 'text-slate-400'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>

        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-blue-600' : 'text-slate-400'
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          aria-label={ariaLabel}
          onMouseLeave={() => setHighlightedIndex(-1)}
          className={`absolute z-30 max-h-64 overflow-y-auto rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-lg shadow-slate-900/10 [scrollbar-width:thin] ${
            openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          } ${menuClassName}`}
        >
          {normalizedOptions.map((option, index) => {
            const isSelected = option.value === value
            const isHighlighted = index === highlightedIndex

            return (
              <li
                key={option.value === '' ? '__all__' : option.value}
                id={`${listboxId}-opt-${index}`}
                ref={(node) => {
                  optionRefs.current[index] = node
                }}
                role="option"
                aria-selected={isSelected}
                onMouseDown={(event) => event.preventDefault()}
                onMouseMove={() => {
                  if (highlightedIndex !== index) {
                    setHighlightedIndex(index)
                  }
                }}
                onClick={() => handleSelectOption(option.value)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg transition-colors ${
                  compact ? 'px-2.5 py-1.5 text-xs tabular-nums' : 'px-3 py-2 text-sm'
                } ${
                  isSelected
                    ? 'bg-blue-50 font-medium text-blue-700'
                    : isHighlighted
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-700'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {showDots &&
                    (option.dotClass ? (
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 shrink-0 rounded-full ${option.dotClass}`}
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full border border-slate-300 bg-slate-100"
                      />
                    ))}
                  <span className="truncate">{option.label}</span>
                </span>

                {isSelected && (
                  <Check
                    className={`${compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} shrink-0 text-blue-600`}
                    aria-hidden="true"
                  />
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
