// Stat Card
export const StatCard = ({ title, value, icon: Icon, color = 'blue', subtitle, trend }) => {
  const colors = {
    blue: { bg: 'bg-blue-50', icon: 'text-blue-600', border: 'border-blue-100', gradient: 'from-blue-500 to-blue-600' },
    green: { bg: 'bg-emerald-50', icon: 'text-emerald-600', border: 'border-emerald-100', gradient: 'from-emerald-500 to-emerald-600' },
    red: { bg: 'bg-red-50', icon: 'text-red-600', border: 'border-red-100', gradient: 'from-red-500 to-red-600' },
    purple: { bg: 'bg-purple-50', icon: 'text-purple-600', border: 'border-purple-100', gradient: 'from-purple-500 to-purple-600' },
    amber: { bg: 'bg-amber-50', icon: 'text-amber-600', border: 'border-amber-100', gradient: 'from-amber-500 to-amber-600' },
  }
  const c = colors[color] || colors.blue

  return (
    <div className={`bg-white rounded-2xl shadow-sm border ${c.border} p-5 flex items-center gap-4`}>
      <div className={`w-12 h-12 ${c.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
        <Icon className={`text-2xl ${c.icon}`} />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value ?? '—'}</p>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}

// Loading Spinner
export const Spinner = ({ size = 'md' }) => {
  const sizes = { sm: 'w-4 h-4 border-2', md: 'w-8 h-8 border-4', lg: 'w-12 h-12 border-4' }
  return <div className={`${sizes[size]} border-primary-500 border-t-transparent rounded-full animate-spin`} />
}

// Page Loader
export const PageLoader = () => (
  <div className="flex items-center justify-center min-h-64">
    <Spinner size="md" />
  </div>
)

// Empty State
export const EmptyState = ({ icon: Icon, title, message, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
      <Icon className="text-3xl text-gray-400" />
    </div>
    <h3 className="text-lg font-semibold text-gray-700">{title}</h3>
    <p className="text-gray-400 text-sm mt-1 max-w-xs">{message}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
)

// Modal
export const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null
  const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-white rounded-2xl shadow-2xl w-full ${sizes[size]} max-h-[90vh] overflow-hidden flex flex-col`}>
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  )
}

// Confirm Dialog
export const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Delete', loading }) => {
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center mb-4 mx-auto">
          <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 text-center">{title}</h3>
        <p className="text-gray-500 text-sm text-center mt-2">{message}</p>
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 btn-secondary justify-center">Cancel</button>
          <button onClick={onConfirm} disabled={loading}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium px-4 py-2 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Spinner size="sm" /> : null}{confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}

// Status Badge
export const StatusBadge = ({ status }) => {
  const map = {
    active: 'badge-green', inactive: 'badge-gray', pending: 'badge-yellow',
    paid: 'badge-green', overdue: 'badge-red', in_progress: 'badge-blue',
    resolved: 'badge-green', rejected: 'badge-red', closed: 'badge-gray',
    available: 'badge-green', occupied: 'badge-red', maintenance: 'badge-yellow',
    present: 'badge-green', absent: 'badge-red', late: 'badge-yellow', leave: 'badge-blue',
    waived: 'badge-purple', vacated: 'badge-gray', transferred: 'badge-purple',
    graduated: 'badge-blue', suspended: 'badge-red', reserved: 'badge-purple',
  }
  return <span className={`badge ${map[status] || 'badge-gray'} capitalize`}>{status?.replace('_', ' ')}</span>
}

// Pagination
export const Pagination = ({ page, pages, onPageChange }) => {
  if (pages <= 1) return null
  return (
    <div className="flex items-center gap-2">
      <button onClick={() => onPageChange(page - 1)} disabled={page === 1}
        className="px-3 py-1.5 rounded-lg text-sm border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">
        ← Prev
      </button>
      <span className="text-sm text-gray-600">{page} / {pages}</span>
      <button onClick={() => onPageChange(page + 1)} disabled={page === pages}
        className="px-3 py-1.5 rounded-lg text-sm border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">
        Next →
      </button>
    </div>
  )
}

// Search Input
export const SearchInput = ({ value, onChange, placeholder = 'Search...' }) => (
  <div className="relative">
    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
    <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      className="pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-full bg-white" />
  </div>
)
