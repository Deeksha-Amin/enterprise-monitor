/**
 * Formats ISO date string or raw database UTC timestamp into clean local time.
 * Automatically handles UTC -> Local Timezone conversion (e.g. UTC 02:34 -> IST 08:04 AM).
 */
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  try {
    let s = String(dateString).trim()
    if (!s || s.toLowerCase() === 'none' || s.toLowerCase() === 'null') return 'N/A'

    // Compact date format like backup_20260725_080357
    const matchCompact = s.match(/(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})(\d{2})/)
    if (matchCompact) {
      const [_, y, m, d, hh, mm, ss] = matchCompact
      s = `${y}-${m}-${d}T${hh}:${mm}:${ss}Z`
    }

    // Replace space with T
    if (s.includes(' ') && !s.includes('T')) {
      s = s.replace(' ', 'T')
    }

    // If string has no timezone offset (e.g. "2026-07-25T02:34:29"), treat as UTC by appending 'Z'
    if (!s.endsWith('Z') && !s.includes('+') && !s.includes('-', 10)) {
      s += 'Z'
    }

    let dateObj = new Date(s)
    if (isNaN(dateObj.getTime())) {
      dateObj = new Date(String(dateString))
    }

    if (isNaN(dateObj.getTime())) {
      return String(dateString)
    }

    return dateObj.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
  } catch (e) {
    return String(dateString)
  }
}
