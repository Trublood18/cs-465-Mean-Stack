(() => {
  const input = document.getElementById('partySize');
  const total = document.getElementById('booking-total');
  if (!input || !total) return;
  function update() {
    const count = Number(input.value);
    total.textContent = Number.isInteger(count) && count >= 1 && count <= 10
      ? 'Reservation total: ' + (Number(total.dataset.priceCents) * count / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' }) + ' USD'
      : 'Choose between 1 and 10 travelers.';
  }
  input.addEventListener('input', update);
  update();
})();
