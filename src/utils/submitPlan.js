import {
  CHURCH_DEPARTMENTS,
  CHURCH_GOALS,
} from '../data/strategicPlanData.js';

const OTHER_DEPT_OPTION = 'Idara Nyingine (Taja)';
const REF_ID_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const REQUEST_TIMEOUT_MS = 25000;

function getGoalLabel(goalId) {
  const goal = CHURCH_GOALS.find((g) => g.id === goalId);
  return goal ? `${goal.code}: ${goal.title}` : goalId || '';
}

function resolveGoalIdFromLabel(rawGoal) {
  const text = String(rawGoal || '').trim();
  if (!text) return '';

  const exact = CHURCH_GOALS.find(
    (g) => g.id === text || g.code === text || `${g.code}: ${g.title}` === text
  );
  if (exact) return exact.id;

  const prefixMatch = CHURCH_GOALS.find(
    (g) => text.startsWith(`${g.code}:`) || text.startsWith(`${g.code} `)
  );
  if (prefixMatch) return prefixMatch.id;

  return text;
}

function makeUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rec-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function generateRefId(year = '2027') {
  const safeYear = String(year || new Date().getFullYear()).trim();
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += REF_ID_CHARS.charAt(
      Math.floor(Math.random() * REF_ID_CHARS.length)
    );
  }
  return `USH-${safeYear}-${suffix}`;
}

export function formatSubmissionTimestamp(isoString) {
  const date = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(date.getTime())) return '';

  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy}, ${hh}:${min}`;
}

export function buildSubmissionPayload(plan, resolvedDepartmentName, refId) {
  const info = plan?.departmentInfo || {};
  const activities = Array.isArray(plan?.activities) ? plan.activities : [];
  const year = String(info.year || '2027');
  const deptName = resolvedDepartmentName || info.name || 'Idara';
  const nowIso = new Date().toISOString();
  const formattedDate = formatSubmissionTimestamp(nowIso);

  const grandTotalBudget = activities.reduce(
    (sum, act) => sum + (Number(act.activityBudgetTotal) || 0),
    0
  );

  const mappedActivities = activities.map((act) => ({
    goal: getGoalLabel(act.goalId),
    type: act.type === 'kimkakati' ? 'Kimkakati' : 'Kiutendaji',
    activity: act.activity || '',
    kpi: act.kpi || '',
    target: act.target || '',
    evidence: act.evidence || '',
    timeline: act.timeline || '',
    responsible: act.responsible || deptName,
    budgetTotal: Number(act.activityBudgetTotal) || 0,
    noBudgetRequired: Boolean(act.noBudgetRequired),
    budgetItems:
      act.noBudgetRequired || !Array.isArray(act.budgetItems)
        ? []
        : act.budgetItems.map((row) => {
            const quantity = Number(row.quantity) || 0;
            const unitCost = Number(row.unitCost) || 0;
            const total =
              typeof row.total === 'number' && !Number.isNaN(row.total)
                ? row.total
                : quantity * unitCost;
            return {
              item: row.item || '',
              quantity,
              unitCost,
              total,
            };
          }),
  }));

  return {
    refId: refId || generateRefId(year),
    submittedAt: nowIso,
    submittedDateFormatted: formattedDate,
    department: {
      name: deptName,
      responsibilities: info.responsibilities || '',
      preparedBy: info.preparedBy || '',
      year,
    },
    summary: {
      totalActivities: mappedActivities.length,
      grandTotalBudget,
    },
    activities: mappedActivities,
  };
}

/**
 * Submits the strategic plan to the church Google Apps Script endpoint.
 * Uses text/plain;charset=utf-8 to avoid CORS preflight failures on Apps Script.
 */
export async function submitPlanToChurch(plan, resolvedDepartmentName) {
  const endpointUrl = (import.meta.env.VITE_SUBMIT_URL || '').trim();

  if (!endpointUrl || endpointUrl.includes('YOUR_DEPLOYMENT_ID')) {
    const error = new Error(
      'Kiungo cha uwasilishaji mtandaoni hakijawekwa bado kwenye mfumo. Tafadhali pakua faili la Excel (.xlsx) au PDF kisha ulitume kwa uongozi wa Kanisa kupitia WhatsApp.'
    );
    error.code = 'MISSING_URL';
    throw error;
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const error = new Error(
      'Huna muunganisho wa intaneti kwa sasa. Tafadhali kagua mtandao wako kisha ujaribu tena, au pakua faili la Excel (.xlsx) / PDF na ulitume kupitia WhatsApp.'
    );
    error.code = 'OFFLINE';
    throw error;
  }

  const year = plan?.departmentInfo?.year || '2027';
  const refId = generateRefId(year);
  const payload = buildSubmissionPayload(plan, resolvedDepartmentName, refId);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(
        'Seva ya Kanisa imeshindwa kupokea taarifa kwa sasa. Tafadhali kagua mtandao wako na ujaribu tena, au pakua faili la Excel (.xlsx) / PDF na ulitume kupitia WhatsApp.'
      );
    }

    let data = null;
    try {
      data = await response.json();
    } catch {
      throw new Error(
        'Majibu ya seva hayakueleweka. Tafadhali jaribu tena, au pakua faili la Excel (.xlsx) / PDF na ulitume kupitia WhatsApp.'
      );
    }

    if (!data || data.status !== 'success') {
      throw new Error(
        data?.message ||
          'Imeshindikana kuhifadhi mpango wako. Tafadhali jaribu tena, au pakua faili la Excel (.xlsx) / PDF na ulitume kupitia WhatsApp.'
      );
    }

    return {
      refId: data.refId || payload.refId,
      submittedAt: payload.submittedAt,
      submittedDateFormatted: payload.submittedDateFormatted,
    };
  } catch (err) {
    if (err?.name === 'AbortError') {
      const timeoutError = new Error(
        'Muda wa kutuma umemalizika kwa sababu ya mtandao kuwa polepole. Tafadhali kagua muunganisho wako wa intaneti na ujaribu tena, au pakua faili la Excel (.xlsx) / PDF na ulitume kupitia WhatsApp.'
      );
      timeoutError.code = 'TIMEOUT';
      throw timeoutError;
    }

    if (err instanceof TypeError) {
      const networkError = new Error(
        'Imeshindikana kuwasiliana na seva ya Kanisa. Tafadhali kagua muunganisho wako wa intaneti na ujaribu tena, au pakua faili la Excel (.xlsx) / PDF na ulitume kupitia WhatsApp.'
      );
      networkError.code = 'NETWORK';
      throw networkError;
    }

    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Converts a stored submission JSON payload back into the app's internal plan shape
 * so it can be rendered in PrintReport, exported to Excel, or loaded into localStorage.
 */
export function hydrateRecoveredPlan(payload) {
  const dept = payload?.department || {};
  const rawDeptName = String(dept.name || '').trim();
  const isStandardDept =
    rawDeptName &&
    rawDeptName !== OTHER_DEPT_OPTION &&
    CHURCH_DEPARTMENTS.includes(rawDeptName);

  const departmentInfo = {
    name: isStandardDept
      ? rawDeptName
      : rawDeptName
        ? OTHER_DEPT_OPTION
        : '',
    customName: isStandardDept ? '' : rawDeptName,
    responsibilities: String(dept.responsibilities || '').trim(),
    preparedBy: String(dept.preparedBy || '').trim(),
    year: String(dept.year || '2027').trim(),
  };

  const rawActivities = Array.isArray(payload?.activities)
    ? payload.activities
    : [];

  const activities = rawActivities.map((act) => {
    const noBudgetRequired = Boolean(act?.noBudgetRequired);
    const budgetItems =
      noBudgetRequired || !Array.isArray(act?.budgetItems)
        ? []
        : act.budgetItems.map((row) => {
            const quantity = Number(row?.quantity) || 0;
            const unitCost = Number(row?.unitCost) || 0;
            const total =
              typeof row?.total === 'number' && !Number.isNaN(row.total)
                ? row.total
                : quantity * unitCost;
            return {
              id: row?.id || makeUuid(),
              item: String(row?.item || '').trim(),
              quantity,
              unitCost,
              total,
            };
          });

    const computedBudget = budgetItems.reduce(
      (sum, row) => sum + (Number(row.total) || 0),
      0
    );
    const fallbackBudget = Number(act?.budgetTotal ?? act?.activityBudgetTotal) || 0;
    const activityBudgetTotal = noBudgetRequired
      ? 0
      : budgetItems.length > 0
        ? computedBudget
        : fallbackBudget;

    const rawType = String(act?.type || '').toLowerCase();
    const type = rawType === 'kiutendaji' ? 'kiutendaji' : 'kimkakati';

    return {
      id: act?.id || makeUuid(),
      goalId: resolveGoalIdFromLabel(act?.goalId || act?.goal),
      type,
      activity: String(act?.activity || '').trim(),
      kpi: String(act?.kpi || '').trim(),
      target: String(act?.target || '').trim(),
      evidence: String(act?.evidence || '').trim(),
      responsible: String(act?.responsible || rawDeptName || '').trim(),
      timeline: String(act?.timeline || '').trim(),
      noBudgetRequired,
      budgetItems,
      activityBudgetTotal,
    };
  });

  const grandTotal = activities.reduce(
    (sum, act) => sum + (Number(act.activityBudgetTotal) || 0),
    0
  );

  return {
    refId: String(payload?.refId || '').trim(),
    submittedAt: payload?.submittedAt || '',
    submittedDateFormatted: payload?.submittedDateFormatted || '',
    resolvedDepartmentName: rawDeptName || 'Idara',
    totalActivities: activities.length,
    grandTotal,
    plan: {
      departmentInfo,
      activities,
    },
  };
}

/**
 * Retrieves a previously submitted strategic plan from Google Apps Script by Ref ID.
 */
export async function fetchPlanByRefId(rawRefId) {
  const refId = String(rawRefId || '').trim();
  if (!refId) {
    const err = new Error('Tafadhali weka Namba ya Kumbukumbu (Ref ID).');
    err.code = 'EMPTY_REF_ID';
    throw err;
  }

  const endpointUrl = (import.meta.env.VITE_SUBMIT_URL || '').trim();
  if (!endpointUrl || endpointUrl.includes('YOUR_DEPLOYMENT_ID')) {
    const error = new Error(
      'Kiungo cha mfumo wa mtandaoni hakijawekwa bado. Tafadhali wasiliana na msimamizi wa mfumo wa Kanisa.'
    );
    error.code = 'MISSING_URL';
    throw error;
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const error = new Error(
      'Huna muunganisho wa intaneti kwa sasa. Tafadhali kagua mtandao wako kisha ujaribu tena.'
    );
    error.code = 'OFFLINE';
    throw error;
  }

  const separator = endpointUrl.includes('?') ? '&' : '?';
  const lookupUrl = `${endpointUrl}${separator}refId=${encodeURIComponent(refId)}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(lookupUrl, {
      method: 'GET',
      signal: controller.signal,
    });

    if (!response.ok) {
      const error = new Error(
        'Seva ya Kanisa haikujibu kwa sasa. Tafadhali kagua mtandao wako na ujaribu tena.'
      );
      error.code = 'SERVER_ERROR';
      throw error;
    }

    let result = null;
    try {
      result = await response.json();
    } catch {
      const error = new Error(
        'Majibu ya seva hayakueleweka. Tafadhali jaribu tena baadaye.'
      );
      error.code = 'INVALID_RESPONSE';
      throw error;
    }

    if (result?.status === 'not_found') {
      const error = new Error(
        result.message || 'Namba ya kumbukumbu (Ref ID) haikupatikana.'
      );
      error.code = 'NOT_FOUND';
      throw error;
    }

    if (!result || result.status !== 'success' || !result.data) {
      const error = new Error(
        result?.message ||
          'Imeshindikana kupata taarifa za mpango huu. Tafadhali jaribu tena.'
      );
      error.code = 'ERROR';
      throw error;
    }

    return hydrateRecoveredPlan(result.data);
  } catch (err) {
    if (err?.name === 'AbortError') {
      const timeoutError = new Error(
        'Muda wa kutafuta umemalizika kwa sababu ya mtandao kuwa polepole. Tafadhali jaribu tena.'
      );
      timeoutError.code = 'TIMEOUT';
      throw timeoutError;
    }

    if (err instanceof TypeError) {
      const networkError = new Error(
        'Imeshindikana kuwasiliana na seva ya Kanisa. Tafadhali kagua muunganisho wako wa intaneti na ujaribu tena.'
      );
      networkError.code = 'NETWORK';
      throw networkError;
    }

    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}
