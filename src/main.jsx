import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { startSync } from './lib/sync'
import { startReminders } from './lib/reminders'
import { isNative } from './lib/native'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

startSync()
startReminders()

// Service worker = offline + installable PWA in the browser.
// The Android app already bundles every file, so it doesn't need one.
if ('serviceWorker' in navigator && !isNative()) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}
