import { useEffect, useState } from 'react';
import AppShell from './components/layout/AppShell.jsx';
import DepartmentSetup from './components/wizard/DepartmentSetup.jsx';
import ActivityWizard from './components/wizard/ActivityWizard.jsx';
import PlanDashboard from './components/wizard/PlanDashboard.jsx';
import PrintReport from './components/summary/PrintReport.jsx';
import {
  clearPlanDraft,
  createEmptyActivity,
  createInitialPlanState,
  loadPlanDraft,
  savePlanDraft,
} from './utils/storage.js';

const OTHER_DEPT_OPTION = 'Idara Nyingine (Taja)';

function getResolvedDepartmentName(info) {
  if (!info?.name) return '';
  if (info.name === OTHER_DEPT_OPTION) {
    return info.customName?.trim() || '';
  }
  return info.name;
}

export default function App() {
  const [initialState] = useState(() => loadPlanDraft());
  const [plan, setPlan] = useState(initialState);
  const [view, setView] = useState(() => {
    const hasDept = Boolean(getResolvedDepartmentName(initialState.departmentInfo));
    if (!hasDept) return 'department';
    return initialState.activities.length > 0 ? 'dashboard' : 'wizard';
  });
  const [editingActivity, setEditingActivity] = useState(null);
  const [wizardKey, setWizardKey] = useState(0);

  const resolvedDepartmentName = getResolvedDepartmentName(plan.departmentInfo);

  // Auto-save every change to localStorage
  useEffect(() => {
    savePlanDraft(plan);
  }, [plan]);

  function handleSaveDepartment(departmentInfo) {
    const hadDepartmentBefore = Boolean(resolvedDepartmentName);
    setPlan((prev) => ({
      ...prev,
      departmentInfo,
    }));

    if (hadDepartmentBefore && plan.activities.length > 0) {
      setView('dashboard');
    } else {
      setEditingActivity(null);
      setWizardKey((k) => k + 1);
      setView('wizard');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSaveActivity(savedActivity) {
    setPlan((prev) => {
      const exists = prev.activities.some((a) => a.id === savedActivity.id);
      const nextActivities = exists
        ? prev.activities.map((a) =>
            a.id === savedActivity.id ? savedActivity : a
          )
        : [...prev.activities, savedActivity];

      return {
        ...prev,
        activities: nextActivities,
      };
    });
    setEditingActivity(null);
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleAddAnotherActivity() {
    setEditingActivity(null);
    setWizardKey((k) => k + 1);
    setView('wizard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleEditActivity(activity) {
    setEditingActivity(activity);
    setWizardKey((k) => k + 1);
    setView('wizard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleDeleteActivity(activityId) {
    setPlan((prev) => ({
      ...prev,
      activities: prev.activities.filter((a) => a.id !== activityId),
    }));
  }

  function handleResetAll() {
    clearPlanDraft();
    setPlan(createInitialPlanState());
    setEditingActivity(null);
    setView('department');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleDownloadPdf() {
    window.print();
  }

  async function handleDownloadExcel() {
    const { exportPlanToExcel } = await import('./utils/exportExcel.js');
    return exportPlanToExcel(plan, resolvedDepartmentName);
  }

  return (
    <>
      <AppShell
        year={plan.departmentInfo.year || '2027'}
        savedNotice={Boolean(resolvedDepartmentName)}
      >
        {view === 'department' && (
          <DepartmentSetup
            initialInfo={plan.departmentInfo}
            isEditing={Boolean(resolvedDepartmentName)}
            onSave={handleSaveDepartment}
            onCancel={
              resolvedDepartmentName
                ? () => setView(plan.activities.length > 0 ? 'dashboard' : 'wizard')
                : undefined
            }
          />
        )}

        {view === 'wizard' && (
          <ActivityWizard
            key={wizardKey}
            initialActivity={
              editingActivity ||
              createEmptyActivity({ responsible: resolvedDepartmentName })
            }
            departmentName={resolvedDepartmentName}
            isEditing={Boolean(editingActivity)}
            canReturnToDashboard={plan.activities.length > 0}
            onSaveActivity={handleSaveActivity}
            onCancel={() => {
              setEditingActivity(null);
              setView(plan.activities.length > 0 ? 'dashboard' : 'department');
            }}
          />
        )}

        {view === 'dashboard' && (
          <PlanDashboard
            plan={plan}
            resolvedDepartmentName={resolvedDepartmentName}
            onEditDepartment={() => {
              setView('department');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onAddActivity={handleAddAnotherActivity}
            onEditActivity={handleEditActivity}
            onDeleteActivity={handleDeleteActivity}
            onResetAll={handleResetAll}
            onDownloadPdf={handleDownloadPdf}
            onDownloadExcel={handleDownloadExcel}
          />
        )}
      </AppShell>

      <PrintReport
        plan={plan}
        resolvedDepartmentName={resolvedDepartmentName}
      />
    </>
  );
}
