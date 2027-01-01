/**
 * ChoiceMatrix — scenario quiz + click-to-reveal comparison matrix.
 * Used by lesson 1.4 (tool selection) and reusable for any "pick the right X" lab.
 *
 * Props:
 *   labId    – persisted state key
 *   title    – heading
 *   scenarios: [{ id, requirement, options:[{id,label,why}], correct, bestPractice }]
 *   matrix:  { columns:[...], rows:[ { label, cells:[...] } ] }  optional reveal-on-click table
 */
import { useState } from 'react'
import { CheckCircle2, XCircle, Trophy, RotateCcw, Eye, EyeOff } from 'lucide-react'
import { useProgress } from '../lib/progress.js'

export default function ChoiceMatrix({ labId = 'cm', title, scenarios = [], matrix = null }) {
  const { progress, saveLab } = useProgress()
  const saved = progress.labStates?.[labId] || {}
  const [answers, setAnswers] = useState(saved.answers || {})
  const [revealed, setRevealed] = useState(saved.revealed || {})
  const [showMatrix, setShowMatrix] = useState(saved.showMatrix ?? false)

  function persist(next) {
    saveLab(labId, next)
  }

  function pick(scenarioId, optionId) {
    const next = { ...answers, [scenarioId]: optionId }
    setAnswers(next)
    persist({ ...saved, answers: next, revealed: { ...(saved.revealed || {}), [scenarioId]: true } })
  }

  function reset() {
    setAnswers({})
    setRevealed({})
    persist({ answers: {}, revealed: {}, showMatrix })
  }

  const scored = scenarios.filter(s => answers[s.id])
  const correctCount = scored.filter(s => answers[s.id] === s.correct).length
  const allDone = scored.length === scenarios.length

  return (
    <div className="space-y-6">
      {title && <h3 className="text-lg font-bold text-white">{title}</h3>}

      {/* ---------- Comparison matrix ---------- */}
      {matrix && (
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-edge bg-ink/60 px-4 py-2.5">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-400">{matrix.title || 'Comparison matrix'}</span>
            <button onClick={() => { const v = !showMatrix; setShowMatrix(v); persist({ ...saved, showMatrix: v }) }} className="btn-ghost !px-2 !py-1 !text-xs">
              {showMatrix ? <EyeOff size={13} /> : <Eye size={13} />} {showMatrix ? 'Hide answers' : 'Reveal answers'}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="data">
              <thead>
                <tr>
                  <th className="!w-44">{matrix.rowLabel || ''}</th>
                  {matrix.columns.map(c => <th key={c} className="text-brand">{c}</th>)}
                </tr>
              </thead>
              <tbody>
                {matrix.rows.map((r, i) => (
                  <tr key={i}>
                    <td className="font-semibold text-white">{r.label}</td>
                    {r.cells.map((cell, j) => {
                      const isBest = matrix.bestColumn != null && j === matrix.bestColumn
                      const hide = !showMatrix && matrix.hiddenWhen && matrix.hiddenWhen(cell)
                      return (
                        <td key={j} className={`!whitespace-normal align-top ${isBest && showMatrix ? 'bg-good/5' : ''}`}>
                          {hide ? <span className="text-slate-600">••• (reveal to compare)</span> : cell}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {matrix.caption && <p className="border-t border-edge px-4 py-2 text-[11px] text-slate-500">{matrix.caption}</p>}
        </div>
      )}

      {/* ---------- Scenario quiz ---------- */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-400">
            Pick the tool for each requirement. Feedback appears immediately.
            {allDone && <b className={correctCount === scenarios.length ? 'text-good' : 'text-accent'}> — {correctCount}/{scenarios.length} correct</b>}
          </p>
          <button onClick={reset} className="btn-ghost !px-2 !py-1 !text-xs"><RotateCcw size={13} /> Reset</button>
        </div>

        {scenarios.map((s, i) => {
          const picked = answers[s.id]
          const isRight = picked === s.correct
          const correctOpt = s.options.find(o => o.id === s.correct)
          return (
            <div key={s.id} className="card overflow-hidden">
              <div className="border-b border-edge bg-ink/40 px-4 py-3">
                <p className="text-[13px] font-semibold text-slate-100">
                  <span className="mr-2 mono text-brand">Q{i + 1}</span>{s.requirement}
                </p>
                {s.tags?.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {s.tags.map(t => <span key={t} className="chip border border-edge bg-ink text-[10px] text-slate-500">{t}</span>)}
                  </div>
                )}
              </div>
              <div className="grid gap-1.5 p-3 sm:grid-cols-2">
                {s.options.map(o => {
                  const isPicked = picked === o.id
                  const isCorrect = o.id === s.correct
                  return (
                    <button
                      key={o.id}
                      onClick={() => pick(s.id, o.id)}
                      className={`rounded-lg border px-3 py-2 text-left text-[13px] transition ${
                        !picked
                          ? 'border-edge bg-ink/50 text-slate-300 hover:border-brand/50 hover:bg-edge/40'
                          : isPicked && isCorrect
                            ? 'border-good bg-good/10 text-good'
                            : isPicked
                              ? 'border-bad bg-bad/10 text-bad'
                              : isCorrect
                                ? 'border-good/60 bg-good/5 text-good'
                                : 'border-edge bg-ink/30 text-slate-500'
                      }`}
                    >
                      <span className="flex items-start gap-2">
                        {picked && isPicked && (isCorrect ? <CheckCircle2 size={15} className="mt-0.5 shrink-0" /> : <XCircle size={15} className="mt-0.5 shrink-0" />)}
                        <span>{o.label}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
              {picked && (
                <div className={`border-t border-edge px-4 py-3 text-[13px] ${isRight ? 'bg-good/5' : 'bg-bad/5'}`}>
                  <p className={isRight ? 'text-good' : 'text-bad'}>
                    {isRight ? '✓ Correct. ' : `✗ Not quite — the best answer is "${correctOpt?.label}". `}
                    {isRight ? correctOpt.why : `Why: ${correctOpt.why}`}
                  </p>
                  {s.bestPractice && (
                    <p className="mt-2 text-[12px] text-slate-400"><b className="text-accent">Best practice:</b> {s.bestPractice}</p>
                  )}
                </div>
              )}
            </div>
          )
        })}

        {allDone && (
          <div className={`callout-${correctCount === scenarios.length ? 'tip' : 'note'} flex items-start gap-3`}>
            <Trophy size={18} className={correctCount === scenarios.length ? 'text-good' : 'text-brand'} />
            <div className="text-sm">
              {correctCount === scenarios.length
                ? <p><b>All correct.</b> You can now defend a tool choice in an interview — which is exactly what this matrix is for.</p>
                : <p><b>{correctCount}/{scenarios.length}.</b> Re-read the "why" lines above, then hit Reset and try again. The reasoning matters more than the score.</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}