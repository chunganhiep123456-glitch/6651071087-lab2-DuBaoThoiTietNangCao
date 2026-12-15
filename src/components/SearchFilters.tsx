import { useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import { REGIONS } from '../types'
import type { Filters, Region, SortKey } from '../types'
import { debounce } from '../utils'

interface SearchFiltersProps {
  filters: Filters
  onChange: (patch: Partial<Filters>) => void
  onReset: () => void
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-500'

export function SearchFilters({ filters, onChange, onReset }: SearchFiltersProps) {
  // Ô tìm kiếm có state riêng để gõ mượt; chỉ báo lên trang cha sau 300ms ngừng gõ.
  const [text, setText] = useState(filters.query)

  const emitQuery = useMemo(
    () => debounce((value: string) => onChange({ query: value }), 300),
    [onChange],
  )

  const handleText = (event: ChangeEvent<HTMLInputElement>) => {
    setText(event.target.value)
    emitQuery(event.target.value)
  }

  const handleReset = () => {
    setText('')
    onReset()
  }

  return (
    <form
      role="search"
      aria-label="Tìm kiếm và lọc thành phố"
      onSubmit={(event) => event.preventDefault()}
      className="grid grid-cols-1 gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2 lg:grid-cols-5"
    >
      <div className="sm:col-span-2 lg:col-span-2">
        <label htmlFor="q" className="mb-1 block text-sm font-medium text-slate-700">
          Tìm theo tên, quốc gia hoặc ghi chú
        </label>
        <input
          id="q"
          type="search"
          value={text}
          onChange={handleText}
          placeholder="Ví dụ: Đà Lạt, biển, sương mù..."
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="region" className="mb-1 block text-sm font-medium text-slate-700">
          Khu vực
        </label>
        <select
          id="region"
          value={filters.region}
          onChange={(e) => onChange({ region: e.target.value as Region | '' })}
          className={inputClass}
        >
          <option value="">Tất cả</option>
          {REGIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="sort" className="mb-1 block text-sm font-medium text-slate-700">
          Sắp xếp
        </label>
        <select
          id="sort"
          value={filters.sort}
          onChange={(e) => onChange({ sort: e.target.value as SortKey })}
          className={inputClass}
        >
          <option value="name">Tên A → Z</option>
          <option value="temp-desc">Nóng nhất trước</option>
          <option value="temp-asc">Lạnh nhất trước</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:col-span-2 lg:col-span-4">
        <div>
          <label htmlFor="min" className="mb-1 block text-sm font-medium text-slate-700">
            Nhiệt độ từ (°C)
          </label>
          <input
            id="min"
            type="number"
            inputMode="decimal"
            value={filters.minTemp}
            onChange={(e) => onChange({ minTemp: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="max" className="mb-1 block text-sm font-medium text-slate-700">
            Đến (°C)
          </label>
          <input
            id="max"
            type="number"
            inputMode="decimal"
            value={filters.maxTemp}
            onChange={(e) => onChange({ maxTemp: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      <div className="flex items-end">
        <button
          type="button"
          onClick={handleReset}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium text-slate-800 hover:bg-slate-100"
        >
          Xóa bộ lọc
        </button>
      </div>
    </form>
  )
}
