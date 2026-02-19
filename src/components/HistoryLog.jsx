import React from 'react';
import { History, ArrowUpRight, ArrowDownLeft, UserMinus, UserPlus, Trash2 } from 'lucide-react';

export default function HistoryLog({ history, onDelete }) {
    if (!history || history.length === 0) return null;

    const iconMap = {
        buy: <ArrowDownLeft size={16} color="var(--success)" />,
        sell: <ArrowUpRight size={16} color="var(--danger)" />,
        borrow: <UserMinus size={16} color="#60a5fa" />,
        return: <UserPlus size={16} color="#60a5fa" />
    };

    const actionLabel = {
        buy: 'Bought',
        sell: 'Sold',
        borrow: 'Borrowed',
        return: 'Returned'
    };

    return (
        <div className="card" style={{ marginTop: '2rem' }}>
            <div className="flex-center" style={{ justifyContent: 'flex-start', gap: '0.75rem', marginBottom: '1rem' }}>
                <History size={20} color="var(--text-secondary)" />
                <h3>Transaction History</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '300px', overflowY: 'auto' }}>
                {history.slice().reverse().map(entry => (
                    <div key={entry.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', background: 'var(--bg-app)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <div className="flex-center" style={{ gap: '0.75rem' }}>
                            <div style={{ padding: '0.4rem', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}>
                                {iconMap[entry.type]}
                            </div>
                            <div>
                                <div style={{ fontWeight: '500' }}>
                                    {actionLabel[entry.type]} <span style={{ color: 'var(--primary)' }}>{entry.quantity}</span> {entry.itemName}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                    {new Date(entry.date).toLocaleString()}
                                </div>
                            </div>
                        </div>
                        <div className="flex-center" style={{ gap: '0.75rem' }}>
                            {entry.notes && (
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    "{entry.notes}"
                                </div>
                            )}
                            <button
                                onClick={() => { if (window.confirm('Delete this transaction? Stock will be reversed.')) onDelete(entry.id); }}
                                style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.25rem', display: 'flex' }}
                                title="Delete transaction"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
