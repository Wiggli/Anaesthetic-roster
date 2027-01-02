// A presentation-only enhancement: never read, copy or retain password values.
function setupPasswordVisibility() {
  const gate = document.getElementById('authGate');
  const submit = document.querySelector<HTMLButtonElement>('#authSubmitBtn');
  const title = document.getElementById('authModeTitle');
  if (!gate || !submit || !title) return;
  const entries = ['authPassword', 'authPasswordConfirm'].flatMap(id => {
    const input = document.getElementById(id);
    const label = input?.closest('label');
    if (!(input instanceof HTMLInputElement) || !label || label.closest('.authPasswordField')) return [];
    const group = document.createElement('div');
    group.className = 'authPasswordField';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'authPasswordToggle';
    button.setAttribute('aria-controls', input.id);
    label.replaceWith(group);
    group.append(label, button);
    const fieldName = () => id === 'authPasswordConfirm' ? 'confirmation password'
      : document.getElementById('authPasswordLabelText')?.textContent === 'New password' ? 'new password' : 'password';
    const setVisible = (visible: boolean) => {
      const type = visible ? 'text' : 'password';
      if (input.type !== type) input.type = type;
      const text = visible ? 'Hide' : 'Show';
      const accessibleName = text + ' ' + fieldName();
      if (button.textContent !== text) button.textContent = text;
      if (button.getAttribute('aria-label') !== accessibleName) button.setAttribute('aria-label', accessibleName);
    };
    const sync = () => {
      const hidden = label.classList.contains('hidden');
      if (group.hidden !== hidden) group.hidden = hidden;
      if (group.hidden) setVisible(false);
    };
    button.addEventListener('click', () => {
      if (submit.disabled || group.hidden || gate.classList.contains('hidden') || !document.body.classList.contains('authPending')) return;
      setVisible(input.type === 'password');
    });
    input.setAttribute('autocapitalize', 'none');
    input.setAttribute('autocorrect', 'off');
    input.spellcheck = false;
    setVisible(false);
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(label, { attributes: true, attributeFilter: ['class'] });
    return [{ input, group, button, mask: () => setVisible(false) }];
  });
  const maskAll = () => entries.forEach(entry => entry.mask());
  const maskOutside = (event: Event) => {
    const target = event.target;
    if (!(target instanceof Node)) return;
    entries.forEach(entry => { if (!entry.group.contains(target)) entry.mask(); });
  };
  document.addEventListener('pointerdown', maskOutside, true);
  document.addEventListener('focusin', maskOutside, true);
  document.addEventListener('keydown', event => {
    if (event.key === 'Enter' && entries.some(entry => entry.input === event.target)) maskAll();
  }, true);
  gate.addEventListener('click', event => {
    const target = event.target;
    if (target instanceof Element && target.closest('#authSubmitBtn,#loginTab,#signupTab,#cancelRecoveryBtn')) maskAll();
  }, true);
  document.addEventListener('visibilitychange', maskAll);
  window.addEventListener('blur', maskAll);
  window.addEventListener('pagehide', maskAll);
  const stateObserver = new MutationObserver(() => {
    entries.forEach(entry => { if (entry.button.disabled !== submit.disabled) entry.button.disabled = submit.disabled; });
    if (submit.disabled || gate.classList.contains('hidden') || !document.body.classList.contains('authPending')) maskAll();
  });
  stateObserver.observe(submit, { attributes: true, attributeFilter: ['disabled'] });
  stateObserver.observe(gate, { attributes: true, attributeFilter: ['class'] });
  stateObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(maskAll).observe(title, { childList: true, characterData: true, subtree: true });
}

setupPasswordVisibility();
