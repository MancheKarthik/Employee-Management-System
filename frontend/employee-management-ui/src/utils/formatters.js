const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function formatCurrency(amount) {
  return amount == null ? '-' : currencyFormatter.format(amount)
}

// The API sends dates like "1990-04-12". Building the Date from its parts avoids time-zone shifts.
function parseDateOnly(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function formatDate(value) {
  if (!value) return '-'
  const date = value.length === 10 ? parseDateOnly(value) : new Date(value)
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

// CreatedAt values arrive in UTC (ending in "Z"); the browser shows them in the user's local time.
export function formatDateTime(value) {
  if (!value) return '-'
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Whole years between a "yyyy-MM-dd" date and today (used for age and years of service). */
export function yearsSince(value) {
  if (!value) return null
  const start = parseDateOnly(value)
  const today = new Date()
  let years = today.getFullYear() - start.getFullYear()
  const anniversaryPassed =
    today.getMonth() > start.getMonth() ||
    (today.getMonth() === start.getMonth() && today.getDate() >= start.getDate())
  if (!anniversaryPassed) years -= 1
  return years
}

export function getInitials(firstName = '', lastName = '') {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

/** Today's date as "yyyy-MM-dd" in local time (the format used by <input type="date">). */
export function todayIsoDate() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}
