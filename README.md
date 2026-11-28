# Student Management App

A clean, responsive **Student Management Application** built with **React 19**, **Vite**, and **Tailwind CSS v4**. Users can register, view, search, filter, edit, and delete student records with automatic persistence in browser `localStorage`.

---

## Features

### Core Requirements
- **Create Student Form:** Controlled form with validation for **Student Name**, **Email** (including format & duplicate email checks), **Phone Number**, and a custom accessible **Department** dropdown.
- **Display Student List:** Semantic, accessible student directory displaying **Name**, **Email**, **Phone**, and color-coded **Department** badges.
- **Delete Student:** Minimalistic confirmation modal before removing a student, plus a non-blocking **Undo** option to recover accidental deletions.
- **Search Student:** Real-time, case-insensitive student filtering by name with live result counters and quick search clear.
- **Responsive Design:** Desktop table layout (`>= 768px`) that cleanly adapts into stacked cards on mobile screens (`< 768px`).

### Bonus Features Included
- **Pagination & Rows Per Page:** Configurable **Show entries** (`5`, `10`, `25`, `50`), range summary (`Showing X to Y of Z entries`), ellipsis-aware page controls, and automatic page clamping on filter/delete.
- **CSV Export:** Export all visible/filtered student records or specifically selected rows as an Excel-compatible UTF-8 `.csv` file with formula-injection protection.
- **Multi-Row Selection & Bulk Delete:** Select multiple rows (with `Shift+Click` range support and filter-aware **Select All** indeterminate checkbox) to remove multiple students at once with confirmation and full batch **Undo**.
- **Sortable Table Columns:** Clickable column headers (**Student Name**, **Email**, **Phone**, **Department**) with ascending/descending sorting indicators.
- **Department Filtering:** Filter students by department alongside real-time name search (works independently or combined) with one-click filter reset.
- **Edit Student Modal:** Update any existing student's name, email, phone number, or department in a focused modal dialog without losing scroll position or form drafts.
- **Total Counters:** Live header statistics showing **Total Students** and **Total Departments**.
- **LocalStorage Persistence:** Student data is automatically saved to and restored from `localStorage` across page reloads.

---

## Tech Stack

- **Frontend Library:** React 19 (`.jsx`)
- **Build Tool:** Vite 8 (`@vitejs/plugin-react`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons & Notifications:** Lucide React (`lucide-react`), Sonner (`sonner`)
- **Testing & Quality:** Vitest, React Testing Library, User Event, JSDOM, ESLint

---

## Project Structure

```text
src/
├── components/
│   ├── DeleteConfirmModal.jsx # Minimalistic accessible delete confirmation dialog
│   ├── DropdownSelect.jsx     # Custom React dropdown with keyboard navigation
│   ├── EditStudentModal.jsx   # Focused modal dialog for editing existing students
│   ├── HeaderStats.jsx        # App header with Total Students & Total Departments
│   ├── SearchBar.jsx          # Real-time search input, department filter & counter
│   ├── StudentForm.jsx        # Controlled Add New Student form with validation
│   └── StudentList.jsx        # Responsive desktop table / mobile cards + empty states
├── constants/
│   └── departments.js         # Department list, badge styles, storage key & sample data
├── test/
│   └── setup.js               # Vitest & Testing Library test environment setup
├── utils/
│   ├── csv.js                 # RFC-4180 CSV builder, BOM & Blob download helper
│   ├── csv.test.js            # Unit tests for CSV escaping and export
│   ├── validation.js          # Form validation, ID generation & safe storage loader
│   └── validation.test.js     # Unit tests for validation and storage helpers
├── App.jsx                    # Application state, derived filtering & localStorage sync
├── App.test.jsx               # End-to-end component integration tests
├── index.css                  # Tailwind CSS v4 entry & input resets
└── main.jsx                   # React root entry point
```

---

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/ArkaKarmoker/student-management-app.git
cd student-management-app
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start the development server
```bash
npm run dev
```

### 4. Run tests, linter, and production build
```bash
npm test
npm run lint
npm run build
```
