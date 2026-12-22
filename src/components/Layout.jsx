import { Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { assertTabInvariant } from '@/lib/bison/sanctuary/tabCoalescer';
import { recordInvocation, toolIdForRoute, KNOWN_TOOLS } from '@/lib/bison/sanctuary/forYouProjector';
import { syncToolUsage } from '@/lib/telemetry/toolUsage';
import AppErrorBoundary from '@/components/AppErrorBoundary';
import GameHud from '@/components/shell/GameHud';
import MobileNav from '@/components/nav/MobileNav';
import HubDrawer from '@/components/nav/HubDrawer';
import Welcome from '@/components/spine/Welcome';
import HowToPlay from '@/components/tutorial/HowToPlay';
import BackgroundLayer from '@/components/BackgroundLayer';
import InteractionEffects from '@/components/environment/InteractionEffects';
import { useOrchestrator } from '@/hooks/useOrchestrator';
import { loadUserTheme } from '@/lib/ambiance/themeEngine';
import { initLanguage } from '@/lib/localization';
import { startPresenceLoop, recordInteraction, getPresenceState } from '@/lib/bison/presenceManager';
import { useAtmosphericLighting } from '@/lib/ambiance/atmosphericLighting';

export default function AppShell() {
  useOrchestrator();
  const location = useLocation();
  const [reduceMotion, setReduceMotion] = useState(false);
  const [staticBackground, setStaticBackground] = useState(false);
  const [userBirthday, setUserBirthday] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useAtmosphericLighting({ userBirthday, enabled: !staticBackground });

  useEffect(() => {
    base44.auth.me().then(u => { setReduceMotion(u?.accessibility_settings?.reduced_motion || false); setStaticBackground(u?.accessibility_settings?.static_background_mode || false); setUserBirthday(u?.birthday || null); }).catch(() => {});
    loadUserTheme();
    initLanguage();
    assertTabInvariant();
    const stopLoop = startPresenceLoop(() => ({ userActive: true }));
    const persistInterval = setInterval(() => { getPresenceState(); }, 60000);
    return () => { stopLoop(); clearInterval(persistInterval); };
  }, []);
  useEffect(() => {
    recordInteraction();
    const toolId = toolIdForRoute(location.pathname);
    if (toolId) {
      recordInvocation({toolId});
      if(navigator.onLine) syncToolUsage(toolId, KNOWN_TOOLS.find(t => t.id === toolId)?.label);
    }
  }, [location.pathname]);

  return (
    <div data-motion={reduceMotion?"still":"auto"} data-preview={window.self!==window.top||/preview|sandbox/i.test(window.location.hostname)?"yes":"no"} className="continuity min-h-screen bg-background toy-paper no-tap-highlight">
      <BackgroundLayer />
      <InteractionEffects reduceMotion={reduceMotion} />
      <HowToPlay /><Welcome/>
      <GameHud drawer={()=>setDrawerOpen(true)}/>

      <main className={'screen-scroll '+(location.pathname==='/bison'?'studio-shell':'')}>
        <div key={location.pathname} className={reduceMotion ? '' : 'route-arrive'}>
          <AppErrorBoundary key={location.pathname}>
            <Outlet />
          </AppErrorBoundary>
        </div>
      </main>

      <MobileNav pathname={location.pathname} onOpenDrawer={() => setDrawerOpen(true)} />
      <HubDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}