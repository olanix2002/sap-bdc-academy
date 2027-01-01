/**
 * Touch + keyboard puzzle engine for flow lessons.
 *
 * Modes:
 *  - 'sequence': tap items in the business order; wrong tap shows the hint
 *    for that step without removing progress. Keyboard: Tab + Enter/Space,
 *    or number keys 1–9.
 *  - 'choice': tap one option per decision; wrong option shows that option's
 *    hint; correct option reveals the SAP name / explanation.
 *
 * All interactive elements are native <button>s with visible focus rings,
 * minimum 40px touch targets, and no drag-and-drop requirement.
 */
import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, AlertTriangle, RotateCcw, Lightbulb, ArrowRight } from 'lucide-react'
import { RichText, PlainText } from './Glossary.jsx'

export default function FlowPuzzle({ puzzle, labId }) {
  const mode = puzzle.mode || 'sequence'
  return mode === 'choice'
    ? <ChoicePuzzle puzzle={puzzle} labId={labId} />
    : <SequencePuzzle puzzle={puzzle} labId={labId} />
}

/** Deterministic seeded shuffle so tiles never sit in solution order, and number keys stay stable. */
function shuffleSteps(steps, seed) {
  const arr = [...steps]
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619) }
  let s = h >>> 0
  const rand = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  for (let attempt = 0; attempt < 50; attempt++) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    if (arr.every((x, i) => x.id !== steps[i].id)) return arr
  }
  return steps.length > 1 ? [...steps.slice(1), steps[0]] : arr
}

function SequencePuzzle({ puzzle, labId }) {
  const steps = puzzle.steps || []           // solution order
  const display = useMemo(() => shuffleSteps(steps, `${puzzle.title}|${steps.map(s => s.id).join(',')}`), [puzzle.title, steps])
  const [picked, setPicked] = useState([])
  const [wrong, setWrong] = useState(null)
  const [hintFor, setHintFor] = useState(null)
  const done = picked.length === steps.length

  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const n = Number(e.key)
      if (n >= 1 && n <= display.length) tap(display[n - 1].id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }) // eslint-disable-line

  function tap(id) {
    if (done) return
    const item = steps.find(s => s.id === id)
    if (!item) return
    if (picked.includes(id)) return
    if (steps[picked.length].id !== id) {
      setWrong(id)
      setHintFor(steps[picked.length].hint || item.hint || 'Try the next business action a customer would see.')
      return
    }
    setPicked([...picked, id])
    setWrong(null)
    setHintFor(null)
  }

  function reset() { setPicked([]); setWrong(null); setHintFor(null) }

  return (
    <div className="card overflow-hidden" data-flow-puzzle="sequence">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-edge bg-ink/60 px-4 py-3">
        <div>
          <h3 className="text-sm font-bold text-white"><PlainText text={puzzle.title || 'Assemble the flow'} /></h3>
          <p className="text-xs text-slate-400"><PlainText text={puzzle.instruction || 'Tap the business actions in order. Keys 1–9 also work.'} /></p>
        </div>
        <span className="mono text-xs text-slate-500">{picked.length}/{steps.length}</span>
      </div>

      <div className="space-y-4 p-4">
        {/* Assembled answer row */}
        <div className="flex min-h-[56px] flex-wrap items-center gap-2 rounded-lg border border-dashed border-edge bg-ink/40 p-2" aria-live="polite">
          {picked.length === 0 && <span className="px-1 text-xs text-slate-500">Your sequence appears here…</span>}
          {picked.map((id, i) => {
            const s = steps.find(x => x.id === id)
            return (
              <span key={id} className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-good/40 bg-good/10 px-2.5 py-2 text-xs font-semibold text-good">
                  <span className="mono text-[10px] opacity-70">{i + 1}</span>
                  {s.sapName ? <><span><PlainText text={s.label} /></span><ArrowRight size={12} /><span className="text-white"><PlainText text={s.sapName} /></span></> : <PlainText text={s.label} />}
                </span>
                {i < picked.length - 1 && <ArrowRight size={13} className="text-slate-600" />}
              </span>
            )
          })}
        </div>

        {/* Available tiles */}
        <div className="grid gap-2 sm:grid-cols-2">
          {display.map((s, i) => {
            const used = picked.includes(s.id)
            const isWrong = wrong === s.id
            return (
              <button
                key={s.id}
                type="button"
                disabled={used}
                aria-pressed={used}
                onClick={() => tap(s.id)}
                className={`flex min-h-[48px] items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left transition focus:outline-none focus:ring-2 focus:ring-brand/60 ${
                  used ? 'border-good/30 bg-good/5 text-slate-500' :
                  isWrong ? 'border-bad bg-bad/10 text-white' :
                  'border-edge bg-panel text-slate-200 hover:border-brand/60 hover:bg-brand/10'
                }`}
              >
                <span className="mono mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-ink text-[11px] text-slate-400">{i + 1}</span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold"><PlainText text={s.label} /></span>
                  {s.business && <span className="mt-0.5 block text-xs text-slate-400"><PlainText text={s.business} /></span>}
                </span>
                {used && <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-good" />}
              </button>
            )
          })}
        </div>

        {hintFor && (
          <div className="callout-gotcha !py-2.5 text-xs" role="alert">
            <AlertTriangle size={14} className="mr-1.5 inline text-bad" />
            <b>Not quite:</b> <RichText text={hintFor} />
          </div>
        )}

        {done && (
          <div className="callout-tip !py-3 text-sm" role="status">
            <CheckCircle2 size={16} className="mr-1.5 inline text-good" />
            <b>Flow assembled.</b> <RichText text={puzzle.success || 'Every business action now has its SAP name.'} />
          </div>
        )}

        {(picked.length > 0 || hintFor) && (
          <button type="button" onClick={reset} className="btn-ghost !py-1.5 !text-xs">
            <RotateCcw size={13} /> Reset puzzle
          </button>
        )}
      </div>
    </div>
  )
}

function ChoicePuzzle({ puzzle, labId }) {
  const [answers, setAnswers] = useState({})
  const [wrong, setWrong] = useState({})

  function choose(decisionId, optionId) {
    const d = (puzzle.decisions || []).find(x => x.id === decisionId)
    if (!d) return
    const opt = (d.options || []).find(o => o.id === optionId)
    if (!opt) return
    if (opt.correct) {
      setAnswers(a => ({ ...a, [decisionId]: optionId }))
      setWrong(w => ({ ...w, [decisionId]: null }))
    } else {
      setWrong(w => ({ ...w, [decisionId]: opt.hint || d.hint || 'Think about which option keeps the business action at the right layer.' }))
    }
  }

  const allDone = (puzzle.decisions || []).every(d => answers[d.id])

  return (
    <div className="card overflow-hidden" data-flow-puzzle="choice">
      <div className="border-b border-edge bg-ink/60 px-4 py-3">
        <h3 className="text-sm font-bold text-white"><PlainText text={puzzle.title || 'Choose the right object'} /></h3>
        <p className="text-xs text-slate-400"><PlainText text={puzzle.instruction || 'Tap one answer per question. Wrong answers explain why.'} /></p>
      </div>
      <div className="space-y-5 p-4">
        {(puzzle.decisions || []).map((d, di) => {
          const picked = answers[d.id]
          return (
            <fieldset key={d.id} className="space-y-2">
              <legend className="text-sm font-semibold text-white">
                <span className="mono mr-1.5 text-xs text-brand">{di + 1}.</span><PlainText text={d.question} />
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {(d.options || []).map(o => (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={picked === o.id}
                    onClick={() => choose(d.id, o.id)}
                    className={`flex min-h-[48px] items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition focus:outline-none focus:ring-2 focus:ring-brand/60 ${
                      picked === o.id ? 'border-good bg-good/10 text-white' : 'border-edge bg-panel text-slate-200 hover:border-brand/60 hover:bg-brand/10'
                    }`}
                  >
                    {picked === o.id ? <CheckCircle2 size={15} className="shrink-0 text-good" /> : <span className="h-2 w-2 shrink-0 rounded-full bg-slate-600" />}
                    <span className="flex-1"><PlainText text={o.label} /></span>
                  </button>
                ))}
              </div>
              {wrong[d.id] && (
                <div className="callout-gotcha !py-2 text-xs" role="alert">
                  <AlertTriangle size={13} className="mr-1.5 inline text-bad" /><RichText text={wrong[d.id]} />
                </div>
              )}
              {picked && (
                <div className="callout-tip !py-2 text-xs" role="status">
                  <Lightbulb size={13} className="mr-1.5 inline text-good" />
                  <RichText text={d.reveal || (d.options.find(o => o.id === picked) || {}).why} />
                </div>
              )}
            </fieldset>
          )
        })}
        {allDone && (
          <div className="callout-tip !py-3 text-sm" role="status">
            <CheckCircle2 size={16} className="mr-1.5 inline text-good" /><b>Puzzle complete.</b> <RichText text={puzzle.success} />
          </div>
        )}
      </div>
    </div>
  )
}
