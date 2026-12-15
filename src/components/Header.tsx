import { Link } from 'react-router-dom'
import logo from '../assets/logo.svg'

export function Header() {
  return (
    <header className="bg-brand-dark text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="Biểu tượng mặt trời sau đám mây" className="h-9 w-9" />
          <span className="text-lg font-bold sm:text-xl">Dự báo thời tiết nâng cao</span>
        </Link>
        <span className="hidden text-sm text-emerald-50 sm:inline">
          Dữ liệu từ Open-Meteo
        </span>
      </div>
    </header>
  )
}
