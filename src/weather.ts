import type { City, CurrentWeather, Forecast } from './types'

const BASE_URL = 'https://api.open-meteo.com/v1/forecast'
const CURRENT_FIELDS =
  'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code'

interface RawCurrent {
  temperature_2m: number
  apparent_temperature: number
  relative_humidity_2m: number
  wind_speed_10m: number
  weather_code: number
}

interface RawDaily {
  time: string[]
  weather_code: number[]
  temperature_2m_max: number[]
  temperature_2m_min: number[]
  precipitation_sum: number[]
  wind_speed_10m_max: number[]
}

interface RawResponse {
  current: RawCurrent
  daily?: RawDaily
}

function toCurrent(raw: RawCurrent): CurrentWeather {
  return {
    temperature: raw.temperature_2m,
    apparent: raw.apparent_temperature,
    humidity: raw.relative_humidity_2m,
    wind: raw.wind_speed_10m,
    code: raw.weather_code,
  }
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Open-Meteo trả về lỗi ${response.status}`)
  }
  return response.json()
}

/**
 * Lấy thời tiết hiện tại của nhiều thành phố bằng một request duy nhất.
 * Kết quả trả về dạng { [cityId]: CurrentWeather }.
 */
export async function fetchCurrentWeather(
  cities: City[],
  signal?: AbortSignal,
): Promise<Record<string, CurrentWeather>> {
  if (cities.length === 0) {
    return {}
  }
  const params = new URLSearchParams({
    latitude: cities.map((c) => c.lat).join(','),
    longitude: cities.map((c) => c.lon).join(','),
    current: CURRENT_FIELDS,
    timezone: 'auto',
  })
  const json = (await getJson(`${BASE_URL}?${params.toString()}`, signal)) as
    | RawResponse
    | RawResponse[]
  const list = Array.isArray(json) ? json : [json]

  const result: Record<string, CurrentWeather> = {}
  cities.forEach((city, index) => {
    const item = list[index]
    if (item) {
      result[city.id] = toCurrent(item.current)
    }
  })
  return result
}

/**
 * Lấy thời tiết hiện tại + dự báo 7 ngày cho một thành phố.
 */
export async function fetchForecast(
  city: City,
  signal?: AbortSignal,
): Promise<Forecast> {
  const params = new URLSearchParams({
    latitude: String(city.lat),
    longitude: String(city.lon),
    current: CURRENT_FIELDS,
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max',
    timezone: 'auto',
    forecast_days: '7',
  })
  const json = (await getJson(
    `${BASE_URL}?${params.toString()}`,
    signal,
  )) as RawResponse
  const daily = json.daily
  if (!daily) {
    throw new Error('Open-Meteo không trả về dữ liệu dự báo theo ngày')
  }
  return {
    current: toCurrent(json.current),
    daily: daily.time.map((date, i) => ({
      date,
      code: daily.weather_code[i] ?? 0,
      max: daily.temperature_2m_max[i] ?? 0,
      min: daily.temperature_2m_min[i] ?? 0,
      rain: daily.precipitation_sum[i] ?? 0,
      windMax: daily.wind_speed_10m_max[i] ?? 0,
    })),
  }
}

export interface CodeInfo {
  label: string
  icon: string
}

/** Chuyển mã thời tiết WMO của Open-Meteo thành mô tả tiếng Việt + biểu tượng. */
export function describeWeatherCode(code: number): CodeInfo {
  if (code === 0) return { label: 'Trời quang', icon: '☀️' }
  if (code <= 2) return { label: 'Ít mây', icon: '🌤️' }
  if (code === 3) return { label: 'Nhiều mây', icon: '☁️' }
  if (code === 45 || code === 48) return { label: 'Sương mù', icon: '🌫️' }
  if (code >= 51 && code <= 57) return { label: 'Mưa phùn', icon: '🌦️' }
  if (code >= 61 && code <= 67) return { label: 'Có mưa', icon: '🌧️' }
  if (code >= 71 && code <= 77) return { label: 'Có tuyết', icon: '❄️' }
  if (code >= 80 && code <= 82) return { label: 'Mưa rào', icon: '🌦️' }
  if (code === 85 || code === 86) return { label: 'Tuyết rào', icon: '🌨️' }
  if (code >= 95) return { label: 'Dông', icon: '⛈️' }
  return { label: 'Không xác định', icon: '🌡️' }
}
