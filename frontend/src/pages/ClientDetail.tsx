import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Mail, Phone, FileText } from 'lucide-react'
import { clientsService } from '@/services/clients.service'
import { problemMessage } from '@/lib/api'
import { FullPageLoading } from '@/components/ui/Spinner'

export default function ClientDetail() {
  const { id: idParam } = useParams<{ id: string }>()
  const id = Number(idParam)

  const query = useQuery({
    queryKey: ['client', id],
    queryFn: () => clientsService.get(id),
    enabled: !!id,
  })

  if (query.isLoading) return <FullPageLoading />
  if (query.error || !query.data) {
    return <div className="p-8 max-w-4xl mx-auto text-bad">{problemMessage(query.error, 'Client not found')}</div>
  }
  const c = query.data

  return (
    <div className="page">
      <Link to="/clients" className="inline-flex items-center gap-1 text-sm text-soft hover:text-ink mb-4">
        <ArrowLeft size={14} /> Clients
      </Link>

      <header className="mb-6">
        <h1 className="title">{c.companyName}</h1>
        {c.contactName && <p className="text-soft mt-1">{c.contactName}</p>}
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {c.contactEmail && (
          <div className="card flex items-center gap-3">
            <Mail size={18} className="text-wine" />
            <a href={`mailto:${c.contactEmail}`} className="text-ink hover:text-wine">{c.contactEmail}</a>
          </div>
        )}
        {c.contactPhone && (
          <div className="card flex items-center gap-3">
            <Phone size={18} className="text-wine" />
            <span className="text-ink">{c.contactPhone}</span>
          </div>
        )}
      </div>

      {c.notes && (
        <div className="card">
          <h2 className="text-sm font-semibold text-ink flex items-center gap-2 mb-3">
            <FileText size={16} /> Notes
          </h2>
          <p className="text-body whitespace-pre-wrap">{c.notes}</p>
        </div>
      )}
    </div>
  )
}
