import React, { useState } from 'react';
import { MoreHorizontal, ArrowUpRight, ArrowDownLeft, UserMinus, DollarSign, Check, Edit3, Trash2 } from 'lucide-react';

export default function InventoryTable({ items, onTransaction, onRequestClearLoan, onEdit, onRequestDelete }) {
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const filteredItems = items.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    const categories = ['All', ...new Set(items.map(i => i.category))];

    // pagination
    const paginated = (() => {
        const start = (page - 1) * pageSize;
        return filteredItems.slice(start, start + pageSize);
    })();

    const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));

    return (
        <div className="card" style={{ overflow: 'hidden', padding: '0' }}>
            <div style={{ padding: '1.5rem', display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                <input
                    type="text"
                    placeholder="Search items..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-app)', color: 'white', flex: 1 }}
                />
                <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    style={{ padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-app)', color: 'white' }}
                >
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>

            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: 'var(--bg-card-hover)', color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                            <th style={{ padding: '1rem 1.5rem' }}>Item Name</th>
                            <th style={{ padding: '1rem 1.5rem' }}>Category</th>
                            <th style={{ padding: '1rem 1.5rem' }}>Stock</th>
                            <th style={{ padding: '1rem 1.5rem' }}>Price</th>
                            <th style={{ padding: '1rem 1.5rem' }}>Status</th>
                            <th style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredItems.length === 0 ? (
                            <tr>
                                <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No items found.</td>
                            </tr>
                        ) : (
                            paginated.map(item => {
                                const available = (parseInt(item.quantity) || 0) - (parseInt(item.borrowed) || 0);
                                return (
                                    <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '1rem 1.5rem', fontWeight: '500' }}>{item.name}</td>
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            <span style={{ background: 'var(--bg-app)', padding: '0.25rem 0.75rem', borderRadius: '99px', fontSize: '0.85rem' }}>{item.category}</span>
                                        </td>
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            <div>{available} Available</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.borrowed || 0} Borrowed</div>
                                            {(item.loans || []).length > 0 && (
                                                <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                                    {(item.loans || []).slice(-3).map(loan => (
                                                        <div key={loan.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'center' }}>
                                                            <div>
                                                                <strong style={{ color: 'white' }}>{loan.borrowerName}</strong> — {new Date(loan.dateBorrowed).toLocaleDateString()} 
                                                            </div>
                                                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                                <span style={{ color: loan.paid ? 'var(--success)' : 'var(--warning)', whiteSpace: 'nowrap' }}>{item.currency || 'FCFA'} {loan.debt}</span>
                                                                {!loan.paid && (
                                                                    <button title="Clear Debt" onClick={() => onRequestClearLoan && onRequestClearLoan(item.id, loan.id, loan)} style={{ background: 'transparent', border: 'none', color: 'var(--success)' }}>
                                                                        <Check size={14} />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </td>
                                        <td style={{ padding: '1rem 1.5rem' }}>{item.currency || 'FCFA'} {item.price}</td>
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            {available > 0 ? (
                                                <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>In Stock</span>
                                            ) : (
                                                <span style={{ color: 'var(--danger)' }}>Out of Stock</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                                <button title="Sell/Remove" onClick={() => onTransaction(item, 'sell')} style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '0.4rem' }}>
                                                    <ArrowUpRight size={18} />
                                                </button>
                                                <button title="Buy/Add" onClick={() => onTransaction(item, 'buy')} style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', padding: '0.4rem' }}>
                                                    <ArrowDownLeft size={18} />
                                                </button>
                                                <button title="Borrow" onClick={() => onTransaction(item, 'borrow')} style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#60a5fa', padding: '0.4rem' }}>
                                                    <UserMinus size={18} />
                                                </button>
                                                <button title="Edit" onClick={() => onEdit && onEdit(item)} style={{ background: 'rgba(99,102,241,0.08)', color: 'var(--primary)', padding: '0.4rem' }}>
                                                    <Edit3 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1.5rem', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Prev</button>
                    <span style={{ color: 'var(--text-secondary)' }}>{page} / {totalPages}</span>
                    <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next</button>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <label style={{ color: 'var(--text-secondary)' }}>Page size</label>
                    <select value={pageSize} onChange={e => { setPageSize(parseInt(e.target.value)); setPage(1); }}>
                        {[5,10,20,50].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                </div>
            </div>
        </div>
    );
}
