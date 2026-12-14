document.addEventListener('input', (event) => {
  if (event.target.dataset.filter !== 'assemblies') return;

  const query = event.target.value.trim().toLowerCase();
  const cards = document.querySelectorAll('.assembly-card');
  let visible = 0;

  cards.forEach((card) => {
    const match = !query || card.dataset.assembly.includes(query);
    card.hidden = !match;
    if (match) visible++;
  });

  document.getElementById('empty-assemblies').hidden = visible > 0;
  document.getElementById('assembly-count').textContent =
    visible + (visible === 1 ? ' registered assembly' : ' registered assemblies');
});

document.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (!control) return;

  const dialog = document.getElementById(control.dataset.dialog);

  if (control.dataset.action === 'show-dialog') dialog.showModal();
  if (control.dataset.action === 'close-dialog') dialog.close();
});
