import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { api } from './lib/api'
import './index.css'

async function start() {
  if (import.meta.env.VITE_DEMO === 'true') {
    const { demoAdapter } = await import('./lib/demo')
    api.defaults.adapter = demoAdapter
  }
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
}

void start()
