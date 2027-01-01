import { useCallback, useEffect, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import TopBar from './components/TopBar.jsx'
import QuickReference from './components/QuickReference.jsx'
import Home from './components/Home.jsx'
import LessonLayout from './components/LessonLayout.jsx'
import FlowLesson from './components/FlowLesson.jsx'
import QueuedLesson from './components/QueuedLesson.jsx'
import Bookmarks from './components/Bookmarks.jsx'
import { GlobalSandbox } from './components/SqlSandbox.jsx'
import { getLesson, LESSON_MAP } from './data/lessons/index.js'
import { ALL_LESSONS } from './data/curriculum.js'
import { useProgress } from './lib/progress.js'

export default function App() {
  const [route, setRoute] = useState(() => window.location.hash.replace(/^#\/?/, '') || '__home')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
  const { setLastLesson } = useProgress()

  // hash routing so refresh / back button work
  useEffect(() => {
    const onHash = () => setRoute(window.location.hash.replace(/^#\/?/, '') || '__home')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const navigate = useCallback((id) => {
    window.location.hash = '#/' + id
    setRoute(id)
    setSidebarOpen(false)
    document.querySelector('main')?.scrollTo({ top: 0 })
    if (LESSON_MAP[id]) setLastLesson(id)
  }, [setLastLesson])

  const meta = ALL_LESSONS.find(l => l.id === route)
  const lesson = getLesson(route)

  const breadcrumb = meta ? [meta.module, meta.title] : route === '__sandbox' ? ['SQL Sandbox'] : route === '__bookmarks' ? ['Bookmarks'] : []

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar currentId={route} onNavigate={navigate} open={sidebarOpen} onToggle={setSidebarOpen} />
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar onToggleSidebar={() => setSidebarOpen(v => !v)} onOpenQuickRef={() => setQrOpen(true)} breadcrumb={breadcrumb} onNavigate={navigate} />

        <main className="flex-1 overflow-y-auto">
          {route === '__home' && <Home onNavigate={navigate} />}
          {route === '__sandbox' && <div className="mx-auto max-w-6xl px-4 py-8 md:px-8"><GlobalSandbox /></div>}
          {route === '__bookmarks' && <Bookmarks onNavigate={navigate} />}
          {lesson && lesson.format === 'flow'
            ? <FlowLesson key={route} lesson={lesson} onNavigate={navigate} />
            : lesson && <LessonLayout key={route} lesson={lesson} onNavigate={navigate} />}
          {meta && !lesson && <QueuedLesson lessonId={route} onNavigate={navigate} />}
          {!meta && !lesson && route !== '__home' && route !== '__sandbox' && route !== '__bookmarks' && (
            <div className="p-10 text-center text-slate-400">Unknown route. <button className="text-brand underline" onClick={() => navigate('__home')}>Go home</button></div>
          )}
        </main>
      </div>

      <QuickReference open={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  )
}