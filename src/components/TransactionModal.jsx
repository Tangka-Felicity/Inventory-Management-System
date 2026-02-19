import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';

export default function TransactionModal({ isOpen, onClose, item, type, onConfirm }) {
    const [quantity, setQuantity] = useState(1);
    const [notes, setNotes] = useState('');
    const [error, setError] = useState('');

    // Fields for add / borrow
    const [name, setName] = useState('');
    const [category, setCategory] = useState('General');
    const [price, setPrice] = useState(0);
    const [currency] = useState('FCFA');

    const [borrowerName, setBorrowerName] = useState('');
    const [dateBorrowed, setDateBorrowed] = useState('');
    const [debt, setDebt] = useState(0);

    useEffect(() => {
        if (isOpen) {
            setQuantity(item?.quantity ?? (type === 'add' ? 0 : 1));
            setNotes('');
            setError('');
            setName(item?.name || '');
            setCategory(item?.category || 'General');
            setPrice(item?.price || 0);
            setBorrowerName('');
            setDateBorrowed('');
            setDebt(0);
        }
    }, [isOpen, item]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();

        if (type === 'add' || type === 'edit') {
            if (!name.trim()) {
                setError('Item name is required');
                return;
            }
            if (quantity < 0) {
                setError('Quantity cannot be negative');
                return;
            }
            const payload = {
                type: type === 'add' ? 'add' : 'edit',
                itemId: item?.id,
                name: name.trim(),
                category: category.trim() || 'General',
                price: parseFloat(price) || 0,
                currency,
                quantity: parseInt(quantity) || 0
            };
            onConfirm(payload);
            onClose();
            return;
        }

        const qty = parseInt(quantity);
        if (isNaN(qty) || qty <= 0) {
            setError('Valid quantity greater than 0 is required');
            return;
        }

        // Strict validation for sell/borrow
        if (type === 'sell' || type === 'borrow') {
            const available = (item.quantity || 0) - (item.borrowed || 0);
            if (qty > available) {
                setError(`Insufficient stock. Available: ${available}, Requested: ${qty}`);
                return;
            }
        }

        if (type === 'borrow' && !borrowerName.trim()) {
            setError('Borrower name is required');
            return;
        }

        const payload = { type, itemId: item.id, quantity: qty, notes };

        if (type === 'borrow') {
            payload.borrowerName = borrowerName.trim();
            payload.dateBorrowed = dateBorrowed || new Date().toISOString();
            payload.debt = parseFloat(debt) || 0;
        }

        onConfirm(payload);
        onClose();
    };

    const titleMap = {
        buy: 'Add Stock / Buy',
        sell: 'Remove Stock / Sell',
        borrow: 'Borrow Item',
        return: 'Return Item',
        add: 'Add New Item',
        edit: 'Edit Item'
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(5px)', zIndex: 1000 }}>
            <div className="card" style={{ width: '460px', maxWidth: '95%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h3>{titleMap[type]}{item?.name ? ` - ${item.name}` : ''}</h3>
                    <button onClick={onClose} style={{ background: 'transparent', padding: '0.5rem' }}>
                        <X size={20} color="var(--text-secondary)" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {(type === 'add' || type === 'edit') ? (
                        <>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Item Name</label>
                                <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. HP Laptop" style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-app)', color: 'white' }} />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Category</label>
                                <input value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g. Electronics" style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-app)', color: 'white' }} />
                            </div>

                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Price ({currency})</label>
                                    <input type="number" value={price} onChange={e => setPrice(e.target.value)} min="0" style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-app)', color: 'white' }} />
                                </div>
                                <div style={{ width: '140px' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Initial Qty</label>
                                    <input type="number" min="0" value={quantity} onChange={e => setQuantity(e.target.value)} style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-app)', color: 'white' }} />
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Quantity</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={quantity}
                                    onChange={e => setQuantity(e.target.value)}
                                    style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-app)', color: 'white', boxSizing: 'border-box' }}
                                />
                            </div>

                            {type === 'borrow' && (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Borrower Name</label>
                                        <input value={borrowerName} onChange={e => setBorrowerName(e.target.value)} placeholder="Client name" style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-app)', color: 'white' }} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Date Borrowed</label>
                                        <input type="date" value={dateBorrowed} onChange={e => setDateBorrowed(e.target.value)} style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-app)', color: 'white' }} />
                                    </div>
                                    <div style={{ gridColumn: '1 / -1' }}>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Debt Amount ({currency})</label>
                                        <input type="number" min="0" value={debt} onChange={e => setDebt(e.target.value)} style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-app)', color: 'white' }} />
                                    </div>
                                </div>
                            )}

                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Notes (Optional)</label>
                                <textarea
                                    value={notes}
                                    onChange={e => setNotes(e.target.value)}
                                    rows="3"
                                    style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-app)', color: 'white', boxSizing: 'border-box', fontFamily: 'inherit' }}
                                />
                            </div>
                        </>
                    )}

                    {error && <p style={{ color: 'var(--danger)', fontSize: '0.9rem' }}>{error}</p>}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                        <button type="button" onClick={onClose} style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>Cancel</button>
                        <button type="submit" className="btn-primary flex-center" style={{ gap: '0.5rem' }}>
                            <Save size={18} />
                            Confirm
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
