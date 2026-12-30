// The site is only rebuilt when someone publishes, so the browser keeps the events up to date in between.
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' });

// Finished events move out of "Coming up".
const upcoming = document.querySelector<HTMLElement>('[data-upcoming]');
const past = document.querySelector<HTMLElement>('[data-past]');
if (upcoming) {
  upcoming.querySelectorAll<HTMLElement>('[data-date]').forEach((row) => {
    if (row.dataset.date! >= today) return;
    if (past) past.prepend(row);
    else row.remove();
  });
  upcoming.hidden = !upcoming.querySelector('[data-date]');
}

// A finished event, or a firm met for the first time, then appears in the list of firms.
document.querySelectorAll<HTMLElement>('[data-after]').forEach((row) => {
  row.hidden = row.dataset.after! >= today;
});

// "See the event" follows the firm's latest finished event.
document.querySelectorAll<HTMLAnchorElement>('a[data-next]').forEach((link) => {
  const done = (JSON.parse(link.dataset.next!) as [string, string][]).filter(([date]) => date < today);
  if (done.length > 0) link.href = `/events/#${done.at(-1)![1]}`;
});
