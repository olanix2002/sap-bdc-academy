/**
 * localStorage-backed progress store.
 *
 * Shape persisted under key `sap-bdc-academy:v1`:
 * {
 *   completedLessons: { [lessonId]: ISO timestamp },
 *   quizScores:       { [lessonId]: { correct, total, bestAt } },
 *   bookmarks:        [ interviewQuestionId, ... ],
 *   labStates:        { [labId]: any },
 *   lastLesson:       lessonId | null
 * }
 */
import { useCallback, useEffect, useState } from 'react'

const KEY = 'sap-bdc-academy:v1'
const EMPTY = { completedLessons: {}, quizScores: {}, bookmarks: [], labStates: {}, lastLesson: null }

export function readProgress() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...EMPTY }
    const parsed = JSON.parse(raw)
    return { ...EMPTY, ...parsed }
  } catch {
    return { ...EMPTY }
  }
}

export function writeProgress(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch (e) {
    console.warn('Progress could not be persisted', e)
  }
}

/** Tiny observable store so every panel shares one state copy. */
let state = readProgress()
const listeners = new Set()

function emit() {
  writeProgress(state)
  listeners.forEach((fn) => fn(state))
}

export function useProgress() {
  const [, force] = useState(0)
  useEffect(() => {
    const fn = () => force((n) => n + 1)
    listeners.add(fn)
    return () => listeners.delete(fn)
  }, [])

  const api = {
    progress: state,
    isComplete: (id) => Boolean(state.completedLessons[id]),
    complete: (id) => {
      if (state.completedLessons[id]) return
      state = { ...state, completedLessons: { ...state.completedLessons, [id]: new Date().toISOString() } }
      emit()
    },
    uncomplete: (id) => {
      const next = { ...state.completedLessons }
      delete next[id]
      state = { ...state, completedLessons: next }
      emit()
    },
    saveQuiz: (lessonId, correct, total) => {
      const prev = state.quizScores[lessonId]
      if (!prev || correct > prev.correct) {
        state = {
          ...state,
          quizScores: { ...state.quizScores, [lessonId]: { correct, total, bestAt: new Date().toISOString() } }
        }
        emit()
      }
    },
    isBookmarked: (qid) => state.bookmarks.includes(qid),
    toggleBookmark: (qid) => {
      const has = state.bookmarks.includes(qid)
      state = { ...state, bookmarks: has ? state.bookmarks.filter((x) => x !== qid) : [...state.bookmarks, qid] }
      emit()
    },
    saveLab: (labId, payload) => {
      // Only write when the value actually changed — SqlSandbox persists on every
      // keystroke, and a needless emit would re-render the whole lesson tree.
      if (JSON.stringify(state.labStates[labId]) === JSON.stringify(payload)) return
      state = { ...state, labStates: { ...state.labStates, [labId]: payload } }
      emit()
    },
    setLastLesson: (id) => {
      state = { ...state, lastLesson: id }
      emit()
    },
    resetAll: () => {
      state = { ...EMPTY }
      emit()
    }
  }
  return api
}

/** Helper: completion percentage for a set of lesson ids. */
export function pct(ids, completed) {
  if (!ids.length) return 0
  const done = ids.filter((id) => completed[id]).length
  return Math.round((done / ids.length) * 100)
}

/** Helper hook for a stable callback. */
export function useStable(fn) {
  return useCallback(fn, [fn])
}