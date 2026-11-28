import { describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { STORAGE_KEY } from './constants/departments'
import { ERROR_AUTO_DISMISS_MS } from './hooks/useAutoDismissErrors'

async function selectCustomOption(user, comboboxElement, optionLabel) {
  await user.click(comboboxElement)
  const listbox = screen.getByRole('listbox')
  await user.click(within(listbox).getByRole('option', { name: optionLabel }))
}

async function addStudentThroughForm(user, { name, email, phone, department }) {
  const nameInput = screen.getByLabelText(/student name/i)
  const emailInput = screen.getByLabelText(/^email$/i)
  const phoneInput = screen.getByLabelText(/phone number/i)
  const departmentSelect = screen.getByLabelText(/^department$/i)

  await user.clear(nameInput)
  await user.type(nameInput, name)
  await user.clear(emailInput)
  await user.type(emailInput, email)
  await user.clear(phoneInput)
  await user.type(phoneInput, phone)
  await selectCustomOption(user, departmentSelect, department)

  await user.click(screen.getByRole('button', { name: /add student/i }))
}

describe('Student Management App', () => {
  it('starts empty with 0 total students and shows empty state', () => {
    render(<App />)

    expect(screen.getByTestId('total-students-count')).toHaveTextContent('0')
    expect(screen.getByText(/no students added yet/i)).toBeInTheDocument()
  })

  it('creates students, displays all fields in the list, resets the form, and updates total count', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addStudentThroughForm(user, {
      name: 'Rahim Uddin',
      email: 'rahim@university.edu',
      phone: '+880 1711-223344',
      department: 'Computer Science & Engineering',
    })

    expect(screen.getByTestId('total-students-count')).toHaveTextContent('1')
    expect(screen.getByTestId('active-departments-count')).toHaveTextContent('1')
    expect(await screen.findByText(/added rahim uddin/i)).toBeInTheDocument()

    const table = screen.getByRole('table')
    expect(within(table).getByText('Rahim Uddin')).toBeInTheDocument()
    expect(within(table).getByText('rahim@university.edu')).toBeInTheDocument()
    expect(within(table).getByText('+880 1711-223344')).toBeInTheDocument()
    expect(within(table).getByText('Computer Science & Engineering')).toBeInTheDocument()

    // Form fields reset after successful submission
    expect(screen.getByLabelText(/student name/i)).toHaveValue('')
    expect(screen.getByLabelText(/^email$/i)).toHaveValue('')
    expect(screen.getByLabelText(/phone number/i)).toHaveValue('')
    expect(screen.getByLabelText(/^department$/i)).toHaveAttribute('data-value', '')
    expect(screen.getByLabelText(/^department$/i)).toHaveTextContent(/select department/i)
  })

  it('shows validation errors on invalid submit and blocks duplicate emails', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /add student/i }))
    expect(screen.getByText(/student name is required/i)).toBeInTheDocument()
    expect(screen.getByText(/email is required/i)).toBeInTheDocument()
    expect(screen.getByText(/phone number is required/i)).toBeInTheDocument()
    expect(screen.getByText(/please select a department/i)).toBeInTheDocument()

    await addStudentThroughForm(user, {
      name: 'Sadia Islam',
      email: 'sadia@university.edu',
      phone: '01812345678',
      department: 'Data Science',
    })
    expect(screen.getByTestId('total-students-count')).toHaveTextContent('1')

    // Attempt duplicate email
    await addStudentThroughForm(user, {
      name: 'Sadia Clone',
      email: 'SADIA@university.edu',
      phone: '01999887766',
      department: 'Economics',
    })
    expect(screen.getByText(/already exists/i)).toBeInTheDocument()
    expect(screen.getByTestId('total-students-count')).toHaveTextContent('1')
  })

  it('searches students by name case-insensitively and handles empty search results', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addStudentThroughForm(user, {
      name: 'Nusrat Jahan',
      email: 'nusrat@university.edu',
      phone: '01711111111',
      department: 'Software Engineering',
    })
    await addStudentThroughForm(user, {
      name: 'Tanvir Ahmed',
      email: 'tanvir@university.edu',
      phone: '01822222222',
      department: 'Business Administration',
    })

    const searchInput = screen.getByRole('searchbox', { name: /search students by name/i })
    await user.type(searchInput, '  tanvir ')

    expect(screen.getByText('Tanvir Ahmed')).toBeInTheDocument()
    expect(screen.queryByText('Nusrat Jahan')).not.toBeInTheDocument()
    expect(screen.getByText('Showing 1 of 2 students')).toBeInTheDocument()
    expect(screen.getByTestId('total-students-count')).toHaveTextContent('2')

    await user.clear(searchInput)
    await user.type(searchInput, 'NonExistentName')
    expect(screen.getByRole('heading', { name: /^no students found$/i })).toBeInTheDocument()
    expect(screen.getByText(/try checking the spelling/i)).toBeInTheDocument()

    // Clear search via the inline search clear icon button
    await user.click(screen.getByRole('button', { name: /clear search input/i }))
    expect(screen.getByText('Nusrat Jahan')).toBeInTheDocument()
    expect(screen.getByText('Tanvir Ahmed')).toBeInTheDocument()
  })

  it('deletes the exact student via confirmation modal even while filtered', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addStudentThroughForm(user, {
      name: 'Karim Mia',
      email: 'karim@university.edu',
      phone: '01712341234',
      department: 'Civil Engineering',
    })
    await addStudentThroughForm(user, {
      name: 'Kamal Hossain',
      email: 'kamal@university.edu',
      phone: '01812341234',
      department: 'Mechanical Engineering',
    })

    const searchInput = screen.getByRole('searchbox', { name: /search students by name/i })
    await user.type(searchInput, 'Kamal')

    // Clicking Delete opens confirmation modal first without deleting yet
    await user.click(screen.getByRole('button', { name: /delete kamal hossain/i }))
    const cancelDialog = screen.getByRole('dialog')
    expect(within(cancelDialog).getByText(/^delete student$/i)).toBeInTheDocument()
    expect(screen.getByTestId('total-students-count')).toHaveTextContent('2')

    // Cancelling modal keeps student intact
    await user.click(within(cancelDialog).getByRole('button', { name: /^cancel$/i }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByTestId('total-students-count')).toHaveTextContent('2')

    // Open modal again and confirm Delete
    await user.click(screen.getByRole('button', { name: /delete kamal hossain/i }))
    const confirmDialog = screen.getByRole('dialog')
    await user.click(within(confirmDialog).getByRole('button', { name: /^delete$/i }))

    // Kamal removed after confirmation
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByTestId('total-students-count')).toHaveTextContent('1')
    expect(await screen.findByText(/removed kamal hossain/i)).toBeInTheDocument()

    await user.clear(searchInput)
    expect(screen.getByText('Karim Mia')).toBeInTheDocument()
    expect(screen.queryByText('Kamal Hossain')).not.toBeInTheDocument()
  })

  it('edits an existing student via modal, preserves Add form draft, and supports Cancel and Escape', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addStudentThroughForm(user, {
      name: 'Mehedi Hasan',
      email: 'mehedi@university.edu',
      phone: '01611223344',
      department: 'English',
    })

    // Type a partial draft into Add New Student form and ensure opening Edit modal preserves it
    const addNameInput = screen.getByLabelText(/student name/i)
    await user.type(addNameInput, 'Draft Student')

    await user.click(screen.getByRole('button', { name: /edit mehedi hasan/i }))

    const editDialog = screen.getByRole('dialog')
    expect(within(editDialog).getByRole('heading', { name: /edit student/i })).toBeInTheDocument()
    const modalNameInput = within(editDialog).getByLabelText(/student name/i)
    expect(modalNameInput).toHaveValue('Mehedi Hasan')

    // Cancel edit closes modal without changing student
    await user.clear(modalNameInput)
    await user.type(modalNameInput, 'Discarded Name')
    await user.click(within(editDialog).getByRole('button', { name: /^cancel$/i }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Mehedi Hasan')).toBeInTheDocument()
    expect(screen.queryByText('Discarded Name')).not.toBeInTheDocument()
    expect(addNameInput).toHaveValue('Draft Student')

    // Escape closes modal cleanly
    await user.click(screen.getByRole('button', { name: /edit mehedi hasan/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    // Edit again and save changes
    await user.click(screen.getByRole('button', { name: /edit mehedi hasan/i }))
    const activeEditDialog = screen.getByRole('dialog')
    const editNameInput = within(activeEditDialog).getByLabelText(/student name/i)
    const editDeptSelect = within(activeEditDialog).getByLabelText(/^department$/i)

    await user.clear(editNameInput)
    await user.type(editNameInput, 'Mehedi Hasan Chowdhury')
    await selectCustomOption(user, editDeptSelect, 'Data Science')
    await user.click(within(activeEditDialog).getByRole('button', { name: /update student/i }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Mehedi Hasan Chowdhury')).toBeInTheDocument()
    expect(await screen.findByText(/updated mehedi hasan chowdhury/i)).toBeInTheDocument()
    expect(addNameInput).toHaveValue('Draft Student')
    const table = screen.getByRole('table')
    expect(within(table).getByText('Data Science')).toBeInTheDocument()
    expect(screen.getByTestId('total-students-count')).toHaveTextContent('1')
  })

  it('persists students to and restores students from LocalStorage', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        {
          id: 'persisted-1',
          name: 'Ayesha Siddiqua',
          email: 'ayesha@university.edu',
          phone: '+880 1755-667788',
          department: 'Economics',
        },
      ]),
    )

    const user = userEvent.setup()
    const { unmount } = render(<App />)

    expect(screen.getByTestId('total-students-count')).toHaveTextContent('1')
    expect(screen.getByText('Ayesha Siddiqua')).toBeInTheDocument()

    await addStudentThroughForm(user, {
      name: 'Rafiul Islam',
      email: 'rafiul@university.edu',
      phone: '+880 1955-443322',
      department: 'Software Engineering',
    })

    unmount()

    // Re-mounting reads updated data from LocalStorage
    render(<App />)
    expect(screen.getByTestId('total-students-count')).toHaveTextContent('2')
    expect(screen.getByText('Ayesha Siddiqua')).toBeInTheDocument()
    expect(screen.getByText('Rafiul Islam')).toBeInTheDocument()
  })

  it('loads sample students on click from the empty state', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /load sample students/i }))
    expect(Number(screen.getByTestId('total-students-count').textContent)).toBeGreaterThanOrEqual(40)
    // With 42 sample students and default 5 rows/page, ellipsis pagination is active immediately
    expect(screen.getByRole('button', { name: /^page 9$/i })).toBeInTheDocument()
  })

  it('filters students by department and combines department filter with name search', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addStudentThroughForm(user, {
      name: 'Nusrat Jahan',
      email: 'nusrat@university.edu',
      phone: '01711111111',
      department: 'Data Science',
    })
    await addStudentThroughForm(user, {
      name: 'Nayeem Islam',
      email: 'nayeem@university.edu',
      phone: '01822222222',
      department: 'Software Engineering',
    })
    await addStudentThroughForm(user, {
      name: 'Tanvir Ahmed',
      email: 'tanvir@university.edu',
      phone: '01933333333',
      department: 'Data Science',
    })

    const deptFilter = screen.getByRole('combobox', { name: /filter by department/i })
    expect(screen.queryByRole('button', { name: /^clear$/i })).not.toBeInTheDocument()

    await selectCustomOption(user, deptFilter, 'Data Science')

    expect(screen.getByText('Nusrat Jahan')).toBeInTheDocument()
    expect(screen.getByText('Tanvir Ahmed')).toBeInTheDocument()
    expect(screen.queryByText('Nayeem Islam')).not.toBeInTheDocument()
    expect(screen.getByText('Showing 2 of 3 students')).toBeInTheDocument()

    // Inline Clear button appears when department filter is active and clears it on click
    const inlineClearBtn = screen.getByRole('button', { name: /^clear$/i })
    await user.click(inlineClearBtn)
    expect(deptFilter).toHaveAttribute('data-value', '')
    expect(screen.getByText('Nayeem Islam')).toBeInTheDocument()
    expect(screen.getByText('Showing 1–3 of 3 students')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^clear$/i })).not.toBeInTheDocument()

    // Re-apply department filter and combine with name search
    await selectCustomOption(user, deptFilter, 'Data Science')

    // Combine name search + department filter
    const searchInput = screen.getByRole('searchbox', { name: /search students by name/i })
    await user.type(searchInput, 'Nusrat')

    expect(screen.getByText('Nusrat Jahan')).toBeInTheDocument()
    expect(screen.queryByText('Tanvir Ahmed')).not.toBeInTheDocument()
    expect(screen.getByText('Showing 1 of 3 students')).toBeInTheDocument()

    // Empty combined filter state
    await user.clear(searchInput)
    await user.type(searchInput, 'Nayeem')
    expect(screen.getByRole('heading', { name: /^no students found$/i })).toBeInTheDocument()
    expect(screen.getByText(/try adjusting/i)).toBeInTheDocument()

    // Clear search & department filter via toolbar controls
    await user.click(screen.getByRole('button', { name: /clear search input/i }))
    await user.click(screen.getByRole('button', { name: /^clear$/i }))
    expect(deptFilter).toHaveAttribute('data-value', '')
    expect(deptFilter).toHaveTextContent('All Departments')
    expect(searchInput).toHaveValue('')
    expect(screen.getByText('Nayeem Islam')).toBeInTheDocument()

    // Empty department-only filter state & toolbar Clear button
    await selectCustomOption(user, deptFilter, 'Economics')
    expect(screen.getByText(/currently no records under/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^clear$/i }))
    expect(deptFilter).toHaveAttribute('data-value', '')
    expect(screen.getByText('Nusrat Jahan')).toBeInTheDocument()
  })

  it('supports keyboard navigation, Escape dismissal, and outside-click closing on custom dropdowns', async () => {
    const user = userEvent.setup()
    render(<App />)

    const deptCombobox = screen.getByLabelText(/^department$/i)
    deptCombobox.focus()

    // Open with ArrowDown, move down to 2nd option ('Software Engineering'), select with Enter
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    expect(deptCombobox).toHaveAttribute('aria-expanded', 'false')
    expect(deptCombobox).toHaveAttribute('data-value', 'Software Engineering')
    expect(deptCombobox).toHaveTextContent('Software Engineering')

    // Open again and dismiss with Escape without changing value
    await user.click(deptCombobox)
    expect(deptCombobox).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{Escape}')
    expect(deptCombobox).toHaveAttribute('aria-expanded', 'false')
    expect(deptCombobox).toHaveAttribute('data-value', 'Software Engineering')

    // Open, hover another option, verify leaving the listbox clears sticky hover, then click outside
    await user.click(deptCombobox)
    const listbox = screen.getByRole('listbox')
    const dataScienceOpt = within(listbox).getByRole('option', { name: 'Data Science' })
    await user.hover(dataScienceOpt)
    expect(dataScienceOpt).toHaveClass('bg-slate-100')
    await user.unhover(listbox)
    expect(dataScienceOpt).not.toHaveClass('bg-slate-100')
    expect(deptCombobox).not.toHaveAttribute('aria-activedescendant')
    await user.click(document.body)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('sorts student columns ascending and descending like DataTables when clicking column headers', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        {
          id: 'sort-1',
          name: 'John Doe',
          email: 'john.doe@harvard.edu',
          phone: '+1 617-555-0101',
          department: 'Computer Science & Engineering',
        },
        {
          id: 'sort-2',
          name: 'Jane Smith',
          email: 'jane.smith@stanford.edu',
          phone: '+1 650-555-0102',
          department: 'Data Science',
        },
        {
          id: 'sort-3',
          name: 'Michael Johnson',
          email: 'michael.johnson@mit.edu',
          phone: '+1 617-555-0103',
          department: 'Business Administration',
        },
        {
          id: 'sort-4',
          name: 'Emily Davis',
          email: 'emily.davis@berkeley.edu',
          phone: '+1 510-555-0104',
          department: 'Software Engineering',
        },
      ]),
    )

    const user = userEvent.setup()
    render(<App />)

    const table = screen.getByRole('table')
    const nameHeader = within(table).getByRole('columnheader', { name: /student name/i })
    const deptHeader = within(table).getByRole('columnheader', { name: /department/i })

    expect(nameHeader).toHaveAttribute('aria-sort', 'none')
    expect(deptHeader).toHaveAttribute('aria-sort', 'none')

    const getRenderedRowNames = () =>
      within(table)
        .getAllByRole('row')
        .slice(1)
        .map((row) => row.querySelector('td p').textContent)

    // 1st click on Student Name -> Ascending (A -> Z)
    await user.click(within(nameHeader).getByRole('button', { name: /student name/i }))
    expect(nameHeader).toHaveAttribute('aria-sort', 'ascending')
    expect(getRenderedRowNames()).toEqual([
      'Emily Davis',
      'Jane Smith',
      'John Doe',
      'Michael Johnson',
    ])

    // 2nd click on Student Name -> Descending (Z -> A)
    await user.click(within(nameHeader).getByRole('button', { name: /student name/i }))
    expect(nameHeader).toHaveAttribute('aria-sort', 'descending')
    expect(getRenderedRowNames()).toEqual([
      'Michael Johnson',
      'John Doe',
      'Jane Smith',
      'Emily Davis',
    ])

    // 3rd click on Student Name -> Resets back to initial default order
    await user.click(within(nameHeader).getByRole('button', { name: /student name/i }))
    expect(nameHeader).toHaveAttribute('aria-sort', 'none')
    expect(getRenderedRowNames()).toEqual([
      'John Doe',
      'Jane Smith',
      'Michael Johnson',
      'Emily Davis',
    ])

    // Click Department header -> switches active sort to Department Ascending
    await user.click(within(deptHeader).getByRole('button', { name: /department/i }))
    expect(deptHeader).toHaveAttribute('aria-sort', 'ascending')
    expect(nameHeader).toHaveAttribute('aria-sort', 'none')
    expect(getRenderedRowNames()).toEqual([
      'Michael Johnson', // Business Administration
      'John Doe', // Computer Science & Engineering
      'Jane Smith', // Data Science
      'Emily Davis', // Software Engineering
    ])
  })

  it('supports multi-row selection, select-all scoped to visible filter, and bulk delete confirmation', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        {
          id: 'sel-1',
          name: 'John Doe',
          email: 'john.doe@harvard.edu',
          phone: '+1 617-555-0101',
          department: 'Computer Science & Engineering',
        },
        {
          id: 'sel-2',
          name: 'Jane Smith',
          email: 'jane.smith@stanford.edu',
          phone: '+1 650-555-0102',
          department: 'Data Science',
        },
        {
          id: 'sel-3',
          name: 'Michael Johnson',
          email: 'michael.johnson@mit.edu',
          phone: '+1 617-555-0103',
          department: 'Business Administration',
        },
        {
          id: 'sel-4',
          name: 'Emily Davis',
          email: 'emily.davis@berkeley.edu',
          phone: '+1 510-555-0104',
          department: 'Software Engineering',
        },
      ]),
    )

    const user = userEvent.setup()
    render(<App />)
    expect(screen.getByTestId('total-students-count')).toHaveTextContent('4')

    const selectAllCheckbox = screen.getByRole('checkbox', { name: /select all students/i })
    expect(selectAllCheckbox).not.toBeChecked()
    expect(selectAllCheckbox.indeterminate).toBe(false)

    // Select 2 individual rows -> indeterminate header checkbox + bulk action bar
    await user.click(screen.getByRole('checkbox', { name: /select john doe/i }))
    await user.click(screen.getByRole('checkbox', { name: /select emily davis/i }))

    expect(selectAllCheckbox.indeterminate).toBe(true)
    expect(screen.getByText(/2 students selected/i)).toBeInTheDocument()

    // Clear selection resets checkboxes and hides bulk bar
    await user.click(screen.getByRole('button', { name: /clear selection/i }))
    expect(screen.queryByRole('region', { name: /bulk selection actions/i })).not.toBeInTheDocument()
    expect(selectAllCheckbox.indeterminate).toBe(false)

    // Filter by search ("J" matches John Doe, Jane Smith, Michael Johnson = 3 visible) & Select All visible
    const searchInput = screen.getByRole('searchbox', { name: /search students by name/i })
    await user.type(searchInput, 'j')
    await user.click(selectAllCheckbox)

    expect(selectAllCheckbox).toBeChecked()
    expect(screen.getByText(/3 students selected/i)).toBeInTheDocument()

    // Clear search -> Emily Davis was hidden so she remains unselected (3 of 4 selected)
    await user.click(screen.getByRole('button', { name: /clear search input/i }))
    expect(screen.getByRole('checkbox', { name: /select emily davis/i })).not.toBeChecked()

    // Trigger Bulk Delete -> confirm plural modal -> verify 3 removed & 1 remaining
    await user.click(screen.getByRole('button', { name: /delete selected \(3\)/i }))
    const bulkDialog = screen.getByRole('dialog')
    expect(within(bulkDialog).getByText(/^delete students$/i)).toBeInTheDocument()
    expect(within(bulkDialog).getByText(/3 selected students/i)).toBeInTheDocument()

    await user.click(within(bulkDialog).getByRole('button', { name: /^delete$/i }))

    expect(screen.getByTestId('total-students-count')).toHaveTextContent('1')
    expect(screen.getByText('Emily Davis')).toBeInTheDocument()
    expect(screen.queryByText('John Doe')).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: /bulk selection actions/i })).not.toBeInTheDocument()
    expect(await screen.findByText(/removed 3 students/i)).toBeInTheDocument()
  })

  it('exports visible filtered students and selected students to CSV cleanly', async () => {
    const createUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test-export')
    const revokeUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    const user = userEvent.setup()
    render(<App />)

    // Hidden when list is empty
    expect(screen.queryByRole('button', { name: /export csv/i })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /load sample students/i }))

    // Export visible students via toolbar button
    await user.click(screen.getByRole('button', { name: /^export csv$/i }))
    expect(createUrlSpy).toHaveBeenCalledTimes(1)
    expect(clickSpy).toHaveBeenCalledTimes(1)
    expect(await screen.findByText(/exported 42 students to csv/i)).toBeInTheDocument()

    // Select 2 specific rows and export selected via bulk action bar
    await user.click(screen.getByRole('checkbox', { name: /select john doe/i }))
    await user.click(screen.getByRole('checkbox', { name: /select jane smith/i }))
    await user.click(screen.getByRole('button', { name: /export selected \(2\)/i }))

    expect(createUrlSpy).toHaveBeenCalledTimes(2)
    expect(await screen.findByText(/exported 2 selected students to csv/i)).toBeInTheDocument()

    createUrlSpy.mockRestore()
    revokeUrlSpy.mockRestore()
    clickSpy.mockRestore()
  })

  it('paginates rows, supports Show entries page sizes, cross-page selection, and clamps pages on delete', async () => {
    const sevenStudents = Array.from({ length: 7 }, (_, idx) => ({
      id: `pg-stu-${idx + 1}`,
      name: `Student ${idx + 1}`,
      email: `student${idx + 1}@stanford.edu`,
      phone: `+1 650-555-010${idx + 1}`,
      department: 'Computer Science & Engineering',
    }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sevenStudents))

    const user = userEvent.setup()
    render(<App />)

    // Default page size is 5 -> Page 1 shows Student 1..5, hides Student 6 & 7
    expect(screen.getByText('Student 1')).toBeInTheDocument()
    expect(screen.getByText('Student 5')).toBeInTheDocument()
    expect(screen.queryByText('Student 6')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /previous page/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /next page/i })).toBeEnabled()
    expect(screen.getByRole('button', { name: /^page 1$/i })).toHaveAttribute(
      'aria-current',
      'page',
    )

    // Header checkbox selects the 5 students on Page 1 & offers cross-page "Select all 7 students"
    await user.click(screen.getByRole('checkbox', { name: /select all students/i }))
    expect(screen.getByText(/5 students selected/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /select all 7 students/i }))
    expect(screen.getByText(/7 students selected/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /clear selection/i }))

    // Navigate to Page 2 -> Student 6 & 7 visible, then switch "Show entries" to 10 -> displays all 7 on Page 1
    await user.click(screen.getByRole('button', { name: /next page/i }))
    expect(screen.getByRole('button', { name: /^page 2$/i })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('button', { name: /next page/i })).toBeDisabled()
    expect(screen.getByText('Student 6')).toBeInTheDocument()
    expect(screen.getByText('Student 7')).toBeInTheDocument()
    expect(screen.queryByText('Student 1')).not.toBeInTheDocument()

    const showEntriesCombobox = screen.getByRole('combobox', { name: /rows per page/i })
    await selectCustomOption(user, showEntriesCombobox, '10')

    expect(screen.getByText('Student 1')).toBeInTheDocument()
    expect(screen.getByText('Student 7')).toBeInTheDocument()
    expect(screen.getByText('Showing 1–7 of 7 students')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /next page/i })).toBeDisabled()

    // Switch back to 5 entries, go to Page 2, and bulk delete Student 6 & 7 -> clamps back to Page 1
    await selectCustomOption(user, showEntriesCombobox, '5')
    await user.click(screen.getByRole('button', { name: /next page/i }))
    await user.click(screen.getByRole('checkbox', { name: /select all students/i }))
    await user.click(screen.getByRole('button', { name: /delete selected \(2\)/i }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /^delete$/i }))

    expect(screen.getByText('Student 1')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^page 1$/i })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('button', { name: /next page/i })).toBeDisabled()
  })

  it('prepends newly added students to the top of page 1 when paginated', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /load sample students/i }))
    await user.click(screen.getByRole('button', { name: /^page 2$/i }))
    expect(screen.getByRole('button', { name: /^page 2$/i })).toHaveAttribute(
      'aria-current',
      'page',
    )

    await addStudentThroughForm(user, {
      name: 'Zara Chowdhury',
      email: 'zara.chowdhury@northsouth.edu',
      phone: '+880 1712-998877',
      department: 'Computer Science & Engineering',
    })

    expect(screen.getByTestId('total-students-count')).toHaveTextContent('43')
    expect(screen.getByRole('button', { name: /^page 1$/i })).toHaveAttribute(
      'aria-current',
      'page',
    )

    const table = screen.getByRole('table')
    const firstRowName = within(table).getAllByRole('row')[1].querySelector('td p').textContent
    expect(firstRowName).toBe('Zara Chowdhury')
  })

  it('auto-dismisses form validation warnings after the configured timeout', () => {
    vi.useFakeTimers()
    try {
      render(<App />)

      fireEvent.click(screen.getByRole('button', { name: /add student/i }))
      expect(screen.getByText(/student name is required/i)).toBeInTheDocument()
      expect(screen.getByText(/please select a department/i)).toBeInTheDocument()

      act(() => {
        vi.advanceTimersByTime(ERROR_AUTO_DISMISS_MS - 100)
      })
      expect(screen.getByText(/student name is required/i)).toBeInTheDocument()

      act(() => {
        vi.advanceTimersByTime(100)
      })
      expect(screen.queryByText(/student name is required/i)).not.toBeInTheDocument()
      expect(screen.queryByText(/email is required/i)).not.toBeInTheDocument()
      expect(screen.queryByText(/phone number is required/i)).not.toBeInTheDocument()
      expect(screen.queryByText(/please select a department/i)).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })
})
