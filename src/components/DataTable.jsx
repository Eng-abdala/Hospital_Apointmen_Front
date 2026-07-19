import React from 'react';

const DataTable = ({
  headers,
  items,
  loading,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  actions,
  noDataMessage = 'No records found.'
}) => {
  return (
    <div>
      {onSearchChange !== undefined && (
        <input
          type="text"
          placeholder={searchPlaceholder || 'Search…'}
          className="w-full max-w-sm border rounded-lg px-4 py-2 mb-6 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          value={searchValue}
          onChange={e => onSearchChange(e.target.value)}
        />
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading…</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-gray-400">{noDataMessage}</div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                {headers.map((h, i) => (
                  <th key={i} className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {h.label}
                  </th>
                ))}
                {actions && <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {items.map((item, rowIndex) => (
                <tr key={item.id || item.doctorId || item.patientId || rowIndex} className="hover:bg-gray-50 transition">
                  {headers.map((h, colIndex) => (
                    <td key={colIndex} className="px-6 py-4 text-gray-700">
                      {h.render ? h.render(item) : (item[h.key] !== undefined && item[h.key] !== null ? String(item[h.key]) : '—')}
                    </td>
                  ))}
                  {actions && (
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      {actions(item)}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default DataTable;
