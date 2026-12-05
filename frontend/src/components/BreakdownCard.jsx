// Shows counts such as { todo: 2, done: 1 } as labelled bars.
export default function BreakdownCard({ title, counts, labels }) {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0)

  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-slate-800">{title}</h2>
      <ul className="mt-4 space-y-3">
        {Object.entries(counts).map(([key, count]) => {
          const percent = total === 0 ? 0 : Math.round((count / total) * 100)
          return (
            <li key={key}>
              <div className="flex justify-between text-sm text-slate-600">
                <span>{labels[key] ?? key}</span>
                <span>{count}</span>
              </div>
              <div className="mt-1 h-2 rounded bg-slate-200">
                <div
                  className="h-2 rounded bg-slate-800"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}