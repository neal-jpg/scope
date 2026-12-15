import { Component, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { createDemoStorage } from './storage.mjs';
import { betaSignupUrl } from './beta';

const embedded = new URLSearchParams(location.search).has('showcase');
if (embedded) document.documentElement.dataset.demoEmbedded = 'true';

declare global {
  interface Window {
    __scopeDemoStorage: Storage;
    scopeTheme: {value:'light'|'dark';set:(value:string)=>void;toggle:()=>void};
  }
}

let persistent: Storage | undefined;
try { persistent = window.localStorage; } catch { /* Memory-only browser session. */ }
const storage = createDemoStorage(persistent);
window.__scopeDemoStorage = {
  ...storage,
  getItem(key: string) { return key === 'scope-theme' ? window.scopeTheme.value : storage.getItem(key); },
  setItem(key: string, value: string) {
    storage.setItem(key,value);
    if (key === 'scope-theme' && ['light','dark'].includes(value) && window.scopeTheme.value !== value) window.scopeTheme.set(value);
  },
} as Storage;

function DemoToolbar() {
  const resetDialog = useRef<HTMLDialogElement>(null);
  const details = useRef<HTMLDialogElement>(null);
  useEffect(() => { window.scopeTheme.set(window.scopeTheme.value); }, []);
  const reset = () => {
    storage.clear();
    history.replaceState(null,'',location.pathname);
    location.reload();
  };
  return <>
    <header className="demo-toolbar"><a className="demo-home" href="../"><img src="../assets/scope-icon.png" width="25" height="25" alt=""/><span>Scope</span></a><span className="demo-label">MAC BETA</span><p>Mac only <span>· Sample workspace · Edits stay in this browser</span></p><div className="demo-toolbar-actions"><button type="button" onClick={()=>details.current?.showModal()}>About demo</button><button type="button" onClick={()=>resetDialog.current?.showModal()}>Reset demo</button><button className="demo-theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark mode" aria-pressed="false"><span className="theme-moon" aria-hidden="true">☾</span><span className="theme-sun" aria-hidden="true">☀</span></button><a className="demo-signup" href={betaSignupUrl} target="_blank" rel="noopener noreferrer">Join the beta</a></div></header>
    <dialog ref={details} className="demo-dialog"><h2>A real workspace. A little room to play.</h2><p>Try creating a task, editing a project, writing a note, starting a timer, or following a connection in the Graph. The example companies, people, and projects are fictional.</p><p>Your edits stay in this browser and don’t sync with the Mac app or other visitors. This is a demo: use sample data, and export anything you want to keep before resetting or clearing your browser data.</p><p>AI processing, live meeting recording, and Apple, Gmail, and Slack connections are available in the Mac app. Existing sample meeting notes can still be explored here.</p><form method="dialog"><button>Back to the workspace</button></form></dialog>
    <dialog ref={resetDialog} className="demo-dialog"><h2>Start with a fresh workspace?</h2><p>This restores the fictional sample projects, tasks, and notes. Your edits in this demo will be removed. Your website theme preference is kept.</p><form method="dialog"><button>Keep exploring</button><button type="button" className="demo-confirm" onClick={reset}>Reset sample workspace</button></form></dialog>
  </>;
}

class DemoBoundary extends Component<{children:ReactNode},{error?:Error}> {
  state: {error?:Error} = {};
  static getDerivedStateFromError(error: Error) { return {error}; }
  render() {
    if (this.state.error) return <div className="demo-recovery"><h1>Let’s reopen your workspace.</h1><p>The demo couldn’t finish opening. Reload to try again, or reset the sample data.</p><button onClick={()=>location.reload()}>Reload demo</button><button onClick={()=>{storage.clear();location.reload();}}>Reset sample data</button><a href="../">Return to Scope</a></div>;
    return this.props.children;
  }
}

async function openDemo() {
  const [{seedWorkspace},{App,TaskPortal,UniversalMentions,initializeAppearance}] = await Promise.all([import('./seed'),import('./app-entry')]);
  await seedWorkspace();
  initializeAppearance();
  document.documentElement.dataset.desktopPlatform = 'browser';
  const portal = new URLSearchParams(location.search).get('portal') === 'tasks';
  if (!portal) window.name = 'scope-main';
  document.title = portal ? 'Scope — Timer Portal demo' : 'Scope — Live demo';
  createRoot(document.getElementById('root')!).render(<>{!portal && !embedded && <DemoToolbar/>}<DemoBoundary><UniversalMentions/>{portal ? <TaskPortal/> : <App/>}</DemoBoundary></>);
}
openDemo().catch(() => {
  createRoot(document.getElementById('root')!).render(<><DemoToolbar/><div className="demo-recovery"><h1>The demo couldn’t open.</h1><p>Try reloading, or use Reset demo to restore the sample workspace.</p><button onClick={()=>location.reload()}>Reload</button><a href="../">Return to Scope</a></div></>);
});
