import React from 'react';
import { X } from 'lucide-react';

export default function ConfirmModal({ isOpen, title = 'Confirm', message = '', onConfirm, onCancel }) {
    if (!isOpen) return null;
    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
            <div className="card" style={{ width: 420, padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3>{title}</h3>
                    <button onClick={onCancel} style={{ background: 'transparent' }}><X size={18} /></button>
                </div>
                <p style={{ color: 'var(--text-secondary)' }}>{message}</p>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
                    <button onClick={onCancel} style={{ background: 'transparent', border: '1px solid var(--border-color)', padding: '0.5rem 0.75rem' }}>Cancel</button>
                    <button className="btn-primary" onClick={onConfirm}>Confirm</button>
                </div>
            </div>
        </div>
    );
}
