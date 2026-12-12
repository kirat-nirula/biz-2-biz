/**
 * Export data as CSV file download
 * @param {Array<Object>} data - Array of objects to export
 * @param {Array<{key: string, label: string}>} columns - Column definitions
 * @param {string} filename - File name without extension
 */
export const exportToCSV = (data, columns, filename = 'export') => {
  if (!data || data.length === 0) return;

  // Header row
  const header = columns.map(col => `"${col.label}"`).join(',');

  // Data rows (with CSV formula-injection neutralization)
  const sanitizeCsvCell = (raw) => {
    let value = raw === null || raw === undefined ? '' : String(raw);
    if (/^[\s]*[=+\-@\t\r]/.test(value)) {
      value = `'${value}`;
    }
    return value.replace(/"/g, '""');
  };

  const rows = data.map(row =>
    columns.map(col => `"${sanitizeCsvCell(row[col.key])}"`).join(',')
  );

  const csvContent = [header, ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Format currency for display
 */
export const formatCurrency = (amount, symbol = '₹') => {
  if (amount === null || amount === undefined) return '-';
  return `${symbol}${Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

/**
 * Format relative time
 */
export const timeAgo = (dateString) => {
  const now = new Date();
  const past = new Date(dateString);
  const diffMs = now - past;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHrs = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHrs < 24) return `${diffHrs} hr${diffHrs > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  return past.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

/**
 * Format date for display
 */
export const formatDate = (dateString) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};
