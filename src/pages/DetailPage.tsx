import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCities } from '../hooks'
import type { Forecast } from '../types'
import { formatCurrency } from '../utils'
import { describeWeatherCode, fetchForecast } from '../weather'

function formatDay(iso: string): string {
  const date = new Date(`${iso}T00:00:00`)
  return date.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' })
}

export default function DetailPage() {
  const { id } = useParams<{ id: string }>()
  const { cities } = useCities()
  const city = cities.find((c) => c.id === id)

  const [forecast, setForecast] = useState<Forecast | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!city) return
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    fetchForecast(city, controller.signal)
      .then((data) => {
        setForecast(data)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Không tải được dự báo')
        setLoading(false)
      })
    return () => controller.abort()
  }, [city])

  if (!city) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 text-center">
        <h1 className="mb-2 text-2xl font-bold">Không tìm thấy thành phố</h1>
        <p className="mb-4 text-slate-700">Thành phố này có thể đã bị xóa khỏi danh sách.</p>
        <Link to="/" className="font-medium text-brand-dark underline">
          ← Về danh sách
        </Link>
      </div>
    )
  }

  const currentInfo = forecast ? describeWeatherCode(forecast.current.code) : null

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
      <Link to="/" className="inline-block font-medium text-brand-dark underline">
        ← Về danh sách
      </Link>

      <header>
        <h1 className="text-3xl font-bold text-slate-900">{city.name}</h1>
        <p className="text-slate-700">
          {city.country} · {city.region} · ({city.lat}, {city.lon})
        </p>
        {city.note && <p className="mt-2 text-slate-800">{city.note}</p>}
        {city.budget !== null && (
          <p className="mt-1 text-sm text-slate-700">Ngân sách chuyến đi: {formatCurrency(city.budget)}</p>
        )}
      </header>

      {loading && <p className="text-slate-700">Đang tải dự báo...</p>}
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800 ring-1 ring-red-200">
          {error}
        </p>
      )}

      {forecast && currentInfo && (
        <>
          <section aria-labelledby="now" className="rounded-2xl bg-brand-soft p-5 ring-1 ring-emerald-200">
            <h2 id="now" className="mb-2 text-lg font-bold">
              Hiện tại
            </h2>
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-5xl" aria-hidden="true">
                {currentInfo.icon}
              </span>
              <div>
                <p className="text-4xl font-bold">{Math.round(forecast.current.temperature)}°C</p>
                <p className="text-slate-800">
                  {currentInfo.label} · cảm giác như {Math.round(forecast.current.apparent)}°C
                </p>
              </div>
              <ul className="ml-auto text-sm text-slate-800">
                <li>Độ ẩm: {forecast.current.humidity}%</li>
                <li>Gió: {forecast.current.wind} km/h</li>
              </ul>
            </div>
          </section>

          <section aria-labelledby="week">
            <h2 id="week" className="mb-2 text-lg font-bold">
              Dự báo 7 ngày
            </h2>
            <ul className="space-y-2">
              {forecast.daily.map((day) => {
                const info = describeWeatherCode(day.code)
                return (
                  <li
                    key={day.date}
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-white p-3 ring-1 ring-slate-200"
                  >
                    <span className="text-2xl" aria-hidden="true">
                      {info.icon}
                    </span>
                    <span className="min-w-[8rem] flex-1 font-medium capitalize">{formatDay(day.date)}</span>
                    <span className="text-slate-800">{info.label}</span>
                    <span className="font-semibold">
                      {Math.round(day.min)}° / {Math.round(day.max)}°C
                    </span>
                    <span className="text-sm text-slate-700">Mưa {day.rain} mm</span>
                    <span className="text-sm text-slate-700">Gió tối đa {Math.round(day.windMax)} km/h</span>
                  </li>
                )
              })}
            </ul>
          </section>
        </>
      )}
    </div>
  )
}
