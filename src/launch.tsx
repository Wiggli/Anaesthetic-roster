import './auth-password-visibility';
import './plan-sharing';
import { useProductReducedMotion } from './product-motion';
import { createRoot } from 'react-dom/client';
import { motion } from 'motion/react';
import './tailwind.css';
import './coherent-shell';
import './product-interactions';
import './confirmation-focus';
import { onRosterEvent } from './contracts';

function LaunchMotto() {
  const reducedMotion = useProductReducedMotion();
  return (
    <motion.p
      className="launchMotto tw:text-center"
      initial={reducedMotion ? false : { opacity: 0.8 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reducedMotion ? 0 : 0.24 }}
    >
      Fair by design. Flexible under pressure. Safe in practice.
    </motion.p>
  );
}

// The roster engine still owns operational views; React owns isolated shell regions.
const mount = document.getElementById('reactLaunchMotto');
if (mount) createRoot(mount).render(<LaunchMotto />);

const navigation = document.getElementById('reactNavigation');
if (navigation) {
  let loading = false;
  const onAuthorised = () => {
    if (loading || document.body.classList.contains('authPending')) return;
    loading = true;
    observer.disconnect();
    // Leave the working HTML controls in place if the optional chunk fails.
    import('./navigation').then(({ mountNavigation }) => mountNavigation(navigation)).catch(() => {
      loading = false;
      observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    });
  };
  const observer = new MutationObserver(onAuthorised);
  observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  onAuthorised();
}

const scrollChrome = document.getElementById('reactScrollChrome');
if (scrollChrome) {
  let loading = false;
  const onAuthorised = () => {
    if (loading || document.body.classList.contains('authPending')) return;
    loading = true;
    observer.disconnect();
    import('./scroll-chrome').then(({ mountScrollChrome }) => mountScrollChrome(scrollChrome)).catch(() => {
      loading = false;
      observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    });
  };
  const observer = new MutationObserver(onAuthorised);
  observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  onAuthorised();
}

let screenInfoRequest = 0;
onRosterEvent('roster:screeninfo', (detail) => {
  if (document.body.classList.contains('authPending')) return;
  const items = detail.items;
  const request = ++screenInfoRequest;
  import('./screen-info').then(({ renderScreenInfo }) => {
    if (request === screenInfoRequest) renderScreenInfo(items);
  }).catch(() => { /* The escaped HTML sheet remains available. */ });
});

let breakPlanRequest = 0;
window.addEventListener('roster:breaks', (event: Event) => {
  if (document.body.classList.contains('authPending')) return;
  const model = (event as CustomEvent).detail;
  const request = ++breakPlanRequest;
  import('./clinical-experience').then(({ renderBreaksExperience }) => {
    if (request === breakPlanRequest) renderBreaksExperience(model);
  }).catch(() => { /* The core workflow remains available if the optional view cannot load. */ });
});

let nightRequest = 0;
window.addEventListener('roster:night', (event: Event) => {
  if (document.body.classList.contains('authPending')) return;
  const model = (event as CustomEvent).detail;
  const request = ++nightRequest;
  import('./clinical-experience').then(({ renderNightExperience }) => {
    if (request === nightRequest) renderNightExperience(model);
  }).catch(() => { /* A failed optional view never changes the roster calculation. */ });
});

window.addEventListener('roster:personal-night', (event: Event) => {
  import('./clinical-experience').then(({ renderPersonalNightExperience }) => renderPersonalNightExperience((event as CustomEvent).detail));
});

window.addEventListener('roster:recent-activity', (event: Event) => {
  import('./clinical-experience').then(({ renderRecentActivityExperience }) => renderRecentActivityExperience((event as CustomEvent).detail));
});

type ChangesModule = typeof import('./changes-experience');
let changesModel: Parameters<ChangesModule['renderChangesExperience']>[0] | undefined;
let changesModule: ChangesModule | undefined;
let changesLoading = false;
let changesLoadError = false;
const staffingLoadRecovery = document.getElementById('staffingLoadRecovery');
const retryStaffingLoad = document.querySelector<HTMLButtonElement>('#retryStaffingLoad');
function staffingLoadMessage(copy: string) {
  const message = document.getElementById('staffingLoadMessage');
  if (message && message.textContent !== copy) message.textContent = copy;
}
function showChangesModule() {
  if (document.body.classList.contains('authPending') || !changesModule || !changesModel) return;
  changesModule.renderChangesExperience(changesModel);
  if (staffingLoadRecovery) staffingLoadRecovery.hidden = true;
}
function loadChangesModule(retry = false) {
  if (changesLoading || (!retry && changesLoadError)) return;
  changesLoading = true;
  retryStaffingLoad?.setAttribute('aria-disabled', 'true');
  if (retry) staffingLoadMessage('Opening staffing forms…');
  // The failed module URL can remain cached by the browser. Retry via a separate lazy entry.
  const loading = retry ? import('./changes-experience?staffing-retry') as Promise<ChangesModule> : import('./changes-experience');
  loading.then(module => {
    changesLoading = false;
    changesLoadError = false;
    changesModule = module;
    const keepFocus = retry && document.activeElement === retryStaffingLoad && document.body.dataset.view === 'changes';
    showChangesModule();
    if (keepFocus) document.getElementById('changesStaffingPane')?.focus();
  }, () => {
    changesLoading = false;
    changesLoadError = true;
    if (!staffingLoadRecovery) return;
    (window as Window & { cancelQuickStaffing?: () => void }).cancelQuickStaffing?.();
    const progress = document.getElementById('staffingShortcutProgress');
    if (progress) {
      progress.textContent = '';
      progress.classList.add('srOnly');
    }
    staffingLoadRecovery.hidden = false;
    staffingLoadMessage(retry ? 'Staffing forms still could not load. Reconnect, then close and reopen the app.' : 'The staffing forms could not load. Reconnect if needed, then try again.');
    const keepFocus = retry && document.activeElement === retryStaffingLoad && document.body.dataset.view === 'changes';
    if (retryStaffingLoad) retryStaffingLoad.hidden = retry;
    retryStaffingLoad?.removeAttribute('aria-disabled');
    if (keepFocus) document.getElementById('staffingLoadMessage')?.focus();
  });
}
retryStaffingLoad?.addEventListener('click', () => {
  (window as Window & { cancelQuickStaffing?: () => void }).cancelQuickStaffing?.();
  loadChangesModule(true);
});
window.addEventListener('roster:changes', (event: Event) => {
  changesModel = (event as CustomEvent).detail;
  if (changesModule) showChangesModule(); else loadChangesModule();
});

let confirmationRequest = 0;
window.addEventListener('roster:changes-confirmation', (event: Event) => {
  if (document.body.classList.contains('authPending')) return;
  const model = (event as CustomEvent).detail;
  const request = ++confirmationRequest;
  import('./changes-confirmation').then(({ renderChangesConfirmation }) => {
    if (request === confirmationRequest) renderChangesConfirmation(model);
  }).catch(() => { /* The escaped confirmation preview remains available. */ });
});

let feedbackRequest = 0;
window.addEventListener('roster:changes-feedback', (event: Event) => {
  if (document.body.classList.contains('authPending')) return;
  const model = (event as CustomEvent).detail;
  const request = ++feedbackRequest;
  import('./changes-feedback').then(({ renderChangesFeedback }) => {
    if (request === feedbackRequest) renderChangesFeedback(model);
  }).catch(() => { /* The plain live message remains available. */ });
});

let rosterRenderRequest = 0;
let rosterModule: typeof import('./roster-experience') | undefined;
function clearRosterReturnDate() {
  const host = document.getElementById('cards');
  if (host) delete host.dataset.returnDate;
}
window.addEventListener('roster:viewchange', event => {
  if ((event as CustomEvent).detail.view !== 'roster') clearRosterReturnDate();
});
window.addEventListener('roster:clear-overview', () => {
  clearRosterReturnDate();
  rosterRenderRequest++;
  if (rosterModule) rosterModule.clearRosterExperience();
  else document.getElementById('cards')?.replaceChildren();
  const search = document.querySelector<HTMLInputElement>('#search');
  const filter = document.querySelector<HTMLSelectElement>('#filter');
  if (search) search.value = '';
  if (filter) filter.value = 'all';
  document.getElementById('range')?.replaceChildren();
});
window.addEventListener('roster:full-roster', (event: Event) => {
  if (document.body.classList.contains('authPending')) return;
  const model = (event as CustomEvent).detail;
  const request = ++rosterRenderRequest;
  const active = () => request === rosterRenderRequest && !document.body.classList.contains('authPending');
  import('./roster-experience').then(module => {
    if (!active()) return;
    rosterModule = module;
    module.renderRosterExperience(model);
  }).catch(() => {
    if (!active()) return;
    const host = document.getElementById('cards');
    if (!host) return;
    const notice = document.createElement('p');
    notice.textContent = 'The roster view could not be opened. Reload the app to try again.';
    notice.setAttribute('role', 'alert');
    const retry = document.createElement('button');
    retry.type = 'button'; retry.textContent = 'Reload app'; retry.style.minHeight = '44px';
    retry.onclick = () => window.location.reload();
    host.replaceChildren(notice, retry);
    if (host.dataset.returnDate) {
      clearRosterReturnDate();
      if (document.body.dataset.view === 'roster') retry.focus();
    }
  });
});

window.addEventListener('roster:account', (event: Event) => {
  import('./account-experience').then(({ renderAccountExperience }) => renderAccountExperience((event as CustomEvent).detail));
});

window.addEventListener('roster:share-app', (event: Event) => {
  import('./account-experience').then(({ renderShareExperience }) => renderShareExperience((event as CustomEvent).detail));
});

window.addEventListener('roster:passkeys', (event: Event) => {
  import('./account-experience').then(({ renderPasskeyExperience }) => renderPasskeyExperience((event as CustomEvent).detail));
});

window.addEventListener('roster:admin-accounts', (event: Event) => {
  import('./admin-experience').then(({ renderAdminAccountsExperience }) => renderAdminAccountsExperience((event as CustomEvent).detail));
});

let quickActionsRequest = 0;
const quickActionsPointerUse = new WeakSet<HTMLElement>();
window.addEventListener('pointerdown', event => {
  const target = event.target as Element | null;
  const host = target?.closest<HTMLElement>('#quickActionsExperience');
  const sheet = host?.closest('dialog');
  if (!host || host.dataset.reactReady === 'true' || !sheet?.open || quickActionsPointerUse.has(host)) return;
  quickActionsPointerUse.add(host);
  sheet.addEventListener('close', () => quickActionsPointerUse.delete(host), { once: true });
}, true);
window.addEventListener('roster:quick-actions', (event: Event) => {
  if (document.body.classList.contains('authPending')) return;
  const model = (event as CustomEvent).detail;
  const request = ++quickActionsRequest;
  import('./quick-actions').then(({ renderQuickActions }) => {
    if (request !== quickActionsRequest || document.body.classList.contains('authPending')) return;
    const sheet = document.getElementById('quickActionsSheet') as HTMLDialogElement | null;
    const host = document.getElementById('quickActionsExperience');
    if (sheet?.open && host && host.dataset.reactReady !== 'true' &&
      (host.contains(document.activeElement) || quickActionsPointerUse.has(host))) {
      // Keep the first sheet's buttons stable while a nurse is using them.
      // Replacing a focused or pressed fallback control can swallow its action.
      sheet.addEventListener('close', () => {
        if (request === quickActionsRequest && !sheet.open && !document.body.classList.contains('authPending')) renderQuickActions(model);
      }, { once: true });
      return;
    }
    renderQuickActions(model);
  }).catch(() => { /* The fallback action rows remain available. */ });
});

let chatInboxRequest = 0;
window.addEventListener('roster:chat-overview', (event: Event) => {
  const request = ++chatInboxRequest;
  const model = (event as CustomEvent).detail;
  import('./chat-experience').then(({ renderChatOverview }) => renderChatOverview(model, request === chatInboxRequest))
    .catch(() => { /* Keep the fallback inbox and composers. */ });
});

window.addEventListener('roster:chat-inbox', (event: Event) => {
  const request = ++chatInboxRequest;
  const model = (event as CustomEvent).detail;
  import('./chat-experience').then(({ renderChatInbox }) => {
    if (request === chatInboxRequest) renderChatInbox(model);
  }).catch(() => { /* Keep the fallback inbox. */ });
});

window.addEventListener('roster:chat-messages', (event: Event) => {
  import('./chat-experience').then(({ renderChatMessages }) => renderChatMessages((event as CustomEvent).detail))
    .catch(() => { /* Keep the fallback transcript. */ });
});

let chatStatusRequest = 0;
window.addEventListener('roster:chat-status', (event: Event) => {
  if (document.body.classList.contains('authPending')) return;
  const model = (event as CustomEvent).detail;
  const request = ++chatStatusRequest;
  import('./chat-experience').then(({ renderChatStatus }) => {
    if (request === chatStatusRequest) renderChatStatus(model);
  }).catch(() => { /* The existing live message remains visible. */ });
});

let releaseNotesRequest = 0;
onRosterEvent('roster:releasenotes', (detail) => {
  if (document.body.classList.contains('authPending')) return;
  const request = ++releaseNotesRequest;
  import('./release-notes').then(({ renderReleaseNotes }) => {
    if (request === releaseNotesRequest) renderReleaseNotes(detail.entries, detail.showHistory);
  }).catch(() => { /* The escaped HTML release history remains available. */ });
});
