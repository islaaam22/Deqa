import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { WhatsAppButton } from './WhatsAppButton'
export function Layout() {
  return (<><Header /><main id="main" className="min-h-[60vh]"><Outlet /></main><Footer /><WhatsAppButton /></>)
}
