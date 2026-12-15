import { useEffect, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import {
  CitiesContext,
  citiesReducer,
  loadCities,
  saveCities,
} from '../cities-store'

export function CitiesProvider({ children }: { children: ReactNode }) {
  const [cities, dispatch] = useReducer(citiesReducer, undefined, loadCities)

  useEffect(() => {
    saveCities(cities)
  }, [cities])

  const value = useMemo(() => ({ cities, dispatch }), [cities])

  return (
    <CitiesContext.Provider value={value}>{children}</CitiesContext.Provider>
  )
}
