import { Link } from 'react-router-dom'
import { MdArrowBack } from 'react-icons/md'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center text-center p-8">
      <div>
        <div className="text-9xl font-extrabold text-gray-200">404</div>
        <h1 className="text-2xl font-bold text-gray-800 mt-4">Page Not Found</h1>
        <p className="text-gray-500 mt-2">The page you are looking for does not exist.</p>
        <Link to="/" className="inline-flex items-center gap-2 mt-6 bg-primary-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-primary-700 transition-all">
          <MdArrowBack /> Go Home
        </Link>
      </div>
    </div>
  )
}
