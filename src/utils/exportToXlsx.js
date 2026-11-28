import ExcelJS from 'exceljs'

function styleRow(row, height, fillColor) {
  row.height = height
  row.eachCell(cell => {
    cell.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' },
    }
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
    if (fillColor) {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillColor } }
    }
  })
}

export default async function exportResults(groups, primaryColor) {
  const workbook = new ExcelJS.Workbook()
  const fillColor = primaryColor.slice(1)
  for (const { game, rows } of groups) {
    const title = game || ' '
    const sheet = workbook.addWorksheet(title)
    sheet.columns = [{ width: 20 }, { width: 25 }, { width: 10 }, { width: 40 }]
    sheet.mergeCells('A1:D1')
    const titleCell = sheet.getCell('A1')
    titleCell.value = title
    styleRow(sheet.getRow(1), 40, fillColor)
    titleCell.font = { ...titleCell.font, size: 14 }
    styleRow(sheet.addRow(['选手姓名', '得分', '排名', '备注']), 30, fillColor)
    for (const { record, scores, rank } of rows) {
      styleRow(sheet.addRow([record.name || '--', scores.full, rank, record.tips || '--']), 25)
    }
  }
  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  try {
    link.href = url
    link.download = '比赛成绩表.xlsx'
    link.click()
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }
}
