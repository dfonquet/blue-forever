const dialog = document.querySelector('.lightbox');
const dialogImage = dialog?.querySelector('img');
const closeButton = dialog?.querySelector('.lightbox-close');

document.querySelectorAll('.photo-button').forEach((button) => {
  button.addEventListener('click', () => {
    dialogImage.src = button.dataset.full;
    dialogImage.alt = button.dataset.alt;
    dialog.showModal();
  });
});

closeButton?.addEventListener('click', () => dialog.close());
dialog?.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
dialog?.addEventListener('close', () => {
  dialogImage.src = '';
  dialogImage.alt = '';
});

const memorialTimeZone = 'America/Bogota';
const departureDate = Date.UTC(2026, 2, 15);
const dateParts = new Intl.DateTimeFormat('en-CA', {
  timeZone: memorialTimeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
}).formatToParts(new Date());
const part = (type) => Number(dateParts.find((item) => item.type === type)?.value);
const todayInBogota = Date.UTC(part('year'), part('month') - 1, part('day'));
const daysSince = Math.max(0, Math.floor((todayInBogota - departureDate) / 86400000));
const dayCounter = document.querySelector('#days-since');
if (dayCounter) dayCounter.textContent = new Intl.NumberFormat('es-CO').format(daysSince);
