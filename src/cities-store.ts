import type { Dispatch } from 'react'
import { createContext } from 'react'
import seed from './data/cities.json'
import type { City } from './types'

export const STORAGE_KEY = 'weather.cities.v1'

export const seedCities = seed as City[]

export type CitiesAction =
  | { type: 'add'; city: City }
  | { type: 'update'; city: City }
  | { type: 'remove'; id: string }
  | { type: 'reset' }

export interface CitiesContextValue {
  cities: City[]
  dispatch: Dispatch<CitiesAction>
}

export const CitiesContext = createContext<CitiesContextValue | null>(null)

export function citiesReducer(state: City[], action: CitiesAction): City[] {
  switch (action.type) {
    case 'add':
      return [action.city, ...state]
    case 'update':
      return state.map((c) => (c.id === action.city.id ? action.city : c))
    case 'remove':
      return state.filter((c) => c.id !== action.id)
    case 'reset':
      return seedCities
    default:
      return state
  }
}

/** Đọc danh sách từ localStorage; nếu chưa có hoặc hỏng thì dùng dữ liệu mẫu. */
export function loadCities(): City[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        return parsed as City[]
      }
    }
  } catch {
    // localStorage bị chặn hoặc dữ liệu hỏng: dùng dữ liệu mẫu
  }
  return seedCities
}

export function saveCities(cities: City[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cities))
  } catch {
    // bỏ qua lỗi ghi (hết dung lượng, chế độ riêng tư...)
  }
}
