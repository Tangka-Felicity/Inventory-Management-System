import { useState, useEffect } from 'react'
import { Package, LayoutDashboard, History, PlusCircle, Sun, Moon } from 'lucide-react'
import Analytics from './components/Analytics'
import { useToasts } from './components/Toasts'
import ConfirmModal from './components/ConfirmModal'
import ConflictModal from './components/ConflictModal'
import useSync from './hooks/useSync'
import Dashboard from './components/Dashboard'
import InventoryTable from './components/InventoryTable'
import TransactionModal from './components/TransactionModal'
import HistoryLog from './components/HistoryLog'
import { useLocalStorage } from './hooks/useLocalStorage'
import DataTransfer from './components/DataTransfer'

function App() {
    const [items, setItems] = useLocalStorage('inventory_items', [
        { id: 1, name: 'Laptop', category: 'Electronics', quantity: 15, borrowed: 2, price: 1200, currency: 'FCFA', loans: [] },
        { id: 2, name: 'Office Chair', category: 'Furniture', quantity: 8, borrowed: 0, price: 350, currency: 'FCFA', loans: [] },
        { id: 3, name: 'Monitor', category: 'Electronics', quantity: 20, borrowed: 5, price: 400, currency: 'FCFA', loans: [] },
    ]);

    const [history, setHistory] = useLocalStorage('inventory_history', []);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState('buy'); // buy, sell, borrow, return
    const [selectedItem, setSelectedItem] = useState(null);
    const [showAnalytics, setShowAnalytics] = useState(false);

    const [theme, setTheme] = useLocalStorage('theme', 'dark');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme || 'dark');
    }, [theme]);

    const { addToast } = useToasts();
    const [pendingConflict, setPendingConflict] = useState(null);

    const { isOnline, pending: pendingSync, enqueue, processNow, removeById } = useSync({
        onStart: () => {
            addToast('Sync started...', 'info');
        },
        onProcess: async () => {
            addToast('Sync completed', 'success');
        },
        onConflict: (op, serverItem) => {
            // notify app about conflict so UI can prompt
            setPendingConflict({ op, serverItem });
            addToast('Conflict detected during sync', 'warning');
        }
    });

    const [pendingClear, setPendingClear] = useState(null);

    const handleTransaction = (item, type) => {
        setSelectedItem(item);
        setModalType(type);
        setIsModalOpen(true);
    };

    const handleEditItem = (item) => {
        setSelectedItem(item);
        setModalType('edit');
        setIsModalOpen(true);
    };

    const handleAddItem = () => {
        setSelectedItem(null);
        setModalType('add');
        setIsModalOpen(true);
    };

    const confirmTransaction = (payload) => {
        const timestamp = new Date().toISOString();

        if (payload.type === 'add') {
            const newItem = {
                id: Date.now(),
                name: payload.name,
                category: payload.category || 'General',
                quantity: payload.quantity || 0,
                borrowed: 0,
                price: payload.price || 0,
                currency: payload.currency || 'FCFA',
                loans: []
            };
            setItems(current => [...current, newItem]);
            addToast(`Added item "${newItem.name}"`, 'success');
            setHistory(current => [...current, {
                id: Date.now() + 1,
                type: 'add',
                itemId: newItem.id,
                itemName: newItem.name,
                quantity: newItem.quantity,
                date: timestamp,
                notes: 'Item created'
            }]);
            // enqueue sync operation
            enqueue({ action: { type: 'add', payload: newItem } });
            return;
        }

        // edit item
        if (payload.type === 'edit') {
            setItems(current => current.map(i => i.id === payload.itemId ? { ...i, name: payload.name, category: payload.category, price: payload.price, quantity: payload.quantity } : i));
            setHistory(current => [...current, { id: Date.now(), type: 'edit', itemId: payload.itemId, itemName: payload.name, quantity: payload.quantity, date: timestamp, notes: 'Item edited' }]);
            addToast(`Updated ${payload.name}`, 'success');
            enqueue({ action: { type: 'edit', payload } });
            return;
        }

        const { type, itemId, quantity, notes } = payload;

        setItems(currentItems => currentItems.map(item => {
            if (item.id === itemId) {
                let newQuantity = item.quantity || 0;
                let newBorrowed = item.borrowed || 0;
                const updated = { ...item };

                if (type === 'buy') newQuantity += quantity;
                if (type === 'sell') newQuantity -= quantity;
                if (type === 'borrow') newBorrowed += quantity;
                if (type === 'return') newBorrowed -= quantity;

                updated.quantity = newQuantity;
                updated.borrowed = newBorrowed;

                // handle borrow loan details
                if (type === 'borrow') {
                    const loan = {
                        id: Date.now(),
                        borrowerName: payload.borrowerName || 'Unknown',
                        dateBorrowed: payload.dateBorrowed || timestamp,
                        quantity: quantity,
                        debt: payload.debt || 0,
                        paid: false
                    };
                    updated.loans = [...(updated.loans || []), loan];
                    addToast(`Borrow recorded: ${loan.borrowerName} — ${loan.debt} ${updated.currency || 'FCFA'}`, 'info');
                }

                return updated;
            }
            return item;
        }));

        const item = items.find(i => i.id === itemId);
        setHistory(current => [...current, {
            id: Date.now(),
            type,
            itemId,
            itemName: item ? item.name : 'Unknown Item',
            quantity,
            date: timestamp,
            notes: type === 'borrow' ? `${payload.borrowerName || ''} ${payload.debt ? `- Debt: ${payload.debt}` : ''} ${notes || ''}` : notes
        }]);

        // show success toast for buy/sell/return
        if (type === 'buy') addToast(`Bought ${quantity} of ${item?.name || 'item'}`, 'success');
        if (type === 'sell') addToast(`Sold ${quantity} of ${item?.name || 'item'}`, 'success');
        if (type === 'return') addToast(`Returned ${quantity} of ${item?.name || 'item'}`, 'success');

        // enqueue sync operation
        enqueue({ action: { type, payload } });

        // Check for low stock and alert
        setTimeout(() => {
            const current = (window.localStorage.getItem('inventory_items')) ? JSON.parse(window.localStorage.getItem('inventory_items')) : items;
            (current || []).forEach(it => {
                if ((it.quantity || 0) < 5) {
                    addToast(`Low stock: ${it.name} (${it.quantity})`, 'warning');
                }
            });
        }, 250);
    };

    const handleDeleteTransaction = (transactionId) => {
        const transaction = history.find(h => h.id === transactionId);
        if (!transaction) return;

        // Revert stock changes
        setItems(currentItems => currentItems.map(item => {
            if (item.id === transaction.itemId) {
                const updated = { ...item };
                const { type, quantity } = transaction;

                if (type === 'buy') updated.quantity -= quantity;
                if (type === 'sell') updated.quantity += quantity;
                if (type === 'borrow') {
                    updated.borrowed -= quantity;
                    // Also try to find and remove the loan in items.loans if possible
                }
                if (type === 'return') updated.borrowed += quantity;

                return updated;
            }
            return item;
        }));

        setHistory(current => current.filter(h => h.id !== transactionId));
        addToast(`Transaction for "${transaction.itemName}" deleted`, 'info');
        enqueue({ action: { type: 'delete_transaction', payload: { transactionId } } });
    };

    const handleClearLoan = (itemId, loanId) => {
        setItems(currentItems => currentItems.map(item => {
            if (item.id !== itemId) return item;
            const updated = { ...item };
            updated.loans = (updated.loans || []).map(l => l.id === loanId ? { ...l, paid: true } : l);
            return updated;
        }));
        addToast('Debt cleared', 'success');
    };

    const handleRequestClearLoan = (itemId, loanId, loan) => {
        setPendingClear({ itemId, loanId, loan });
    };

    const handleConfirmClear = () => {
        if (!pendingClear) return;
        handleClearLoan(pendingClear.itemId, pendingClear.loanId);
        setPendingClear(null);
    };

    const handleCancelClear = () => setPendingClear(null);

    const handleUseServer = (serverItem) => {
        // apply server item to local store
        setItems(current => current.map(i => i.id === serverItem.id ? { ...serverItem } : i));
        // remove the conflicting op from outbox (best-effort)
        if (pendingConflict && pendingConflict.op && pendingConflict.op.id) removeById(pendingConflict.op.id);
        setPendingConflict(null);
        addToast('Server version applied locally', 'info');
    };

    const handleUseLocal = async (localPayload) => {
        // re-send local payload forcing server to accept
        try {
            await fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(pendingConflict.op) });
            // remove from outbox
            if (pendingConflict.op && pendingConflict.op.id) removeById(pendingConflict.op.id);
            setPendingConflict(null);
            addToast('Local version pushed to server', 'success');
        } catch (e) {
            addToast('Failed to push local version', 'danger');
        }
    };

    const handleMerge = async (merged) => {
        if (!pendingConflict) return;
        const op = pendingConflict.op;
        // replace payload with merged and send
        const newOp = { ...op, action: { ...op.action, payload: { ...op.action.payload, ...merged } } };
        try {
            await fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newOp) });
            removeById(op.id);
            setPendingConflict(null);
            addToast('Merged changes synced', 'success');
        } catch (e) {
            addToast('Merge sync failed', 'danger');
        }
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '1280px', margin: '0 auto' }}>
            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="flex-center" style={{ gap: '0.75rem' }}>
                    <div style={{ background: 'var(--primary)', padding: '0.5rem', borderRadius: '8px', display: 'flex' }}>
                        <Package color="white" size={24} />
                    </div>
                    <h1>Inventory</h1>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.25rem 0.5rem', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                        <span style={{ width: 10, height: 10, borderRadius: 99, background: isOnline ? 'var(--success)' : 'var(--danger)', display: 'inline-block' }} />
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{isOnline ? 'Online' : 'Offline'}</span>
                        {pendingSync > 0 && <span style={{ marginLeft: 8, background: 'var(--warning)', color: 'black', padding: '0.15rem 0.5rem', borderRadius: 6, fontSize: '0.8rem' }}>{pendingSync} pending</span>}
                    </div>

                    <button onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} title="Toggle theme" style={{ background: 'transparent', border: '1px solid var(--border-color)', padding: '0.5rem', borderRadius: '8px' }}>
                        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                    </button>

                    <button onClick={() => processNow()} title="Sync now" style={{ background: 'transparent', border: '1px solid var(--border-color)', padding: '0.5rem', borderRadius: '8px' }}>
                        Sync now
                    </button>

                    <button className="btn-primary flex-center" style={{ gap: '0.5rem' }} onClick={() => setShowAnalytics(s => !s)}>
                        <LayoutDashboard size={16} />
                        Analytics
                    </button>

                    <DataTransfer />

                    <button className="btn-primary flex-center" style={{ gap: '0.5rem' }} onClick={handleAddItem}>
                        <PlusCircle size={18} />
                        Add Item
                    </button>
                </div>
            </header>

            <Dashboard items={items} />

            {showAnalytics && <Analytics items={items} history={history} />}

            <InventoryTable items={items} onTransaction={handleTransaction} onRequestClearLoan={handleRequestClearLoan} onEdit={handleEditItem} />

            <div style={{ marginTop: '2rem' }}>
                <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <History size={20} /> Activity Log
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>View Day:</label>
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            style={{ padding: '0.4rem', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-app)', color: 'white' }}
                        />
                    </div>
                </div>
                <HistoryLog
                    onDelete={handleDeleteTransaction}
                    history={history.filter(h => {
                        try {
                            if (!h.date) return false;
                            const d = new Date(h.date).toISOString().split('T')[0];
                            return d === selectedDate;
                        } catch (e) {
                            console.error('Invalid date in history:', h);
                            return false;
                        }
                    })}
                />
            </div>

            <TransactionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                item={selectedItem}
                type={modalType}
                onConfirm={confirmTransaction}
            />

            <ConfirmModal isOpen={!!pendingClear} title="Clear Debt" message={pendingClear ? `Clear debt for ${pendingClear.loan.borrowerName}?` : ''} onConfirm={handleConfirmClear} onCancel={handleCancelClear} />

            {pendingConflict && (
                <ConflictModal
                    isOpen={!!pendingConflict}
                    op={pendingConflict.op}
                    serverItem={pendingConflict.serverItem}
                    onUseServer={handleUseServer}
                    onUseLocal={handleUseLocal}
                    onMerge={handleMerge}
                />
            )}
        </div>
    )
}

export default App
