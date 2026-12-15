export type Region = 'Bắc' | 'Trung' | 'Nam' | 'Quốc tế'

export const REGIONS: Region[] = ['Bắc', 'Trung', 'Nam', 'Quốc tế']

export interface City {
  id: string
  name: string
  region: Region
  country: string
  lat: number
  lon: number
  note: string
  email: string
  /** Ngân sách chuyến đi dự kiến (VND), null nếu chưa nhập */
  budget: number | null
}

export interface CurrentWeather {
  temperature: number
  apparent: number
  humidity: number
  wind: number
  code: number
}

export interface DailyForecast {
  date: string
  code: number
  max: number
  min: number
  rain: number
  windMax: number
}

export interface Forecast {
  current: CurrentWeather
  daily: DailyForecast[]
}

export type SortKey = 'name' | 'temp-desc' | 'temp-asc'

export interface Filters {
  query: string
  region: Region | ''
  minTemp: string
  maxTemp: string
  sort: SortKey
}

export const DEFAULT_FILTERS: Filters = {
  query: '',
  region: '',
  minTemp: '',
  maxTemp: '',
  sort: 'name',
}
