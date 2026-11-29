import { CHURCH_GOALS } from '../data/strategicPlanData.js';

const REF_ID_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const REQUEST_TIMEOUT_MS = 25000;

function getGoalLabel(goalId) {
  const goal = CHURCH_GOALS.find((g) => g.id === goalId);
  return goal ? `${goal.code}: ${goal.title}` : goalId || '';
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
