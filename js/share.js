for (const button of document.querySelectorAll('button[data-share][hidden]')) button.hidden = false;

document.addEventListener('click', async event => {
  const button = event.target.closest('button[data-share]');
  if (!button) return;
  const {share: url, title} = button.dataset;
  const english = document.documentElement.lang === 'en';
  if (navigator.share) {
    try {
      await navigator.share({title, url});
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    button.textContent = english ? 'Copied!' : 'Ссылка скопирована';
  } catch {
    window.prompt(english ? 'Copy the link:' : 'Скопируйте ссылку:', url);
  }
});
