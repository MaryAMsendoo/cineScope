import type { ReactNode } from 'react'

export default function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="py-10">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight text-white">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}