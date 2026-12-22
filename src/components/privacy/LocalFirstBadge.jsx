import {Link} from 'react-router-dom'
import {LockKeyhole} from 'lucide-react'
import {usePolicy} from '@/components/spine/Widgets'
export default function LocalFirstBadge(){
 const {open,p}=usePolicy()
 return <Link to="/privacy" className="s-status"><LockKeyhole size={16}/>{p.lockdown?'Locked':'Local-first · '+open.length+' channels open'}</Link>
}
