/**
 * Kanisa la Waadventista wa Sabato Ushindi (Ushindi SDA Church)
 * Google Apps Script — Mpokeaji wa Mipango Mkakati na Bajeti ya Idara
 *
 * Maelekezo ya Kuweka (Deployment):
 * 1. Fungua Google Sheet mpya ya Kanisa.
 * 2. Nenda: Extensions -> Apps Script.
 * 3. Futa msimbo wote uliopo na ubandike (paste) msimbo huu.
 * 4. Hifadhi (Ctrl+S / Cmd+S), kisha bofya: Deploy -> New deployment.
 * 5. Chagua Type: "Web app".
 *    - Execute as: "Me"
 *    - Who has access: "Anyone"
 * 6. Bofya "Deploy", kubali ruhusa (Authorize access), na unakili Web app URL.
 * 7. Weka URL hiyo kama VITE_SUBMIT_URL kwenye .env.local au Vercel Environment Variables.
 */

var SHEET_CONFIG = {
  SUMMARY: {
    name: 'Muhtasari wa Idara',
    headers: [
      'Tarehe ya Kuwasilisha',
      'Namba ya Kumbukumbu (Ref ID)',
      'Jina la Idara',
      'Majukumu ya Idara',
      'Mwandishi',
      'Mwaka',
      'Idadi ya Shughuli',
      'Jumla Kuu ya Bajeti (TZS)',
    ],
  },
  STRATEGIC_PLAN: {
    name: 'Mpango Mkakati',
    headers: [
      'Ref ID',
      'Tarehe',
      'Idara',
      'Lengo',
      'Aina',
      'Shughuli',
      'Kiashiria (KPI)',
      'Matokeo (Targets)',
      'Ushahidi',
      'Muda',
      'Mhusika',
      'Gharama (TZS)',
    ],
  },
  BUDGET: {
    name: 'Mchanganuo wa Bajeti',
    headers: [
      'Ref ID',
      'Idara',
      'Shughuli',
      'Lengo',
      'Hitaji',
      'Idadi',
      'Bei ya Kimoja (TZS)',
      'Jumla (TZS)',
    ],
  },
  BACKUP_JSON: {
    name: '_Kumbukumbu_JSON',
    headers: ['Ref ID', 'Tarehe', 'Payload JSON'],
  },
};

var HEADER_BG_COLOR = '#003B5C'; // ALPS Denim
var HEADER_TEXT_COLOR = '#FFFFFF';

/**
 * Lookup endpoint (GET) for retrieving a previously submitted plan by Ref ID.
 * Searches _Kumbukumbu_JSON from the bottom up (most recent first).
 */
function doGet(e) {
  try {
    var rawRefId =
      e && e.parameter && e.parameter.refId ? String(e.parameter.refId) : '';
    var targetRefId = rawRefId.trim().toUpperCase();

    if (!targetRefId) {
      return createJsonResponse({
        status: 'not_found',
        message: 'Namba ya kumbukumbu (Ref ID) haikupatikana.',
      });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var backupSheet = ss.getSheetByName(SHEET_CONFIG.BACKUP_JSON.name);

    if (!backupSheet) {
      return createJsonResponse({
        status: 'not_found',
        message: 'Namba ya kumbukumbu (Ref ID) haikupatikana.',
      });
    }

    var lastRow = backupSheet.getLastRow();
    if (lastRow <= 1) {
      return createJsonResponse({
        status: 'not_found',
        message: 'Namba ya kumbukumbu (Ref ID) haikupatikana.',
      });
    }

    var rows = backupSheet.getRange(2, 1, lastRow - 1, 3).getValues();
    for (var i = rows.length - 1; i >= 0; i--) {
      var rowRefId = String(rows[i][0] || '')
        .trim()
        .toUpperCase();
      if (rowRefId === targetRefId) {
        var payloadJson = String(rows[i][2] || '').trim();
        if (!payloadJson) {
          break;
        }
        return createJsonResponse({
          status: 'success',
          data: JSON.parse(payloadJson),
        });
      }
    }

    return createJsonResponse({
      status: 'not_found',
      message: 'Namba ya kumbukumbu (Ref ID) haikupatikana.',
    });
  } catch (err) {
    return createJsonResponse({
      status: 'error',
      message:
        err && err.message
          ? err.message
          : 'Hitilafu imetokea wakati wa kutafuta kumbukumbu ya mpango.',
    });
  }
}

/**
 * Receives JSON plan submissions via HTTP POST.
 * Uses ScriptLock to prevent concurrent submissions from overwriting rows.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();

  try {
    // Wait up to 30 seconds for other concurrent submissions to finish
    lock.waitLock(30000);

    if (!e || !e.postData || !e.postData.contents) {
      return createJsonResponse({
        status: 'error',
        message: 'Hakuna taarifa zilizotumwa (Empty request body).',
      });
    }

    var payload = JSON.parse(e.postData.contents);
    var department = payload.department || {};
    var summary = payload.summary || {};
    var activities = Array.isArray(payload.activities) ? payload.activities : [];

    var year = String(department.year || new Date().getFullYear());
    var refId = payload.refId ? String(payload.refId).trim() : generateFallbackRefId(year);
    payload.refId = refId;
    var deptName = String(department.name || 'Idara Isiyotajwa').trim();
    var responsibilities = String(department.responsibilities || '').trim();
    var preparedBy = String(department.preparedBy || '').trim();

    var timeZone = Session.getScriptTimeZone() || 'Africa/Dar_es_Salaam';
    var submittedDate =
      payload.submittedDateFormatted ||
      Utilities.formatDate(new Date(), timeZone, 'dd/MM/yyyy HH:mm');

    var grandTotal = Number(summary.grandTotalBudget);
    if (isNaN(grandTotal)) {
      grandTotal = activities.reduce(function (sum, act) {
        return sum + (Number(act.budgetTotal) || 0);
      }, 0);
    }

    var totalActivities =
      typeof summary.totalActivities === 'number'
        ? summary.totalActivities
        : activities.length;

    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // 1. Ensure all 4 tabs exist with formatted headers
    var summarySheet = getOrCreateSheet(
      ss,
      SHEET_CONFIG.SUMMARY.name,
      SHEET_CONFIG.SUMMARY.headers
    );
    var planSheet = getOrCreateSheet(
      ss,
      SHEET_CONFIG.STRATEGIC_PLAN.name,
      SHEET_CONFIG.STRATEGIC_PLAN.headers
    );
    var budgetSheet = getOrCreateSheet(
      ss,
      SHEET_CONFIG.BUDGET.name,
      SHEET_CONFIG.BUDGET.headers
    );
    var backupSheet = getOrCreateSheet(
      ss,
      SHEET_CONFIG.BACKUP_JSON.name,
      SHEET_CONFIG.BACKUP_JSON.headers
    );

    // 2. Append row to "Muhtasari wa Idara"
    var summaryRow = [
      submittedDate,
      refId,
      deptName,
      responsibilities,
      preparedBy,
      year,
      totalActivities,
      grandTotal,
    ];
    var summaryStartRow = summarySheet.getLastRow() + 1;
    summarySheet
      .getRange(summaryStartRow, 1, 1, summaryRow.length)
      .setValues([summaryRow]);
    summarySheet.getRange(summaryStartRow, 7, 1, 2).setNumberFormat('#,##0');

    // 3. Batch-append rows to "Mpango Mkakati"
    var planRows = [];
    var budgetRows = [];

    for (var i = 0; i < activities.length; i++) {
      var act = activities[i] || {};
      var actBudget = Number(act.budgetTotal) || 0;

      planRows.push([
        refId,
        submittedDate,
        deptName,
        String(act.goal || ''),
        String(act.type || ''),
        String(act.activity || ''),
        String(act.kpi || ''),
        String(act.target || ''),
        String(act.evidence || ''),
        String(act.timeline || ''),
        String(act.responsible || deptName),
        actBudget,
      ]);

      // Collect line items for "Mchanganuo wa Bajeti"
      if (
        !act.noBudgetRequired &&
        Array.isArray(act.budgetItems) &&
        act.budgetItems.length > 0
      ) {
        for (var j = 0; j < act.budgetItems.length; j++) {
          var item = act.budgetItems[j] || {};
          var qty = Number(item.quantity) || 0;
          var unitCost = Number(item.unitCost) || 0;
          var itemTotal =
            typeof item.total === 'number' && !isNaN(item.total)
              ? item.total
              : qty * unitCost;

          budgetRows.push([
            refId,
            deptName,
            String(act.activity || ''),
            String(act.goal || ''),
            String(item.item || ''),
            qty,
            unitCost,
            itemTotal,
          ]);
        }
      }
    }

    if (planRows.length > 0) {
      var planStartRow = planSheet.getLastRow() + 1;
      planSheet
        .getRange(planStartRow, 1, planRows.length, SHEET_CONFIG.STRATEGIC_PLAN.headers.length)
        .setValues(planRows);
      planSheet
        .getRange(planStartRow, 12, planRows.length, 1)
        .setNumberFormat('#,##0');
    }

    if (budgetRows.length > 0) {
      var budgetStartRow = budgetSheet.getLastRow() + 1;
      budgetSheet
        .getRange(budgetStartRow, 1, budgetRows.length, SHEET_CONFIG.BUDGET.headers.length)
        .setValues(budgetRows);
      budgetSheet
        .getRange(budgetStartRow, 6, budgetRows.length, 3)
        .setNumberFormat('#,##0');
    }

    // 4. Append full JSON backup row to "_Kumbukumbu_JSON"
    backupSheet.appendRow([
      refId,
      new Date().toISOString(),
      JSON.stringify(payload),
    ]);

    SpreadsheetApp.flush();

    return createJsonResponse({
      status: 'success',
      refId: refId,
    });
  } catch (err) {
    return createJsonResponse({
      status: 'error',
      message: err && err.message ? err.message : 'Hitilafu isiyotarajiwa imetokea.',
    });
  } finally {
    try {
      lock.releaseLock();
    } catch (e) {
      // Lock was not acquired or already released
    }
  }
}

/**
 * Returns an existing sheet or creates it with formatted ALPS headers.
 */
function getOrCreateSheet(ss, sheetName, headers) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }

  if (sheet.getLastRow() === 0) {
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setValues([headers]);
    headerRange
      .setBackground(HEADER_BG_COLOR)
      .setFontColor(HEADER_TEXT_COLOR)
      .setFontWeight('bold')
      .setWrap(true)
      .setVerticalAlignment('middle');
    sheet.setRowHeight(1, 32);
    sheet.setFrozenRows(1);
  }

  return sheet;
}

/**
 * Generates a fallback Ref ID (e.g. USH-2027-4829) if none was supplied.
 */
function generateFallbackRefId(year) {
  var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var code = '';
  for (var i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return 'USH-' + year + '-' + code;
}

/**
 * Wraps a JavaScript object into a JSON ContentService response.
 */
function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
    ContentService.MimeType.JSON
  );
}
