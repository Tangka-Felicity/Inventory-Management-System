import React, { useRef } from 'react';
import { useToasts } from './Toasts';
import { useLocalStorage } from '../hooks/useLocalStorage';

export default function DataTransfer() {
    const { addToast } = useToasts();
    const [items, setItems] = useLocalStorage('inventory_items', []);
    const [history, setHistory] = useLocalStorage('inventory_history', []);
    const fileRef = useRef(null);

    const handleExport = () => {
        const payload = { items, history, exportedAt: new Date().toISOString() };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `inventory-export-${new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        addToast('Exported inventory data', 'success');
    };

    const handleFile = async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
            const text = await f.text();
            const obj = JSON.parse(text);
            if (!obj.items && !obj.history) {
                addToast('Invalid import file', 'danger');
                return;
            }
            const keep = window.confirm('Replace existing data with imported data? Cancel will merge.');
            if (keep) {
                if (obj.items) setItems(obj.items);
                if (obj.history) setHistory(obj.history);
                addToast('Imported and replaced data', 'success');
            } else {
                // merge: simple concat and dedupe by id
                if (obj.items) {
                    const existingIds = new Set(items.map(i => i.id));
                    const merged = [...items, ...obj.items.filter(i => !existingIds.has(i.id))];
                    setItems(merged);
                }
                if (obj.history) {
                    const existingH = new Set(history.map(h => h.id));
                    const mergedH = [...history, ...obj.history.filter(h => !existingH.has(h.id))];
                    setHistory(mergedH);
                }
                addToast('Imported and merged data', 'success');
            }
        } catch (err) {
            console.error(err);
            addToast('Failed to import file', 'danger');
        } finally {
            e.target.value = null;
        }
    };

    return (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button onClick={handleExport} style={{ padding: '0.5rem', borderRadius: 8, border: '1px solid var(--border-color)', background: 'transparent' }}>Export</button>
            <input ref={fileRef} type="file" accept="application/json" style={{ display: 'none' }} onChange={handleFile} />
            <button onClick={() => fileRef.current && fileRef.current.click()} style={{ padding: '0.5rem', borderRadius: 8, border: '1px solid var(--border-color)', background: 'transparent' }}>Import</button>
        </div>
    );
}
