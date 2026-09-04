import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import './i18n/config'
import { AuthProvider } from './hooks/useAuth'
import { OfflineIndicator } from './components/OfflineIndicator'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
      <OfflineIndicator />
    </AuthProvider>
  </React.StrictMode>,
)

