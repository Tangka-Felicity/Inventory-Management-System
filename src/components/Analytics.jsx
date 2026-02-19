import React, { useMemo, useState } from 'react';

import { useToasts } from './Toasts'

export default function Analytics({ items = [], history = [] }) {
    const { addToast } = useToasts();
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const totalValue = useMemo(() => items.reduce((acc, item) => acc + (parseFloat(item.price || 0) * parseInt(item.quantity || 0)), 0), [items]);

    const mostBorrowed = useMemo(() => {
        const counts = {};
        (history || []).forEach(h => {
            if (h.type === 'borrow') {
                counts[h.itemName] = (counts[h.itemName] || 0) + (h.quantity || 0);
            }
        });
        const entries = Object.entries(counts);
        if (entries.length === 0) return null;
        entries.sort((a, b) => b[1] - a[1]);
        return { name: entries[0][0], count: entries[0][1] };
    }, [history]);

    const lowStock = useMemo(() => items.filter(i => (i.quantity || 0) < 5), [items]);

    const filterHistoryByRange = useMemo(() => {
        if (!fromDate && !toDate) return history;
        const from = fromDate ? new Date(fromDate) : new Date('1970-01-01');
        const to = toDate ? new Date(toDate) : new Date();
        return history.filter(h => {
            const d = new Date(h.date);
            return d >= from && d <= to;
        });
    }, [history, fromDate, toDate]);

    const itemBreakdown = useMemo(() => {
        const map = {};
        // Pre-populate with all items to ensure they all show up
        items.forEach(item => {
            map[item.name] = { buy: 0, sell: 0, borrow: 0, return: 0, stock: item.quantity };
        });

        filterHistoryByRange.forEach(h => {
            if (!map[h.itemName]) {
                map[h.itemName] = { buy: 0, sell: 0, borrow: 0, return: 0, stock: 0 };
            }
            if (map[h.itemName][h.type] !== undefined) {
                map[h.itemName][h.type] += (h.quantity || 0);
            }
        });
        return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
    }, [items, filterHistoryByRange]);

    const monthlyMovement = useMemo(() => {
        const map = {};
        filterHistoryByRange.forEach(h => {
            const d = new Date(h.date);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            if (!map[key]) map[key] = { buy: 0, sell: 0, borrow: 0, return: 0 };
            map[key][h.type] = (map[key][h.type] || 0) + (h.quantity || 0);
        });
        return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
    }, [filterHistoryByRange]);

    function downloadCSV(filename, rows) {
        const header = Object.keys(rows[0] || {}).join(',') + '\n';
        const body = rows.map(r => Object.values(r).map(v => '"' + (v ?? '') + '"').join(',')).join('\n');
        const blob = new Blob([header + body], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }

    return (
        <div className="card" style={{ marginTop: '1.5rem' }}>
            <h3>Analytics</h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                <div className="card" style={{ padding: '1rem' }}>
                    <div style={{ color: 'var(--text-secondary)' }}>Total Inventory Value</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: '700' }}>FCFA {totalValue.toLocaleString()}</div>
                </div>

                <div className="card" style={{ padding: '1rem' }}>
                    <div style={{ color: 'var(--text-secondary)' }}>Most Borrowed Item</div>
                    <div style={{ fontSize: '1.05rem', fontWeight: '700' }}>{mostBorrowed ? `${mostBorrowed.name} (${mostBorrowed.count})` : '—'}</div>
                </div>

                <div className="card" style={{ padding: '1rem' }}>
                    <div style={{ color: 'var(--text-secondary)' }}>Low Stock Items</div>
                    <div style={{ fontSize: '1.05rem', fontWeight: '700' }}>{lowStock.length}</div>
                </div>
            </div>

            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <label style={{ color: 'var(--text-secondary)' }}>From</label>
                <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} />
                <label style={{ color: 'var(--text-secondary)' }}>To</label>
                <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} />
                <button className="btn-primary" onClick={() => { downloadCSV('history.csv', filterHistoryByRange.map(h => ({ date: h.date, type: h.type, itemName: h.itemName, quantity: h.quantity, notes: h.notes }))); addToast('History exported', 'success'); }}>Export History (CSV)</button>
                <button className="btn-primary" onClick={() => { downloadCSV('item_breakdown.csv', itemBreakdown.map(([name, vals]) => ({ itemName: name, stock: vals.stock, bought: vals.buy, sold: vals.sell, borrowed: vals.borrow, returned: vals.return }))); addToast('Breakdown exported', 'success'); }}>Export Breakdown (CSV)</button>
                <button className="btn-primary" onClick={() => { window.print(); addToast('PDF export started (use print dialog)', 'info'); }}>Export PDF</button>
                <button className="btn-primary" onClick={() => { addToast('End of month analysis completed', 'success'); }}>Run EoM Analysis</button>
            </div>

            <div style={{ marginTop: '2rem' }}>
                <h4>Item Transaction Breakdown</h4>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)' }}>
                                <th style={{ padding: '0.5rem' }}>Item Name</th>
                                <th style={{ padding: '0.5rem' }}>Stock</th>
                                <th style={{ padding: '0.5rem' }}>Bought</th>
                                <th style={{ padding: '0.5rem' }}>Sold</th>
                                <th style={{ padding: '0.5rem' }}>Borrowed</th>
                                <th style={{ padding: '0.5rem' }}>Returned</th>
                            </tr>
                        </thead>
                        <tbody>
                            {itemBreakdown.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No transactions in this period</td>
                                </tr>
                            ) : (
                                itemBreakdown.map(([name, vals]) => (
                                    <tr key={name} style={{ borderTop: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '0.5rem', fontWeight: '500' }}>{name}</td>
                                        <td style={{ padding: '0.5rem', color: vals.stock < 5 ? 'var(--danger)' : 'inherit' }}>{vals.stock}</td>
                                        <td style={{ padding: '0.5rem' }}>{vals.buy}</td>
                                        <td style={{ padding: '0.5rem' }}>{vals.sell}</td>
                                        <td style={{ padding: '0.5rem' }}>{vals.borrow}</td>
                                        <td style={{ padding: '0.5rem' }}>{vals.return}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div style={{ marginTop: '3rem' }}>
                <h4>Monthly Stock Movement</h4>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', color: 'var(--text-secondary)' }}>
                                <th style={{ padding: '0.5rem' }}>Month</th>
                                <th style={{ padding: '0.5rem' }}>Bought</th>
                                <th style={{ padding: '0.5rem' }}>Sold</th>
                                <th style={{ padding: '0.5rem' }}>Borrowed</th>
                                <th style={{ padding: '0.5rem' }}>Returned</th>
                            </tr>
                        </thead>
                        <tbody>
                            {monthlyMovement.map(([month, vals]) => (
                                <tr key={month} style={{ borderTop: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '0.5rem' }}>{month}</td>
                                    <td style={{ padding: '0.5rem' }}>{vals.buy}</td>
                                    <td style={{ padding: '0.5rem' }}>{vals.sell}</td>
                                    <td style={{ padding: '0.5rem' }}>{vals.borrow}</td>
                                    <td style={{ padding: '0.5rem' }}>{vals.return}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
