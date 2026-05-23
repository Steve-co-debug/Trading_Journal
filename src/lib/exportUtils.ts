import { Trade } from '../types';

export const exportToCSV = (trades: Trade[]) => {
  if (trades.length === 0) {
    alert('No trades to export');
    return;
  }

  const headers = ['Pair', 'Symbol', 'Entry Price', 'Exit Price', 'Quantity', 'Side', 'Status', 'P&L', 'Date'];
  const rows = trades.map(t => [
    t.pair || '',
    t.symbol || '',
    t.entryPrice || 0,
    t.exitPrice || 0,
    t.quantity || 0,
    t.side || '',
    t.status || '',
    t.pnl !== undefined ? t.pnl : (t.amount || 0),
    new Date(t.createdAt).toLocaleDateString()
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `millah_ledger_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
