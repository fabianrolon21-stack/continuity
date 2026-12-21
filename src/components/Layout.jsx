import { Outlet, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Settings, Coins } from 'lucide-react';
import { findHub, visibleSections } from '@/lib/navigation';
import { pageVariants } from '@/lib/toybox/motion';
import { assertTabInvariant } from '@/lib/bison/sanctuary/tabCoalescer';
import { recordInvocation, toolIdForRoute, KNOWN_TOOLS } from '@/lib/bison/sanctuary/forYouProjector';
import { syncToolUsage } from '@/lib/telemetry/toolUsage';
import SidebarNav from '@/components/nav/SidebarNav';
import MobileNav from '@/components/nav/MobileNav';
import SectionNav from '@/components/nav/SectionNav';
import LocalFirstBadge from '@/components/privacy/LocalFirstBadge';
import AppErrorBoundary from '@/components/AppErrorBoundary';
import BackgroundLayer from '@/components/BackgroundLayer';
import AudioPlayer from '@/components/AudioPlayer';
import InteractionEffects from '@/components/environment/InteractionEffects';
import OnboardingTutorial from '@/components/OnboardingTutorial';
import { useOrchestrator } from '@/hooks/useOrchestrator';
import { loadUserTheme } from '@/lib/ambiance/themeEngine';
import { initLanguage } from '@/lib/localization';
import { startPresenceLoop, recordInteraction, getPresenceState } from '@/lib/bison/presenceManager';
import { useAtmosphericLighting } from '@/lib/ambiance/atmosphericLighting';

export default function Layout() {
  useOrchestrator();
  const location = useLocation();
  const [tokenBalance, setTokenBalance] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [dashboardEnabled, setDashboardEnabled] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [staticBackground, setStaticBackground] = useState(false);
  const [userBirthday, setUserBirthday] = useState(null);

  useAtmosphericLighting({ userBirthday, enabled: !staticBackground });

  useEffect(() => {
    base44.auth.me().then(u => { setTokenBalance(u?.token_balance || 0); setUserRole(u?.role); setDashboardEnabled(u?.dashboard_enabled ?? false); setReduceMotion(u?.accessibility_settings?.reduced_motion || false); setStaticBackground(u?.accessibility_settings?.static_background_mode || false); setUserBirthday(u?.birthday || null); }).catch(() => {});
    loadUserTheme();
    initLanguage();
    recordInteraction();
    assertTabInvariant();
    const toolId = toolIdForRoute(location.pathname);
    if (toolId) {
      recordInvocation({ toolId });
      const label = KNOWN_TOOLS.find(t => t.id === toolId)?.label;
      syncToolUsage(toolId, label);
    }
    const stopLoop = startPresenceLoop(() => ({ userActive: true }));
    const persistInterval = setInterval(() => { getPresenceState(); }, 60000);
    return () => { stopLoop(); clearInterval(persistInterval); };
  }, [location.pathname]);

  const activeHub = findHub(location.pathname);
  const sections = visibleSections(activeHub, { isAdmin: userRole === 'admin', dashboardEnabled });

  return (
    <div className="min-h-screen bg-background toy-paper no-tap-highlight">
      <BackgroundLayer />
      <AudioPlayer />
      <InteractionEffects reduceMotion={reduceMotion} />
      <OnboardingTutorial />
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 flex-col border-r border-border bg-card/40 backdrop-blur-xl z-40">
        <div className="p-6 pb-4">
          <h1 className="font-heading text-xl font-bold text-gold tracking-tight text-glow-gold animate-glow-pulse">Continuity</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Private Identity Engine</p>
        </div>
        <SidebarNav pathname={location.pathname} />
        <div className="px-3 mb-2">
          <LocalFirstBadge />
        </div>
        {tokenBalance !== null && (
          <div className="p-4 m-3 rounded-lg bg-secondary/50 flex items-center gap-2">
            <Coins className="w-4 h-4 text-gold" />
            <span className="text-sm font-medium">{tokenBalance} tokens</span>
          </div>
        )}
      </aside>

      {/* Privacy state — always visible on mobile too */}
      <div className="lg:hidden fixed top-3 left-3 z-50" style={{ marginTop: 'env(safe-area-inset-top)' }}>
        <LocalFirstBadge />
      </div>

      {/* Persistent settings gear — never hidden (mobile) */}
      <Link
        to="/settings"
        aria-label="Settings"
        className="lg:hidden fixed top-3 right-3 z-50 w-11 h-11 rounded-full flex items-center justify-center toy-press no-tap-highlight"
        style={{
          background: location.pathname === '/settings' ? 'var(--toy-gold)' : 'var(--toy-cream)',
          border: '3px solid var(--toy-outline)',
          boxShadow: '0 4px 0 var(--toy-outline)',
          marginTop: 'env(safe-area-inset-top)',
        }}
      >
        <Settings className="w-[18px] h-[18px] toy-wobble" style={{ color: '#1E1626' }} strokeWidth={2.6} />
      </Link>

      <main className="lg:ml-64 min-h-screen pb-28 lg:pb-8 pt-safe">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeHub.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
          >
            <div className={location.pathname === '/sanctuary' ? 'hidden lg:block' : ''}>
              <SectionNav hub={activeHub} sections={sections} />
            </div>
          </motion.div>
        </AnimatePresence>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <AppErrorBoundary key={location.pathname}>
              <Outlet />
            </AppErrorBoundary>
          </motion.div>
        </AnimatePresence>
      </main>

      <MobileNav pathname={location.pathname} />
    </div>
  );
}