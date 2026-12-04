document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.w-dropdown-toggle').forEach((toggle) => {
    toggle.addEventListener('click', () => {
      const dropdown = toggle.closest('.w-dropdown');
      const list = dropdown ? dropdown.querySelector('.w-dropdown-list') : null;
      if (!list) return;
      const isOpen = list.classList.contains('w--open');
      toggle.classList.toggle('w--open', !isOpen);
      list.classList.toggle('w--open', !isOpen);
      toggle.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  const trigger = document.querySelector('.project-interest-trigger');
  const menu = document.querySelector('.project-interest-menu');
  const valueLabel = document.getElementById('project-interest-value');
  const nativeSelect = document.getElementById('home-project-interest');

  if (trigger && menu) {
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = menu.hidden;
      menu.hidden = !willOpen;
      trigger.setAttribute('aria-expanded', String(willOpen));
    });

    menu.querySelectorAll('.project-interest-option').forEach((option, idx) => {
      option.addEventListener('click', () => {
        if (valueLabel) {
          valueLabel.textContent = option.textContent.trim();
        }
        trigger.setAttribute('data-placeholder', idx === 0 ? 'true' : 'false');
        menu.querySelectorAll('.project-interest-option').forEach((opt) => {
          opt.setAttribute('aria-selected', String(opt === option));
          opt.setAttribute('data-active', String(opt === option));
        });
        if (nativeSelect && nativeSelect.options[idx]) {
          nativeSelect.selectedIndex = idx;
        }
        menu.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (!menu.hidden && !menu.contains(e.target) && !trigger.contains(e.target)) {
        menu.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.querySelectorAll('.w-nav-button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nav = btn.closest('.w-nav');
      const navMenu = nav ? nav.querySelector('.w-nav-menu') : null;
      if (!navMenu) return;
      const isOpen = navMenu.classList.toggle('w--open');
      btn.classList.toggle('w--open', isOpen);
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });

  document.querySelectorAll('form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let status = form.querySelector('.local-form-status');
      if (!status) {
        status = document.createElement('div');
        status.className = 'local-form-status';
        status.style.cssText =
          'margin-top:16px;padding:12px 16px;border-radius:8px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);color:#fff;font-size:14px;';
        form.appendChild(status);
      }
      status.textContent =
        'Dziękujemy! Wiadomość została zapisana lokalnie (tryb offline).';
      form.reset();
    });
  });
});
