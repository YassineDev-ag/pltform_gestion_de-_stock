interface StockBarProps { qty: number; minQty: number; unit: string }

export function StockBar({ qty, minQty, unit }: StockBarProps) {
  const max = Math.max(qty, minQty * 2, 1)
  const pct = Math.min((qty / max) * 100, 100)
  const color = qty === 0 ? 'bg-primary' : qty < minQty ? 'bg-amber-400' : 'bg-emerald-500'

  return (
    <div className="flex items-center gap-2.5 min-w-[130px]">
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="font-jakarta text-xs text-txt2 font-semibold whitespace-nowrap tabular-nums">{qty} {unit}</span>
    </div>
  )
}
