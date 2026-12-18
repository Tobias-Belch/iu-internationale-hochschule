// Embedded verbatim. Wait for the final main, including any personalised swap.
document.addEventListener('DOMContentLoaded', () => {
  const group = document.getElementById('brochure');
  const button = group?.querySelector('button');
  const status = group?.querySelector('[role="status"]');
  const spinner = group?.querySelector('[data-spinner]');
  if (!group || !button || !(status instanceof HTMLElement) || !(spinner instanceof HTMLElement)) return;

  button.addEventListener('click', () => {
    if (button.disabled) return;
    for (const field of group.querySelectorAll('input, select')) {
      if ((field instanceof HTMLInputElement || field instanceof HTMLSelectElement)
          && !field.reportValidity()) return;
    }

    if (document.activeElement === button) status.focus({ preventScroll: true });
    button.disabled = true;
    spinner.hidden = false;
    status.textContent = 'Wird gesendet …';
    window.setTimeout(() => {
      spinner.hidden = true;
      status.textContent = 'Anfrage erfolgreich simuliert.';
      button.disabled = false;
    }, 2500);
  });
  button.disabled = false;
}, { once: true });
