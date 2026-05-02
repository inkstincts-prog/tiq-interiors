import { ProjectStatus } from '@/lib/types'
import clsx from 'clsx'

const config: Record<ProjectStatus, { label: string; classes: string }> = {
  Enquiry:   { label: 'Enquiry',   classes: 'bg-amber-400/10 text-amber-400 border-amber-400/20' },
  Design:    { label: 'Design',    classes: 'bg-violet-400/10 text-violet-400 border-violet-400/20' },
  Execution: { label: 'Execution', classes: 'bg-blue-400/10 text-blue-400 border-blue-400/20' },
  Handover:  { label: 'Handover',  classes: 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20' },
}

export default function StatusBadge({ status }: { status: ProjectStatus }) {
  const { label, classes } = config[status]
  return (
    <span className={clsx('badge border text-[11px]', classes)}>
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-80" />
      {label}
    </span>
  )
}
