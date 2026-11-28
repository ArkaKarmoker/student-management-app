import { describe, expect, it, vi } from 'vitest'
import { buildStudentsCsv, downloadStudentsCsv, escapeCsvCell } from './csv'

describe('CSV export utilities', () => {
  it('escapes commas, double quotes, and newlines per RFC 4180 while keeping standard phones intact', () => {
    expect(escapeCsvCell('John Doe')).toBe('John Doe')
    expect(escapeCsvCell('+1 617-555-0142')).toBe('+1 617-555-0142')
    expect(escapeCsvCell('+880 1712-345678')).toBe('+880 1712-345678')
    expect(escapeCsvCell('Doe, John "Jr."')).toBe('"Doe, John ""Jr."""')
    expect(escapeCsvCell('=HYPERLINK("http://evil")')).toBe('"\'=HYPERLINK(""http://evil"")"')
  })

  it('neutralizes spreadsheet formula injection prefixes', () => {
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)")
    expect(escapeCsvCell('@cmd')).toBe("'@cmd")
    expect(escapeCsvCell('+cmd|calc')).toBe("'+cmd|calc")
  })

  it('builds UTF-8 BOM CSV content with CRLF line endings', () => {
    const csv = buildStudentsCsv([
      {
        id: '1',
        name: 'John Doe',
        email: 'john.doe@harvard.edu',
        phone: '+1 617-555-0142',
        department: 'Computer Science & Engineering',
      },
    ])

    expect(csv.startsWith('\uFEFF')).toBe(true)
    expect(csv).toBe(
      '\uFEFFStudent Name,Email,Phone Number,Department\r\nJohn Doe,john.doe@harvard.edu,+1 617-555-0142,Computer Science & Engineering',
    )
  })

  it('triggers a Blob download link and cleans up object URLs', () => {
    const createUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-csv')
    const revokeUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    expect(downloadStudentsCsv([])).toBe(false)

    const downloaded = downloadStudentsCsv(
      [
        {
          id: '1',
          name: 'Jane Smith',
          email: 'jane.smith@stanford.edu',
          phone: '+1 650-555-0184',
          department: 'Data Science',
        },
      ],
      'test-students.csv',
    )

    expect(downloaded).toBe(true)
    expect(createUrlSpy).toHaveBeenCalledTimes(1)
    expect(clickSpy).toHaveBeenCalledTimes(1)
    expect(revokeUrlSpy).toHaveBeenCalledWith('blob:mock-csv')

    createUrlSpy.mockRestore()
    revokeUrlSpy.mockRestore()
    clickSpy.mockRestore()
  })
})
