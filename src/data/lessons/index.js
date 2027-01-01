/** Registry of fully written lessons. Add new lessons here as Step 3 proceeds. */
import m1l1 from './m1l1.jsx'
import m1l2 from './m1l2.jsx'
import m1l3 from './m1l3.jsx'
import m1l4 from './m1l4.jsx'
import m2l1 from './m2l1.jsx'
import m2l2 from './m2l2.jsx'
import m2l3 from './m2l3.jsx'
import m2l4 from './m2l4.jsx'
import m2l5 from './m2l5.jsx'
import m2l6 from './m2l6.jsx'
import m3l1 from './m3l1.jsx'
import m3l2 from './m3l2.jsx'
import m3l3 from './m3l3.jsx'
import m3l4 from './m3l4.jsx'
import m3l5 from './m3l5.jsx'
import m3l6 from './m3l6.jsx'
import m3l7 from './m3l7.jsx'
import m4l1 from './m4l1.jsx'
import m4l2 from './m4l2.jsx'
import m4l3 from './m4l3.jsx'
import m4l4 from './m4l4.jsx'
import m4l5 from './m4l5.jsx'
import m4l6 from './m4l6.jsx'
import m4l7 from './m4l7.jsx'
import m5l1 from './m5l1.jsx'
import m5l2 from './m5l2.jsx'
import m5l3 from './m5l3.jsx'
import m5l4 from './m5l4.jsx'
import m6l1 from './m6l1.jsx'
import m6l2 from './m6l2.jsx'
import m6l3 from './m6l3.jsx'
import m6l4 from './m6l4.jsx'
import m6l5 from './m6l5.jsx'
import m6l6 from './m6l6.jsx'

export const LESSON_MAP = {
  m1l1,
  m1l2,
  m1l3,
  m1l4,
  m2l1,
  m2l2,
  m2l3,
 m2l4,
 m2l5,
 m2l6,
 m3l1,
 m3l2,
 m3l3,
 m3l4,
 m3l5,
 m3l6,
 m3l7,
 m4l1,
 m4l2,
 m4l3,
 m4l4,
 m4l5,
 m4l6,
 m4l7,
 m5l1,
 m5l2,
 m5l3,
 m5l4,
 m6l1,
 m6l2,
 m6l3,
 m6l4,
 m6l5,
 m6l6
}

export function getLesson(id) {
  return LESSON_MAP[id] || null
}

import cs0 from '../flow/cs0.jsx'
import p2p1 from '../flow/p2p1.jsx'
import ptp1 from '../flow/ptp1.jsx'
import r2r1 from '../flow/r2r1.jsx'
import m2l2Flow from '../flow/m2l2.jsx'

// m2l2 keeps its original URL and localStorage keys — only its renderer and
// content change to the new flow format. cs0 is the new Level 0 entry point.
LESSON_MAP.m2l2 = m2l2Flow
LESSON_MAP.cs0 = cs0
LESSON_MAP.p2p1 = p2p1
LESSON_MAP.ptp1 = ptp1
LESSON_MAP.r2r1 = r2r1

export const WRITTEN_LESSON_IDS = Object.keys(LESSON_MAP)