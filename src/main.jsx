import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { ToastsProvider } from './components/Toasts'
import { registerSW } from 'virtual:pwa-register'

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <ToastsProvider>
            <App />
        </ToastsProvider>
    </React.StrictMode>,
)

registerSW({ immediate: true })
