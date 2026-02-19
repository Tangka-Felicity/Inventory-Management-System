import React from 'react';
import { Package, AlertCircle } from 'lucide-react';

export default function Dashboard({ items }) {
    const totalItems = items.reduce((acc, item) => acc + parseInt(item.quantity || 0), 0);
    const totalValue = items.reduce((acc, item) => acc + (parseFloat(item.price || 0) * parseInt(item.quantity || 0)), 0);
    const lowStockItems = items.filter(item => item.quantity < 5).length;

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            <div className="card flex-center" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem' }}>
                <div className="flex-center" style={{ width: '100%', justifyContent: 'space-between' }}>
                    <h3 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Total Items</h3>
                    <Package size={20} color="var(--primary)" />
                </div>
                <span style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{totalItems}</span>
            </div>

            <div className="card flex-center" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem' }}>
                <div className="flex-center" style={{ width: '100%', justifyContent: 'space-between' }}>
                    <h3 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Total Value</h3>
                    <div style={{ color: 'var(--success)', fontWeight: 600 }}>FCFA</div>
                </div>
                <span style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>FCFA {totalValue.toLocaleString()}</span>
            </div>

            <div className="card flex-center" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem' }}>
                <div className="flex-center" style={{ width: '100%', justifyContent: 'space-between' }}>
                    <h3 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Low Stock</h3>
                    <AlertCircle size={20} color="var(--warning)" />
                </div>
                <span style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{lowStockItems}</span>
            </div>
        </div>
    );
}
