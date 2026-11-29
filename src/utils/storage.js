export const STORAGE_KEY = 'ushindi_strategic_plan_v1';
export const LAST_SUBMITTED_AT_KEY = 'lastSubmittedAt';
export const LAST_REF_ID_KEY = 'lastRefId';

export function createInitialPlanState() {
  return {
    departmentInfo: {
      name: '',
      customName: '',
      responsibilities: '',
      preparedBy: '',
      year: '2027',
    },
    activities: [],
  };
}

export function createEmptyBudgetItem(overrides = {}) {
  return {
    id: overrides.id || crypto.randomUUID(),
    item: '',
    quantity: 1,
    unitCost: 0,
    total: 0,
    ...overrides,
  };
}

export function createEmptyActivity(overrides = {}) {
  return {
    id: overrides.id || crypto.randomUUID(),
    goalId: '',
    type: 'kimkakati',
    activity: '',
    kpi: '',
    target: '',
    evidence: '',
    responsible: '',
    timeline: '',
    noBudgetRequired: false,
    budgetItems: [],
    activityBudgetTotal: 0,
    ...overrides,
  };
}

function normalizeBudgetItem(raw) {
  const quantity = Number(raw?.quantity) || 0;
  const unitCost = Number(raw?.unitCost) || 0;
  const total =
    typeof raw?.total === 'number' && !Number.isNaN(raw.total)
      ? raw.total
      : quantity * unitCost;

  return {
    id: raw?.id || crypto.randomUUID(),
    item: typeof raw?.item === 'string' ? raw.item : '',
    quantity,
    unitCost,
    total,
  };
}

function normalizeActivity(raw) {
  const budgetItems = Array.isArray(raw?.budgetItems)
    ? raw.budgetItems.map(normalizeBudgetItem)
    : [];
  const noBudgetRequired = Boolean(raw?.noBudgetRequired);
  const activityBudgetTotal = noBudgetRequired
    ? 0
    : budgetItems.reduce((sum, row) => sum + (Number(row.total) || 0), 0);

  return {
    id: raw?.id || crypto.randomUUID(),
    goalId: typeof raw?.goalId === 'string' ? raw.goalId : '',
    type: raw?.type === 'kiutendaji' ? 'kiutendaji' : 'kimkakati',
    activity: typeof raw?.activity === 'string' ? raw.activity : '',
    kpi: typeof raw?.kpi === 'string' ? raw.kpi : '',
    target: typeof raw?.target === 'string' ? raw.target : '',
    evidence: typeof raw?.evidence === 'string' ? raw.evidence : '',
    responsible: typeof raw?.responsible === 'string' ? raw.responsible : '',
    timeline: typeof raw?.timeline === 'string' ? raw.timeline : '',
    noBudgetRequired,
    budgetItems,
    activityBudgetTotal,
  };
}

export function savePlanDraft(plan) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
    return true;
  } catch {
    return false;
  }
}

export function loadPlanDraft() {
  const fallback = createInitialPlanState();
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;

    return {
      departmentInfo: {
        ...fallback.departmentInfo,
        ...(parsed.departmentInfo && typeof parsed.departmentInfo === 'object'
          ? parsed.departmentInfo
          : {}),
      },
      activities: Array.isArray(parsed.activities)
        ? parsed.activities.map(normalizeActivity)
        : [],
    };
  } catch {
    return fallback;
  }
}

export function clearPlanDraft() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(LAST_SUBMITTED_AT_KEY);
    window.localStorage.removeItem(LAST_REF_ID_KEY);
    return true;
  } catch {
    return false;
  }
}

export function saveSubmissionReceipt({ lastRefId, lastSubmittedAt }) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    if (lastRefId) {
      window.localStorage.setItem(LAST_REF_ID_KEY, String(lastRefId));
    }
    if (lastSubmittedAt) {
      window.localStorage.setItem(LAST_SUBMITTED_AT_KEY, String(lastSubmittedAt));
    }
    return true;
  } catch {
    return false;
  }
}

export function loadSubmissionReceipt() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { lastRefId: '', lastSubmittedAt: '' };
    }
    return {
      lastRefId: window.localStorage.getItem(LAST_REF_ID_KEY) || '',
      lastSubmittedAt: window.localStorage.getItem(LAST_SUBMITTED_AT_KEY) || '',
    };
  } catch {
    return { lastRefId: '', lastSubmittedAt: '' };
  }
}

export function hasSavedDraft() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}
