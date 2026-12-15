import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CityCard } from '../components/CityCard'
import { CityForm } from '../components/CityForm'
import { Modal } from '../components/Modal'
import { SearchFilters } from '../components/SearchFilters'
import { useCities, useCurrentWeather } from '../hooks'
import { DEFAULT_FILTERS } from '../types'
import type { City, CurrentWeather, Filters } from '../types'
import { formatCurrency } from '../utils'
import { describeWeatherCode } from '../weather'

type ModalState =
  | { kind: 'view'; city: City }
  | { kind: 'form'; city?: City }
  | { kind: 'delete'; city: City }
  | null

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .toLowerCase()
}

function ViewBody({ city, current }: { city: City; current: CurrentWeather | undefined }) {
  const info = current ? describeWeatherCode(current.code) : null
  return (
    <div className="space-y-3">
      {current && info ? (
        <div className="flex items-center gap-4 rounded-xl bg-brand-soft p-4">
          <span className="text-5xl" aria-hidden="true">
            {info.icon}
          </span>
          <div>
            <p className="text-3xl font-bold">{Math.round(current.temperature)}°C</p>
            <p className="text-slate-800">
              {info.label} · cảm giác như {Math.round(current.apparent)}°C
            </p>
          </div>
        </div>
      ) : (
        <p className="text-slate-700">Chưa có dữ liệu thời tiết.</p>
      )}

      {current && (
        <dl className="grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-slate-600">Độ ẩm</dt>
            <dd className="font-semibold">{current.humidity}%</dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-slate-600">Gió</dt>
            <dd className="font-semibold">{current.wind} km/h</dd>
          </div>
        </dl>
      )}

      <p className="text-sm text-slate-700">
        {city.country} · {city.region} · ({city.lat}, {city.lon})
      </p>
      {city.note && <p className="text-slate-800">{city.note}</p>}
      {city.budget !== null && (
        <p className="text-sm text-slate-700">Ngân sách chuyến đi: {formatCurrency(city.budget)}</p>
      )}
      {city.email && <p className="text-sm text-slate-700">Cảnh báo gửi tới: {city.email}</p>}

      <Link
        to={`/item/${city.id}`}
        className="block rounded-lg bg-brand-dark px-4 py-2 text-center font-medium text-white hover:bg-emerald-800"
      >
        Xem dự báo 7 ngày
      </Link>
    </div>
  )
}

export default function ListPage() {
  const { cities, dispatch } = useCities()
  const { data: weather, loading, error } = useCurrentWeather(cities)
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [modal, setModal] = useState<ModalState>(null)
  const [resetKey, setResetKey] = useState(0)

  const patchFilters = useCallback((patch: Partial<Filters>) => {
    setFilters((prev) => ({ ...prev, ...patch }))
  }, [])

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS)
    setResetKey((k) => k + 1)
  }, [])

  const visible = useMemo(() => {
    const q = normalize(filters.query.trim())
    const min = filters.minTemp === '' ? null : Number(filters.minTemp)
    const max = filters.maxTemp === '' ? null : Number(filters.maxTemp)

    const list = cities.filter((city) => {
      if (q && !normalize(`${city.name} ${city.country} ${city.note}`).includes(q)) return false
      if (filters.region && city.region !== filters.region) return false
      if (min !== null || max !== null) {
        const current = weather[city.id]
        if (!current) return false
        if (min !== null && current.temperature < min) return false
        if (max !== null && current.temperature > max) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (filters.sort === 'name') return a.name.localeCompare(b.name, 'vi')
      const ta = weather[a.id]?.temperature ?? Number.NEGATIVE_INFINITY
      const tb = weather[b.id]?.temperature ?? Number.NEGATIVE_INFINITY
      return filters.sort === 'temp-desc' ? tb - ta : ta - tb
    })
  }, [cities, weather, filters])

  const closeModal = useCallback(() => setModal(null), [])

  const handleSubmit = (city: City) => {
    const isEdit = cities.some((c) => c.id === city.id)
    dispatch({ type: isEdit ? 'update' : 'add', city })
    setModal(null)
  }

  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Danh sách thành phố</h1>
          <p className="text-slate-700" aria-live="polite">
            Hiển thị {visible.length} / {cities.length} thành phố
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => dispatch({ type: 'reset' })}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium text-slate-800 hover:bg-slate-100"
          >
            Khôi phục dữ liệu mẫu
          </button>
          <button
            type="button"
            onClick={() => setModal({ kind: 'form' })}
            className="rounded-lg bg-brand-dark px-4 py-2 font-medium text-white hover:bg-emerald-800"
          >
            + Thêm thành phố
          </button>
        </div>
      </div>

      <SearchFilters key={resetKey} filters={filters} onChange={patchFilters} onReset={resetFilters} />

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800 ring-1 ring-red-200">
          {error}. Kiểm tra kết nối mạng rồi tải lại trang.
        </p>
      )}

      {visible.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-slate-700 ring-1 ring-slate-200">
          Không có thành phố nào khớp với bộ lọc hiện tại.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((city) => (
            <CityCard
              key={city.id}
              city={city}
              weather={weather[city.id]}
              loading={loading}
              onView={(c) => setModal({ kind: 'view', city: c })}
              onEdit={(c) => setModal({ kind: 'form', city: c })}
              onDelete={(c) => setModal({ kind: 'delete', city: c })}
            />
          ))}
        </div>
      )}

      {modal?.kind === 'view' && (
        <Modal title={modal.city.name} onClose={closeModal}>
          <ViewBody city={modal.city} current={weather[modal.city.id]} />
        </Modal>
      )}

      {modal?.kind === 'form' && (
        <Modal title={modal.city ? `Sửa ${modal.city.name}` : 'Thêm thành phố mới'} onClose={closeModal}>
          <CityForm initial={modal.city} onSubmit={handleSubmit} onCancel={closeModal} />
        </Modal>
      )}

      {modal?.kind === 'delete' && (
        <Modal title="Xóa thành phố" onClose={closeModal}>
          <p className="mb-4 text-slate-800">
            Bạn có chắc muốn xóa <strong>{modal.city.name}</strong> khỏi danh sách?
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={closeModal} className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-800 hover:bg-slate-100">
              Hủy
            </button>
            <button
              type="button"
              onClick={() => {
                dispatch({ type: 'remove', id: modal.city.id })
                setModal(null)
              }}
              className="rounded-lg bg-red-700 px-4 py-2 font-medium text-white hover:bg-red-800"
            >
              Xóa
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
