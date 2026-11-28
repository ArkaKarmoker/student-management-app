# 🎓 Student Management App

![React](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Lucide](https://img.shields.io/badge/Lucide_Icons-F56565?style=for-the-badge&logo=lucide&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)

A modern, responsive, and accessible **Student Management App** web application built with React, Vite, Tailwind CSS, and Vitest.

---

## 📸 Application Preview

![Student Management App Preview](Screenshot.jpeg)

---

## ✨ Features

- **Student Registration**: Controlled form for Student Name, Email, Phone Number, and Department with field validation, email/phone format checks, and case-insensitive duplicate email prevention.
- **Student Directory & Live Stats**: Responsive desktop table and mobile card layout with color-coded department badges, 3-state sortable columns, and real-time **Total Students** & **Total Departments** counters.
- **Search & Department Filtering**: Instant case-insensitive name search paired with a custom keyboard-accessible department filter dropdown and one-click filter reset.
- **Edit & Safe Deletion**: Focused modal dialog for editing student details without losing form drafts, protected by confirmation modals and non-intrusive toast notifications.
- **Bulk Actions & CSV Export**: Custom-styled multi-row selection (`Shift+Click` range support & cross-page select-all), bulk deletion, and Excel-compatible UTF-8 `.csv` export with formula-injection protection.
- **Pagination & Persistence**: Configurable page sizes (`5`, `10`, `25`, `50`), sliding-window pagination, one-click **Load Sample Students** (`42` demo records), and automatic `localStorage` persistence across reloads.

---

## 🛠️ Tech Stack

- **Core**: [React 19](https://react.dev/), [Vite 8](https://vite.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons & Notifications**: [Lucide React](https://lucide.dev/), [Sonner](https://sonner.emilkowal.ski/)
- **Testing & Quality**: [Vitest](https://vitest.dev/), [React Testing Library](https://testing-library.com/), [ESLint](https://eslint.org/)

---

## 🚀 Quick Start

### 1. Clone Repository

```bash
git clone https://github.com/ArkaKarmoker/student-management-app.git
```

### 2. Navigate to Project Directory

```bash
cd student-management-app
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run Development Server

```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### 5. Run Tests

```bash
npm test
```
The project includes **22 automated unit and integration tests** verifying form validations, CRUD modal workflows, search and department filtering, column sorting, multi-row selection, CSV export, pagination, and `localStorage` persistence.

### 6. Build for Production

```bash
npm run build
```

### 7. Preview Production Build

```bash
npm run preview
```

---

Developed by [Arka Karmoker](https://github.com/ArkaKarmoker)  
Project Repository: https://github.com/ArkaKarmoker/student-management-app
