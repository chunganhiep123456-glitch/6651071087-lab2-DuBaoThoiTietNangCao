import { Link } from 'react-router-dom'
import type { City, CurrentWeather } from '../types'
import { truncateText } from '../utils'
import { describeWeatherCode } from '../weather'

interface CityCardProps {
  city: City
  weather: CurrentWeather | undefined
  loading: boolean
  onView: (city: City) => void
  onEdit: (city: City) => void
  onDelete: (city: City) => void
}

export function CityCard({ city, weather, loading, onView, onEdit, onDelete }: CityCardProps) {
  const info = weather ? describeWeatherCode(weather.code) : null

  return (
    <article className="flex flex-col rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-slate-900">{city.name}</h3>
          <p className="text-sm text-slate-600">
            {city.country} · <span className="rounded bg-brand-soft px-1.5 py-0.5 font-medium text-brand-dark">{city.region}</span>
          </p>
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => onEdit(city)}
            aria-label={`Sửa ${city.name}`}
            className="rounded-lg p-2 hover:bg-slate-100"
          >
            <span aria-hidden="true">✏️</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(city)}
            aria-label={`Xóa ${city.name}`}
            className="rounded-lg p-2 hover:bg-slate-100"
          >
            <span aria-hidden="true">🗑️</span>
          </button>
        </div>
      </div>

      <div className="my-4 flex items-center gap-3" aria-live="polite">
        {weather && info ? (
          <>
            <span className="text-4xl" aria-hidden="true">
              {info.icon}
            </span>
            <div>
              <p className="text-3xl font-bold text-slate-900">{Math.round(weather.temperature)}°C</p>
              <p className="text-sm text-slate-700">{info.label}</p>
            </div>
          </>
        ) : (
          <p className="text-sm text-slate-600">{loading ? 'Đang tải thời tiết...' : 'Chưa có dữ liệu thời tiết'}</p>
        )}
      </div>

      {city.note && <p className="mb-4 text-sm text-slate-700">{truncateText(city.note, 70)}</p>}

      <div className="mt-auto flex gap-2">
        <button
          type="button"
          onClick={() => onView(city)}
          className="flex-1 rounded-lg bg-brand-dark px-3 py-2 text-center font-medium text-white hover:bg-emerald-800"
        >
          Xem nhanh
        </button>
        <Link
          to={`/item/${city.id}`}
          className="flex-1 rounded-lg border border-brand-dark px-3 py-2 text-center font-medium text-brand-dark hover:bg-brand-soft"
        >
          Dự báo 7 ngày
        </Link>
      </div>
    </article>
  )
}
