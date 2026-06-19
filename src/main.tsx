import React from 'react';
import ReactDOM from 'react-dom/client';
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import App from './App';
import './index.css';

ChartJS.register(LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
