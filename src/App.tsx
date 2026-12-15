import { Link, Route, Routes } from 'react-router-dom'
import { Header } from './components/Header'
import DetailPage from './pages/DetailPage'
import ListPage from './pages/ListPage'

function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 text-center">
      <h1 className="mb-2 text-2xl font-bold">Không tìm thấy trang</h1>
      <Link to="/" className="font-medium text-brand-dark underline">
        ← Về danh sách
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<ListPage />} />
          <Route path="/item/:id" element={<DetailPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="mx-auto max-w-7xl px-4 py-8 text-sm text-slate-600">
        Dữ liệu thời tiết:{' '}
        <a href="https://open-meteo.com/" className="underline" target="_blank" rel="noreferrer">
          Open-Meteo.com
        </a>
      </footer>
    </>
  )
}
