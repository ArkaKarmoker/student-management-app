import { describe, expect, it } from 'vitest'
import {
  loadStoredStudents,
  validateStudentForm,
} from './validation'

describe('validation utilities', () => {
  const existing = [
    {
      id: 'stu-1',
      name: 'Nusrat Jahan',
      email: 'nusrat@university.edu',
      phone: '+880 1712-345678',
      department: 'Computer Science & Engineering',
    },
  ]

  it('flags empty required fields', () => {
    const result = validateStudentForm(
      { name: '   ', email: '', phone: '', department: '' },
      existing,
    )
    expect(result.isValid).toBe(false)
    expect(result.errors).toEqual({
      name: 'Student name is required.',
      email: 'Email is required.',
      phone: 'Phone number is required.',
      department: 'Please select a department.',
    })
  })

  it('rejects duplicate emails case-insensitively during creation, but allows same email when editing that student', () => {
    const duplicateCreate = validateStudentForm(
      {
        name: 'Another Student',
        email: 'NUSRAT@university.edu',
        phone: '01712345678',
        department: 'Data Science',
      },
      existing,
    )
    expect(duplicateCreate.isValid).toBe(false)
    expect(duplicateCreate.errors.email).toMatch(/already exists/i)

    const validSelfEdit = validateStudentForm(
      {
        name: 'Nusrat Jahan Updated',
        email: 'NUSRAT@university.edu',
        phone: '01712345678',
        department: 'Data Science',
      },
      existing,
      'stu-1',
    )
    expect(validSelfEdit.isValid).toBe(true)
  })

  it('validates international and local phone formats and rejects invalid ones', () => {
    expect(
      validateStudentForm({
        name: 'Arif',
        email: 'arif@uni.edu',
        phone: '+880 (171) 234-5678',
        department: 'Economics',
      }).isValid,
    ).toBe(true)

    const badPhone = validateStudentForm({
      name: 'Arif',
      email: 'arif@uni.edu',
      phone: '12345abc',
      department: 'Economics',
    })
    expect(badPhone.isValid).toBe(false)
    expect(badPhone.errors.phone).toMatch(/valid phone number/i)
  })

  it('safely loads stored students and ignores corrupted localStorage payloads', () => {
    const key = 'test_students_key'
    expect(loadStoredStudents(key)).toEqual([])

    localStorage.setItem(key, '{bad json')
    expect(loadStoredStudents(key)).toEqual([])

    localStorage.setItem(key, JSON.stringify({ notAnArray: true }))
    expect(loadStoredStudents(key)).toEqual([])

    localStorage.setItem(
      key,
      JSON.stringify([
        existing[0],
        { id: 123, broken: true },
        null,
      ]),
    )
    expect(loadStoredStudents(key)).toEqual([existing[0]])
  })
})
