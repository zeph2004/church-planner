import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';

const INITIAL_VISIBLE_COUNT = 2;

export default function ExampleCallout({
  goal,
  field,
  title,
  hint,
  highlightMeasurable = false,
}) {
  const [expanded, setExpanded] = useState(false);

  if (!goal || !Array.isArray(goal.examples) || goal.examples.length === 0) {
    return null;
  }

  // Deduplicate identical example values for cleaner display while preserving order
  const seen = new Set();
  const uniqueExamples = [];
  for (const ex of goal.examples) {
    const val = (ex[field] || '').trim();
    if (!val) continue;
    const key = val.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueExamples.push(ex);
    }
  }

  if (uniqueExamples.length === 0) return null;

  const hasMore = uniqueExamples.length > INITIAL_VISIBLE_COUNT;
  const visibleExamples = expanded
    ? uniqueExamples
    : uniqueExamples.slice(0, INITIAL_VISIBLE_COUNT);

  return (
    <div className="rounded-r-lg border border-alps-ming/20 border-l-4 border-l-alps-ming bg-alps-tint p-4 sm:p-5">
      <div className="flex items-start gap-2.5">
        <BookOpen
          className="mt-0.5 h-4 w-4 shrink-0 text-alps-ming"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold tracking-wide text-alps-denim uppercase">
            {title || `Mifano kutoka Mpango Mkakati — Lengo ${goal.code}`}
          </p>
          {hint && (
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              {hint}
            </p>
          )}

          <ul className="mt-3 space-y-2.5">
            {visibleExamples.map((ex, idx) => (
              <li
                key={`${goal.id}-${field}-${idx}`}
                className="rounded-md border border-alps-ming/15 bg-surface/80 px-3 py-2.5 text-sm text-ink-primary"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium leading-snug text-ink-primary">
                    {ex[field]}
                  </span>
                  {field === 'activity' && (
                    <span
                      className={`shrink-0 rounded px-2 py-0.5 text-[11px] font-semibold ${
                        ex.type === 'kimkakati'
                          ? 'bg-alps-ming/15 text-alps-denim'
                          : 'bg-surface-muted text-ink-secondary border border-alps-border'
                      }`}
                    >
                      {ex.type === 'kimkakati' ? 'Kimkakati' : 'Kiutendaji'}
                    </span>
                  )}
                </div>
                {field !== 'activity' && ex.activity && (
                  <p className="mt-1 text-xs text-ink-secondary">
                    Shughuli husika: {ex.activity}
                  </p>
                )}
              </li>
            ))}
          </ul>

          {highlightMeasurable && (
            <p className="mt-3 text-xs font-medium text-alps-denim">
              Dokezo: Hakikisha matokeo yako yana kipimo wazi — kama vile{' '}
              <span className="underline decoration-alps-ming underline-offset-2">
                idadi (namba/asilimia)
              </span>
              ,{' '}
              <span className="underline decoration-alps-ming underline-offset-2">
                tarehe au mwezi
              </span>
              , au{' '}
              <span className="underline decoration-alps-ming underline-offset-2">
                marudio kwa mwaka
              </span>
              .
            </p>
          )}

          {hasMore && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-alps-ming transition-colors hover:text-alps-denim"
            >
              {expanded ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Ficha mifano ya ziada
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Onyesha mifano zaidi ({uniqueExamples.length - INITIAL_VISIBLE_COUNT})
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
