import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Coins } from 'lucide-react';
import { findHub, visibleSections } from '@/lib/navigation';
import { pageVariants } from '@/lib/toybox/motion';
import { assertTabInvariant } from '@/lib/bison/sanctuary/tabCoalescer';
import { recordInvocation, toolIdForRoute, KNOWN_TOOLS } from '@/lib/bison/sanctuary/forYouProjector';
import { syncToolUsage } from '@/lib/telemetry/toolUsage';
import SidebarNav from '@/components/nav/SidebarNav';
import MobileNav from '@/components/nav/MobileNav';
import SectionNav from '@/components/nav/SectionNav';
import AppErrorBoundary from '@/components/AppErrorBoundary';
import GameHud from '@/components/shell/GameHud';
import HubDrawer from '@/components/nav/HubDrawer';
import HowToPlay from '@/components/tutorial/HowToPlay';
import BackgroundLayer from '@/components/BackgroundLayer';
import InteractionEffects from '@/components/environment/InteractionEffects';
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
  const [drawerOpen, setDrawerOpen] = useState(false);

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
      <InteractionEffects reduceMotion={reduceMotion} />
      <HowToPlay />
      <GameHud />

      <aside
        className="hidden lg:flex fixed left-0 bottom-0 w-64 flex-col border-r border-border bg-card/40 backdrop-blur-xl z-40"
        style={{ top: 'calc(58px + env(safe-area-inset-top))' }}
      >
        <div className="p-6 pb-4">
          <h1 className="font-heading text-xl font-bold text-gold tracking-tight text-glow-gold animate-glow-pulse">Continuity</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Private Identity Engine</p>
        </div>
        <SidebarNav pathname={location.pathname} />
        {tokenBalance !== null && (
          <div className="p-4 m-3 rounded-lg bg-secondary/50 flex items-center gap-2">
            <Coins className="w-4 h-4 text-gold" />
            <span className="text-sm font-medium">{tokenBalance} tokens</span>
          </div>
        )}
      </aside>

      <main
        className="lg:ml-64 min-h-screen pb-32 lg:pb-8"
        style={{ paddingTop: 'calc(58px + env(safe-area-inset-top))' }}
      >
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

      <MobileNav pathname={location.pathname} onOpenDrawer={() => setDrawerOpen(true)} />
      <HubDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}