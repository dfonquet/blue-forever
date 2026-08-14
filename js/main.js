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
let monthsSince = (part('year') - 2026) * 12 + (part('month') - 3);
if (part('day') < 15) monthsSince -= 1;
monthsSince = Math.max(0, monthsSince);
const monthAnchor = new Date(Date.UTC(2026, 2 + monthsSince, 15));
const remainingDays = Math.max(0, Math.floor((todayInBogota - monthAnchor.getTime()) / 86400000));
const dayCounter = document.querySelector('#days-since');
const monthCounter = document.querySelector('#months-since');
const remainingDayCounter = document.querySelector('#remaining-days');
const numberFormat = new Intl.NumberFormat('en-US');
if (dayCounter) dayCounter.textContent = numberFormat.format(daysSince);
if (monthCounter) monthCounter.textContent = numberFormat.format(monthsSince);
if (remainingDayCounter) remainingDayCounter.textContent = numberFormat.format(remainingDays);
