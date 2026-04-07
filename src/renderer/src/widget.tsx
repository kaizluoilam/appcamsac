import './assets/main.css'

import { createRoot } from 'react-dom/client'
import BatteryWidget from './components/BatteryWidget'

createRoot(document.getElementById('widget-root')!).render(<BatteryWidget />)
