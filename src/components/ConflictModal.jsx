import React, { useState } from 'react';

export default function ConflictModal({ isOpen, localOp, serverItem, onUseLocal, onUseServer, onMerge, onCancel }) {
    const [merged, setMerged] = useState(localOp?.action?.payload || {});

    if (!isOpen) return null;

    const local = localOp?.action?.payload || {};

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000 }}>
            <div className="card" style={{ width: 640, maxWidth: '95%' }}>
                <h3>Conflict detected</h3>
                <p style={{ color: 'var(--text-secondary)' }}>The server has a different version of this item. Choose how to resolve.</p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                    <div>
                        <h4>Local</h4>
                        <pre style={{ background: 'var(--bg-app)', padding: '0.5rem', borderRadius: 6 }}>{JSON.stringify(local, null, 2)}</pre>
                        <button className="btn-primary" onClick={() => onUseLocal && onUseLocal(local)} style={{ marginTop: '0.5rem' }}>Use Local</button>
                    </div>

                    <div>
                        <h4>Server</h4>
                        <pre style={{ background: 'var(--bg-app)', padding: '0.5rem', borderRadius: 6 }}>{JSON.stringify(serverItem, null, 2)}</pre>
                        <button className="btn-primary" onClick={() => onUseServer && onUseServer(serverItem)} style={{ marginTop: '0.5rem' }}>Use Server</button>
                    </div>
                </div>

                <div style={{ marginTop: '1rem' }}>
                    <h4>Merge (choose fields)</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                        <input value={merged.name || ''} onChange={e => setMerged(m => ({ ...m, name: e.target.value }))} placeholder="Name" />
                        <input value={merged.category || ''} onChange={e => setMerged(m => ({ ...m, category: e.target.value }))} placeholder="Category" />
                        <input value={merged.price || 0} type="number" onChange={e => setMerged(m => ({ ...m, price: parseFloat(e.target.value) || 0 }))} placeholder="Price" />
                        <input value={merged.quantity || 0} type="number" onChange={e => setMerged(m => ({ ...m, quantity: parseInt(e.target.value) || 0 }))} placeholder="Quantity" />
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
                        <button onClick={() => onMerge && onMerge(merged)}>Apply Merge</button>
                        <button onClick={onCancel} style={{ background: 'transparent', border: '1px solid var(--border-color)' }}>Cancel</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
