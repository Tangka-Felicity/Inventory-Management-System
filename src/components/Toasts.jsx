import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastsContext = createContext(null);

export function ToastsProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'info', duration = 10000) => {
        const id = Date.now() + Math.random();
        const toast = { id, message, type };
        setToasts([toast]);
        if (duration > 0) setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), duration);
        return id;
    }, []);

    const removeToast = useCallback((id) => setToasts(t => t.filter(x => x.id !== id)), []);

    return (
        <ToastsContext.Provider value={{ addToast, removeToast }}>
            {children}
            <div style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {toasts.map(t => (
                    <div key={t.id} style={{ position: 'relative', minWidth: 240, background: 'rgba(20,20,20,0.95)', color: 'white', padding: '0.6rem 0.8rem', borderRadius: 8, boxShadow: '0 6px 18px rgba(0,0,0,0.4)', borderLeft: `4px solid ${t.type === 'success' ? '#10b981' : t.type === 'danger' ? '#ef4444' : t.type === 'warning' ? '#f59e0b' : '#2563eb'}` }}>
                        <button
                            onClick={() => removeToast(t.id)}
                            style={{ position: 'absolute', top: 4, right: 4, background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '1.2rem', padding: '0 4px' }}
                            title="Dismiss"
                        >
                            &times;
                        </button>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600, opacity: 0.8 }}>{t.type.toUpperCase()}</div>
                        <div style={{ fontSize: '0.9rem', marginTop: 4, paddingRight: '1.5rem' }}>{t.message}</div>
                    </div>
                ))}
            </div>
        </ToastsContext.Provider>
    );
}

export function useToasts() {
    const ctx = useContext(ToastsContext);
    if (!ctx) throw new Error('useToasts must be used within ToastsProvider');
    return ctx;
}

export default ToastsProvider;
