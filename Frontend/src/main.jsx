import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx' // Il importe ton App
import './index.css'

// Il cherche la balise <div id="root"> dans ton HTML et y injecte l'App
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)