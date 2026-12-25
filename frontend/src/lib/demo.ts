// Stands in for the Spring API in the public demo, so it runs without a server.
// Loaded only when VITE_DEMO=true. Data lives in memory and resets on reload.
import { AxiosError, type AxiosAdapter, type AxiosResponse } from 'axios'
import type { Client } from '@/types/client'
import type { Project } from '@/types/project'
import type { Task } from '@/types/task'
import type { TimeEntry } from '@/types/time-entry'
import type { UserSummary } from '@/types/auth'

const day = (n: number) => new Date(Date.now() + n * 864e5).toISOString()
const localDay = (ago: number) => {
  const d = new Date()
  d.setDate(d.getDate() - ago)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const user: UserSummary = { id: 1, email: 'demo@demo.example', fullName: 'Alex Rivera', role: 'ADMIN' }
const stamps = (n: number) => ({ createdAt: day(n), updatedAt: day(n) })

const clientSeed: [string, string][] = [
  ['Northwind Clinics', 'Elena Vargas'],
  ['Herrera Logistics', 'Tomás Herrera'],
  ['Lakeside Schools', 'Grace Mwangi'],
  ['Luna Interiors', 'Sofía Luna'],
  ['Campos Bakery', 'Lucía Campos'],
  ['Haddad Dental', 'Omar Haddad'],
  ['Stone and Finch', 'Amelia Stone'],
]
const projectSeed: [string, string, number, Project['status']][] = [
  ['Patient booking portal', 'Online booking with reminders', 1, 'IN_PROGRESS'],
  ['Fleet tracking dashboard', 'Live vehicle status for dispatch', 2, 'IN_PROGRESS'],
  ['Enrollment system', 'Applications, documents and payments', 3, 'PENDING'],
  ['Network audit', 'Wi-Fi coverage and security review', 3, 'COMPLETED'],
  ['Online catalog', 'Product pages with an inquiry form', 4, 'PENDING'],
  ['Order page', 'Orders for two shops in one place', 5, 'COMPLETED'],
  ['Document archive', 'Search across ten years of contracts', 7, 'COMPLETED'],
  ['Loyalty card', 'Stopped after the first study', 5, 'CANCELLED'],
]
const taskSeed: [number, string, Task['status']][] = [
  [1, 'Map the booking flow', 'DONE'],
  [1, 'Build the calendar view', 'IN_PROGRESS'],
  [1, 'Send reminder messages', 'TODO'],
  [1, 'Confirm the privacy notice', 'BLOCKED'],
  [2, 'Connect the map provider', 'IN_PROGRESS'],
  [2, 'Test with two trucks', 'TODO'],
  [3, 'Agree on the admission steps', 'TODO'],
  [4, 'Write the report', 'DONE'],
]
// project, days ago, minutes, description, billable
const timeSeed: [number, number, number, string, boolean][] = [
  [1, 0, 150, 'Calendar view', true], [2, 0, 120, 'Map markers', true], [1, 1, 240, 'Calendar view', true], [1, 1, 45, 'Internal planning', false],
  [2, 2, 210, 'Map integration', true], [3, 2, 90, 'First call with the school', false], [1, 3, 180, 'Booking flow workshop', true],
  [2, 6, 270, 'Driver status screen', true], [1, 7, 200, 'Patient sign-in', true], [2, 7, 60, 'Weekly review', false], [4, 8, 300, 'Site survey', true],
  [4, 9, 240, 'Coverage report', true], [1, 10, 160, 'Database design', true], [2, 13, 190, 'Kick-off and scope', true],
]
const budgets = [1200000, 900000, 1500000, 60000, 420000, 720000, 810000, 90000]

type Row = { id: number; createdAt: string; updatedAt: string }

const clients: Client[] = clientSeed.map(([companyName, contactName], i) => ({
  id: i + 1, companyName, contactName, contactEmail: `hello${i + 1}@demo.example`, contactPhone: null,
  notes: null, ownerId: user.id, ownerName: user.fullName, ...stamps(-20 + i),
}))
const projects: Project[] = projectSeed.map(([title, description, clientId, status], i) => ({
  id: i + 1, title, description, status, clientId, clientName: null, consultantId: user.id,
  consultantName: user.fullName, startDate: null, endDate: null, budgetCents: budgets[i], ...stamps(-i),
}))
const tasks: Task[] = taskSeed.map(([projectId, title, status], i) => ({
  id: i + 1, projectId, title, status, description: null, assigneeId: null, assigneeName: null, dueDate: null, ...stamps(-i),
}))
const timeEntries: TimeEntry[] = timeSeed.map(([projectId, daysAgo, minutes, description, billable], i) => ({
  id: i + 1, projectId, projectTitle: '', userId: user.id, userName: user.fullName, minutes, description, billable,
  workDate: localDay(daysAgo), rateCents: 6000, ...stamps(-daysAgo),
}))

const db: Record<string, Row[]> = { clients, projects, tasks, 'time-entries': timeEntries }
let nextId = 100

function present(table: string, row: Row): Row {
  if (table === 'projects') {
    const client = (db.clients as Client[]).find(c => c.id === (row as Project).clientId)
    return { ...row, clientName: client?.companyName ?? null } as Project
  }
  if (table === 'time-entries') {
    const project = (db.projects as Project[]).find(p => p.id === (row as TimeEntry).projectId)
    return { ...row, projectTitle: project?.title ?? '' } as TimeEntry
  }
  return row
}

function page(table: string, rows: Row[]) {
  const content = rows.map(r => present(table, r))
  return { content, page: 0, size: content.length, totalElements: content.length, totalPages: 1, first: true, last: true }
}

function summary(projectId: number) {
  const own = (db['time-entries'] as TimeEntry[]).filter(t => t.projectId === projectId)
  const billable = own.filter(t => t.billable)
  return {
    totalMinutes: own.reduce((s, t) => s + t.minutes, 0),
    billableMinutes: billable.reduce((s, t) => s + t.minutes, 0),
    totalRevenueCents: billable.reduce((s, t) => s + Math.floor((t.minutes * (t.rateCents ?? 0)) / 60), 0),
  }
}

export const demoAdapter: AxiosAdapter = async config => {
  const reply = (data: unknown, status = 200): AxiosResponse => ({ data, status, statusText: '', headers: {}, config })
  const missing = () => {
    const response = reply({ title: 'Not Found', detail: 'That record does not exist.' }, 404)
    return new AxiosError('Not Found', AxiosError.ERR_BAD_REQUEST, config, null, response)
  }
  const [root, second, nested, leaf] = (config.url ?? '').split('/').filter(Boolean)
  const body = config.data ? JSON.parse(config.data) : {}
  const method = config.method ?? 'get'

  if (root === 'auth') return reply({ accessToken: 'demo', refreshToken: 'demo', user })

  const id = Number(second)
  const table = nested ?? root
  const parent = nested ? { projectId: id } : {}

  if (leaf === 'summary') return reply(summary(id))
  if (method === 'post') {
    const now = new Date().toISOString()
    const row = {
      description: null, dueDate: null, assigneeName: null, billable: true, rateCents: null,
      userId: user.id, userName: user.fullName, ownerId: user.id, ownerName: user.fullName,
      ...body, ...parent, id: nextId++, createdAt: now, updatedAt: now,
    } as Row
    db[table].unshift(row)
    return reply(present(table, row), 201)
  }
  if (method === 'get' && (nested || !second || second === 'mine')) {
    const { q, status } = (config.params ?? {}) as { q?: string; status?: string }
    const rows = db[table].filter(r => {
      const row = r as Partial<Project & Client>
      const text = `${row.title ?? ''} ${row.companyName ?? ''} ${row.contactName ?? ''} ${row.contactEmail ?? ''}`
      return (!nested || row.id !== undefined && (r as Task).projectId === id)
        && (!status || row.status === status)
        && (!q || text.toLowerCase().includes(q.toLowerCase()))
    })
    return reply(page(table, rows))
  }

  const row = db[root].find(r => r.id === id)
  if (!row) throw missing()
  if (method === 'put') Object.assign(row, body, { updatedAt: new Date().toISOString() })
  if (method === 'delete') {
    db[root] = db[root].filter(r => r.id !== id)
    if (root === 'projects') {
      for (const child of ['tasks', 'time-entries']) db[child] = db[child].filter(r => (r as Task).projectId !== id)
    }
    if (root === 'clients') (db.projects as Project[]).forEach(p => { if (p.clientId === id) p.clientId = null })
    return reply(null, 204)
  }
  return reply(present(root, row))
}
