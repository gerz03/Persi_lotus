// Menyimpan perubahan data aplikasi ke backend (file JSON di folder database).
// File ini terpisah dari app.js, sehingga kode aplikasi tidak diubah.
(function () {
  const snapshot = () => JSON.stringify({
    products, stockLog, expenses, returns, salesLog,
    state: { nextExpenseId, salesToday, txToday, nextTrx, recentActs }
  });
  let last = snapshot();
  setInterval(() => {
    const now = snapshot();
    if (now === last) return;
    last = now;
    fetch("/api/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: now }).catch(() => {});
  }, 1000);
})();
