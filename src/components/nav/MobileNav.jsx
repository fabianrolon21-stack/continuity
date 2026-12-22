import { Link } from 'react-router-dom'
import { MessageCircle, Sparkles, BookOpen, FlaskConical, Map } from 'lucide-react'
import { TABS, resolveActiveTab } from '@/lib/bison/sanctuary/tabCoalescer'
import {Glider} from '@/components/spine/Widgets'
const icons={bison:MessageCircle,for_you:Sparkles,lab:FlaskConical,vault:BookOpen}
export default function MobileNav({pathname}){
 const active=resolveActiveTab(pathname)
 return <nav className="s-dock" aria-label="Main"><div>{TABS.map(t=>{
  const Icon=icons[t.id]
  return <Link key={t.id} aria-current={active===t.id?'page':undefined} to={t.route}>
  {active===t.id&&<Glider id="bottomNavPill"/>}<Icon size={18}/><span>{t.label}</span></Link>
 })}<button onClick={()=>window.dispatchEvent(new Event('spine:map'))}><Map size={18}/><span>Map</span></button></div></nav>
}
