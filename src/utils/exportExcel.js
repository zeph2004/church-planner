import * as XLSX from 'xlsx';
import { CHURCH_GOALS } from '../data/strategicPlanData.js';

function getGoalLabel(goalId) {
  const goal = CHURCH_GOALS.find((g) => g.id === goalId);
  return goal ? `${goal.code}: ${goal.title}` : goalId || '';
}

function sanitizeFilenamePart(value) {
  return String(value || 'Idara')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'Idara';
}

function getTodayFormatted() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function applyNumberFormat(worksheet, colIndexes, startRowIndex, endRowIndex) {
  for (let r = startRowIndex; r <= endRowIndex; r++) {
    for (const c of colIndexes) {
      const cellRef = XLSX.utils.encode_cell({ r, c });
      const cell = worksheet[cellRef];
      if (cell && typeof cell.v === 'number') {
        cell.z = '#,##0';
      }
    }
  }
}

export function exportPlanToExcel(plan, resolvedDepartmentName) {
  const info = plan?.departmentInfo || {};
  const activities = plan?.activities || [];
  const year = info.year || '2027';
  const deptName = resolvedDepartmentName || info.name || 'Idara';
  const today = getTodayFormatted();

  const grandTotal = activities.reduce(
    (sum, act) => sum + (Number(act.activityBudgetTotal) || 0),
    0
  );

  const workbook = XLSX.utils.book_new();

  // ==================== SHEET 1: Mpango Mkakati ====================
  const sheet1Rows = [
    ['KANISA LA WAADVENTISTA WA SABATO USHINDI'],
    [`MPANGO MKAKATI NA BAJETI YA IDARA — MWAKA ${year}`],
    ['Jina la Idara', deptName],
    ['Majukumu ya Idara', info.responsibilities || ''],
    ['Mkuu wa Idara / Mwandishi', info.preparedBy || ''],
    ['Tarehe', today],
    [],
    [
      'Na.',
      'Lengo',
      'Aina',
      'Shughuli ya Kimkakati / Kiutendaji',
      'Kiashiria (KPI)',
      'Matokeo (Targets)',
      'Ushahidi wa Utekelezaji',
      'Muda',
      'Mhusika',
      'Gharama (TZS)',
    ],
  ];

  const sheet1DataStartRow = sheet1Rows.length;

  activities.forEach((act, idx) => {
    sheet1Rows.push([
      idx + 1,
      getGoalLabel(act.goalId),
      act.type === 'kimkakati' ? 'Kimkakati' : 'Kiutendaji',
      act.activity || '',
      act.kpi || '',
      act.target || '',
      act.evidence || '',
      act.timeline || '',
      act.responsible || deptName,
      Number(act.activityBudgetTotal) || 0,
    ]);
  });

  // Grand Total row
  sheet1Rows.push([
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    'JUMLA KUU YA BAJETI (TZS)',
    grandTotal,
  ]);

  const sheet1 = XLSX.utils.aoa_to_sheet(sheet1Rows);
  sheet1['!cols'] = [
    { wch: 6 },  // Na.
    { wch: 32 }, // Lengo
    { wch: 13 }, // Aina
    { wch: 34 }, // Shughuli
    { wch: 28 }, // KPI
    { wch: 28 }, // Targets
    { wch: 28 }, // Ushahidi
    { wch: 22 }, // Muda
    { wch: 22 }, // Mhusika
    { wch: 18 }, // Gharama (TZS)
  ];
  applyNumberFormat(sheet1, [9], sheet1DataStartRow, sheet1Rows.length - 1);

  XLSX.utils.book_append_sheet(workbook, sheet1, 'Mpango Mkakati');

  // ==================== SHEET 2: Mchanganuo wa Bajeti ====================
  const sheet2Rows = [
    [
      'Na. ya Shughuli',
      'Shughuli',
      'Lengo',
      'Hitaji',
      'Idadi',
      'Bei ya Kimoja (TZS)',
      'Jumla (TZS)',
    ],
  ];

  const sheet2DataStartRow = 1;

  activities.forEach((act, idx) => {
    if (act.noBudgetRequired || !Array.isArray(act.budgetItems) || act.budgetItems.length === 0) {
      return;
    }
    const goalLabel = getGoalLabel(act.goalId);
    act.budgetItems.forEach((row) => {
      const qty = Number(row.quantity) || 0;
      const unitCost = Number(row.unitCost) || 0;
      const total = Number(row.total) || qty * unitCost;
      sheet2Rows.push([
        idx + 1,
        act.activity || '',
        goalLabel,
        row.item || '',
        qty,
        unitCost,
        total,
      ]);
    });
  });

  // Grand Total row
  sheet2Rows.push([
    '',
    '',
    '',
    '',
    '',
    'JUMLA KUU YA BAJETI (TZS)',
    grandTotal,
  ]);

  const sheet2 = XLSX.utils.aoa_to_sheet(sheet2Rows);
  sheet2['!cols'] = [
    { wch: 16 }, // Na. ya Shughuli
    { wch: 34 }, // Shughuli
    { wch: 32 }, // Lengo
    { wch: 30 }, // Hitaji
    { wch: 10 }, // Idadi
    { wch: 20 }, // Bei ya Kimoja (TZS)
    { wch: 20 }, // Jumla (TZS)
  ];
  applyNumberFormat(sheet2, [4, 5, 6], sheet2DataStartRow, sheet2Rows.length - 1);

  XLSX.utils.book_append_sheet(workbook, sheet2, 'Mchanganuo wa Bajeti');

  const safeDept = sanitizeFilenamePart(deptName);
  const filename = `Mpango_Mkakati_${safeDept}_${year}.xlsx`;
  XLSX.writeFile(workbook, filename);
  return filename;
}
