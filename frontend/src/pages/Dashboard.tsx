import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import HoursChart from '@/components/HoursChart'
import { FullPageLoading } from '@/components/ui/Spinner'
import { ProjectStatusBadge } from '@/components/ui/StatusBadge'
import { useAuth } from '@/hooks/useAuth'
import { problemMessage } from '@/lib/api'
import { formatCents, formatDate, formatMinutes } from '@/lib/utils'
import { projectsService } from '@/services/projects.service'
import { timeEntriesService } from '@/services/time-entries.service'
import type { TimeEntry } from '@/types/time-entry'

const earned = (entries: TimeEntry[]) => entries.reduce((s, e) => s + (e.billable ? Math.floor((e.minutes * (e.rateCents ?? 0)) / 60) : 0), 0)
const minutes = (entries: TimeEntry[]) => entries.reduce((s, e) => s + e.minutes, 0)

export default function Dashboard() {
  const { user } = useAuth()
  const projectsQuery = useQuery({ queryKey: ['projects', { size: 100 }], queryFn: () => projectsService.list({ size: 100, sort: 'createdAt,desc' }) })
  const timeQuery = useQuery({ queryKey: ['time-entries', 'mine'], queryFn: () => timeEntriesService.listMine() })

  if (projectsQuery.isLoading || timeQuery.isLoading) return <FullPageLoading />
  const failed = projectsQuery.error ?? timeQuery.error
  if (failed) return <div className="page text-bad" role="alert">{problemMessage(failed, 'The overview did not load.')}</div>

  const projects = projectsQuery.data?.content ?? []
  const entries = timeQuery.data?.content ?? []
  const total = minutes(entries)
  const billable = minutes(entries.filter(e => e.billable))
  const share = total ? Math.round((billable / total) * 100) : 0
  const active = projects.filter(p => p.status === 'IN_PROGRESS')
  const byProject = projects
    .map(p => ({ project: p, own: entries.filter(e => e.projectId === p.id) }))
    .filter(x => x.own.length)
    .sort((a, b) => minutes(b.own) - minutes(a.own))
  const most = Math.max(1, ...byProject.map(x => minutes(x.own)))

  return (
    <div className="page">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="title">Good to see you, {user?.fullName.split(' ')[0]}</h1>
          <p className="mt-1 text-lg text-soft">{formatMinutes(total)} in your book, and {active.length} {active.length === 1 ? 'project' : 'projects'} in progress.</p>
        </div>
        <Link to="/projects" className="btn-primary">Log hours on a project</Link>
      </header>

      <div className="mb-5 grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl bg-wine p-6 text-white"><p className="text-[#ecd3dc]">Earned</p><p className="mt-1 font-serif text-5xl font-semibold tracking-tight">{formatCents(earned(entries))}</p><p className="mt-2 text-[#ecd3dc]">from {formatMinutes(billable)} billable</p></div>
        <div className="card"><p className="text-soft">Billable share</p><p className="mt-1 font-serif text-5xl font-semibold tracking-tight">{share}%</p><div className="mt-4 h-2.5 overflow-hidden rounded-full bg-apricot"><div className="h-full bg-wine" style={{ width: `${share}%` }} /></div></div>
        <div className="card"><p className="text-soft">Average hour</p><p className="mt-1 font-serif text-5xl font-semibold tracking-tight">{formatCents(total ? Math.round(earned(entries) / (total / 60)) : 0)}</p><p className="mt-2 text-soft">counting the hours you don't bill</p></div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="card lg:col-span-7"><h2 className="mb-5 font-serif text-2xl font-semibold">Your last two weeks</h2><HoursChart entries={entries} /></section>
        <section className="card lg:col-span-5">
          <h2 className="mb-5 font-serif text-2xl font-semibold">Where the hours go</h2>
          <ul className="space-y-5">
            {byProject.map(({ project, own }) => (
              <li key={project.id}>
                <div className="flex justify-between gap-4"><Link to={`/projects/${project.id}`} className="font-semibold hover:text-wine hover:underline">{project.title}</Link><span className="tabular-nums">{formatMinutes(minutes(own))}</span></div>
                <div className="my-1.5 h-2.5 rounded-full bg-wine-pale"><div className="h-full rounded-full bg-wine" style={{ width: `${(minutes(own) / most) * 100}%` }} /></div>
                <p className="text-soft">{project.clientName ?? 'No client'}, {formatCents(earned(own))}</p>
              </li>
            ))}
            {!byProject.length && <li className="text-soft">Log your first hour to see it here.</li>}
          </ul>
        </section>
        <section className="card lg:col-span-7">
          <h2 className="mb-3 font-serif text-2xl font-semibold">Latest entries</h2>
          <ul className="divide-y divide-line">
            {entries.slice(0, 5).map(e => (
              <li key={e.id} className="grid grid-cols-[1fr_auto] gap-x-4 py-3"><span className="font-semibold">{e.description ?? 'No description'}</span><span className="tabular-nums">{formatMinutes(e.minutes)}</span><span className="text-soft">{e.projectTitle}, {formatDate(e.workDate)}</span><span className={e.billable ? 'text-good' : 'text-muted'}>{e.billable ? 'Billable' : 'Not billable'}</span></li>
            ))}
          </ul>
        </section>
        <section className="card lg:col-span-5">
          <h2 className="mb-3 font-serif text-2xl font-semibold">Projects</h2>
          <ul className="divide-y divide-line">
            {projects.slice(0, 5).map(p => <li key={p.id} className="flex items-center justify-between gap-4 py-3"><Link to={`/projects/${p.id}`} className="hover:text-wine hover:underline">{p.title}</Link><ProjectStatusBadge status={p.status} /></li>)}
            {!projects.length && <li className="py-3 text-soft">No projects yet.</li>}
          </ul>
        </section>
      </div>
    </div>
  )
}
