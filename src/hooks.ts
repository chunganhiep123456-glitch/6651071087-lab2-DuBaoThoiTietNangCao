import { useContext, useEffect, useState } from 'react'
import { CitiesContext } from './cities-store'
import type { CitiesContextValue } from './cities-store'
import type { City, CurrentWeather } from './types'
import { fetchCurrentWeather } from './weather'

export function useCities(): CitiesContextValue {
  const ctx = useContext(CitiesContext)
  if (!ctx) {
    throw new Error('useCities phải được dùng bên trong <CitiesProvider>')
  }
  return ctx
}

export interface CurrentWeatherState {
  data: Record<string, CurrentWeather>
  loading: boolean
  error: string | null
}

/** Tải thời tiết hiện tại của toàn bộ danh sách mỗi khi danh sách thay đổi. */
export function useCurrentWeather(cities: City[]): CurrentWeatherState {
  const [state, setState] = useState<CurrentWeatherState>({
    data: {},
    loading: true,
    error: null,
  })

  useEffect(() => {
    const controller = new AbortController()
    setState((prev) => ({ ...prev, loading: true, error: null }))

    fetchCurrentWeather(cities, controller.signal)
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        const message =
          err instanceof Error ? err.message : 'Không tải được dữ liệu thời tiết'
        setState((prev) => ({ ...prev, loading: false, error: message }))
      })

    return () => controller.abort()
  }, [cities])

  return state
}
