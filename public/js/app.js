document.addEventListener('DOMContentLoaded', () => {
  // Dismiss alert banners
  const alertCloseBtn = document.querySelector('.alert-close');
  if (alertCloseBtn) {
    alertCloseBtn.addEventListener('click', () => {
      alertCloseBtn.closest('.alert')?.remove();
    });
  }

  // Fill email input when clicking a recent email chip
  const emailInput = document.getElementById('email');
  document.querySelectorAll('[data-fill-email]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (emailInput) {
        emailInput.value = btn.getAttribute('data-fill-email') || '';
        emailInput.focus();
      }
    });
  });

  // Prevent double-submissions and show loading text
  document.querySelectorAll('[data-loading-form]').forEach((form) => {
    form.addEventListener('submit', () => {
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        const loadingText = submitBtn.getAttribute('data-loading-text') || 'Sending...';
        submitBtn.disabled = true;
        submitBtn.textContent = loadingText;
      }
    });
  });

  // Client-side filter for sent email history
  const searchInput = document.getElementById('searchInput');
  const tableRows = document.querySelectorAll('#emailTable tbody tr');
  const noMatchMessage = document.getElementById('noMatchMessage');

  if (searchInput && tableRows.length > 0) {
    searchInput.addEventListener('input', () => {
      const query = searchInput.value.trim().toLowerCase();
      let visibleCount = 0;

      tableRows.forEach((row) => {
        const email = row.getAttribute('data-email') || '';
        const matches = email.includes(query);
        row.classList.toggle('hidden', !matches);
        if (matches) visibleCount += 1;
      });

      if (noMatchMessage) {
        noMatchMessage.classList.toggle('hidden', visibleCount > 0);
      }
    });
  }
});
