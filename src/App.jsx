import LabHome,{Forge} from '@/components/spine/LabHome'
import Vault from '@/components/spine/Hindsight'
import '@/components/spine/spine.css'
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import Layout from '@/components/Layout';
// Bison lives independently of any screen — the simulation starts at app boot.
import '@/lib/bison/life/bisonSimulation';
import ForYou from '@/pages/ForYou';
import BrainBasement from '@/components/linked/BrainBasement';
import CheckIn from '@/pages/CheckIn';
import Journal from '@/pages/Journal';
import Reflect from '@/pages/Reflect';
import Archives from '@/pages/Archives';
import Insights from '@/pages/Insights';
import Community from '@/pages/Community';
import Settings from '@/pages/Settings';
import DeveloperControlPlane from '@/pages/DeveloperControlPlane';
import TrustDashboard from '@/pages/TrustDashboard';
import VoiceStudio from '@/pages/VoiceStudio';
import Garden from '@/pages/Garden';
import DecisionLab from '@/pages/DecisionLab';
import Games from '@/pages/Games';
import Store from '@/pages/Store';
import Privacy from '@/pages/Privacy';
import Simulation from '@/pages/Simulation';
import BisonWork from '@/pages/BisonWork';
import ContinuityEngine from '@/pages/ContinuityEngine';
import Mirror from '@/pages/Mirror';
import Sanctuary from '@/pages/Sanctuary';
import CompressionBox from '@/pages/CompressionBox';
import Companion from '@/components/linked/Companion';
import '@/lib/bison/runtime/autonomousWorker';
import '@/lib/bison/kernel/boot';

import BisonStudio from '@/pages/BisonStudio';
// Add page imports here

const AuthenticatedApp = () => {
  const { user, isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <Companion key={user?.id || "guest"}><Routes>
      <Route path="/bison-studio" element={<Navigate to="/bison" replace />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/for-you" replace />} />
        <Route path="/for-you" element={<ForYou />} />
        <Route path="/sanctuary" element={<Sanctuary />} />
        <Route path="/grow" element={<Navigate to="/garden" replace />} />
        <Route path="/you" element={<Navigate to="/settings" replace />} />
        <Route path="/bison" element={<BisonStudio />} />
        <Route path="/checkin" element={<CheckIn />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/reflect" element={<Reflect />} />
        <Route path="/archives" element={<Archives />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/community" element={<Community />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/lab" element={<LabHome />} />
        <Route path="/twin" element={<BrainBasement key="twin"/>} />
        <Route path="/forge" element={<Forge/>} />
        <Route path="/vault" element={<Vault/>} />
        <Route path="/commons" element={<BrainBasement initial="Commons" key="commons"/>} />
        <Route path="/developer" element={<DeveloperControlPlane />} />
        <Route path="/trust" element={<TrustDashboard />} />
        <Route path="/voice" element={<VoiceStudio />} />
        <Route path="/garden" element={<Garden />} />
        <Route path="/decisions" element={<DecisionLab />} />
        <Route path="/games" element={<Games />} />
        <Route path="/store" element={<Store />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/simulation" element={<Simulation />} />
        <Route path="/work" element={<BisonWork />} />
        <Route path="/continuity" element={<ContinuityEngine />} />
        <Route path="/mirror" element={<Mirror />} />
        <Route path="/compression-box" element={<CompressionBox />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes></Companion>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App