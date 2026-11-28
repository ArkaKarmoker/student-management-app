# 🎓 Student Management App

![React](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Lucide](https://img.shields.io/badge/Lucide_Icons-F56565?style=for-the-badge&logo=lucide&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)

A clean, responsive, and accessible **Student Management Application** built with React 19, Vite, Tailwind CSS, and Vitest.

---

## 📸 Application Preview

![Student Management App Preview](Screenshot.jpeg)

---

## ✨ Features

- **Student Registration**: Validated form with email/phone format checks and duplicate email prevention.
- **Student Directory & Stats**: Responsive table/card view with department badges, column sorting, and live header counters.
- **Search & Filtering**: Instant name search combined with a keyboard-accessible department filter and quick reset.
- **Edit & Safe Deletion**: Modal-based editing, delete confirmation dialogs, and real-time toast notifications.
- **Bulk Actions & CSV Export**: Multi-row selection (`Shift+Click` & cross-page), bulk delete, and UTF-8 CSV export.
- **Pagination & Persistence**: Configurable page sizes (`5–50`), smart pagination, 42 sample records, and `localStorage` sync.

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
