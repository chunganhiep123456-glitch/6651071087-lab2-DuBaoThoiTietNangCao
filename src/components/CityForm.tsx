import { useState } from 'react'
import type { FormEvent } from 'react'
import { REGIONS } from '../types'
import type { City, Region } from '../types'
import { validateEmail } from '../utils'

interface CityFormProps {
  initial?: City
  onSubmit: (city: City) => void
  onCancel: () => void
}

type Errors = Partial<Record<'name' | 'lat' | 'lon' | 'email' | 'budget', string>>

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900'

export function CityForm({ initial, onSubmit, onCancel }: CityFormProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [region, setRegion] = useState<Region>(initial?.region ?? REGIONS[0])
  const [country, setCountry] = useState(initial?.country ?? 'Việt Nam')
  const [lat, setLat] = useState(initial ? String(initial.lat) : '')
  const [lon, setLon] = useState(initial ? String(initial.lon) : '')
  const [note, setNote] = useState(initial?.note ?? '')
  const [email, setEmail] = useState(initial?.email ?? '')
  const [budget, setBudget] = useState(
    initial?.budget !== null && initial?.budget !== undefined ? String(initial.budget) : '',
  )
  const [errors, setErrors] = useState<Errors>({})

  const validate = (): Errors => {
    const next: Errors = {}
    if (name.trim().length < 2) next.name = 'Tên thành phố cần ít nhất 2 ký tự.'
    const latNum = Number(lat)
    if (lat.trim() === '' || Number.isNaN(latNum) || latNum < -90 || latNum > 90) {
      next.lat = 'Vĩ độ phải là số từ -90 đến 90.'
    }
    const lonNum = Number(lon)
    if (lon.trim() === '' || Number.isNaN(lonNum) || lonNum < -180 || lonNum > 180) {
      next.lon = 'Kinh độ phải là số từ -180 đến 180.'
    }
    if (email.trim() !== '' && !validateEmail(email)) {
      next.email = 'Email không hợp lệ (ví dụ: ten@example.com).'
    }
    if (budget.trim() !== '' && (Number.isNaN(Number(budget)) || Number(budget) < 0)) {
      next.budget = 'Ngân sách phải là số không âm.'
    }
    return next
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    onSubmit({
      id: initial?.id ?? `u-${Date.now().toString(36)}`,
      name: name.trim(),
      region,
      country: country.trim() || 'Việt Nam',
      lat: Number(lat),
      lon: Number(lon),
      note: note.trim(),
      email: email.trim(),
      budget: budget.trim() === '' ? null : Number(budget),
    })
  }

  const errorId = (key: keyof Errors) => `err-${key}`

  const renderError = (key: keyof Errors) =>
    errors[key] ? (
      <p id={errorId(key)} role="alert" className="mt-1 text-sm text-red-700">
        {errors[key]}
      </p>
    ) : null

  const describe = (key: keyof Errors) =>
    errors[key] ? { 'aria-invalid': true, 'aria-describedby': errorId(key) } : {}

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      <div>
        <label htmlFor="f-name" className="mb-1 block text-sm font-medium text-slate-700">
          Tên thành phố *
        </label>
        <input id="f-name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} {...describe('name')} />
        {renderError('name')}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="f-region" className="mb-1 block text-sm font-medium text-slate-700">
            Khu vực
          </label>
          <select id="f-region" value={region} onChange={(e) => setRegion(e.target.value as Region)} className={inputClass}>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-country" className="mb-1 block text-sm font-medium text-slate-700">
            Quốc gia
          </label>
          <input id="f-country" value={country} onChange={(e) => setCountry(e.target.value)} className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="f-lat" className="mb-1 block text-sm font-medium text-slate-700">
            Vĩ độ *
          </label>
          <input id="f-lat" inputMode="decimal" value={lat} onChange={(e) => setLat(e.target.value)} className={inputClass} {...describe('lat')} />
          {renderError('lat')}
        </div>
        <div>
          <label htmlFor="f-lon" className="mb-1 block text-sm font-medium text-slate-700">
            Kinh độ *
          </label>
          <input id="f-lon" inputMode="decimal" value={lon} onChange={(e) => setLon(e.target.value)} className={inputClass} {...describe('lon')} />
          {renderError('lon')}
        </div>
      </div>

      <div>
        <label htmlFor="f-note" className="mb-1 block text-sm font-medium text-slate-700">
          Ghi chú
        </label>
        <textarea id="f-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} className={inputClass} />
      </div>

      <div>
        <label htmlFor="f-email" className="mb-1 block text-sm font-medium text-slate-700">
          Email nhận cảnh báo (không bắt buộc)
        </label>
        <input id="f-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} {...describe('email')} />
        {renderError('email')}
      </div>

      <div>
        <label htmlFor="f-budget" className="mb-1 block text-sm font-medium text-slate-700">
          Ngân sách chuyến đi, VND (không bắt buộc)
        </label>
        <input id="f-budget" inputMode="numeric" value={budget} onChange={(e) => setBudget(e.target.value)} className={inputClass} {...describe('budget')} />
        {renderError('budget')}
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-800 hover:bg-slate-100">
          Hủy
        </button>
        <button type="submit" className="rounded-lg bg-brand-dark px-4 py-2 font-medium text-white hover:bg-emerald-800">
          {initial ? 'Lưu thay đổi' : 'Thêm thành phố'}
        </button>
      </div>
    </form>
  )
}
