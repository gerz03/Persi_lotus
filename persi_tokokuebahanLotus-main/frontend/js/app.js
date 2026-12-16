let activePage = "dashboard";
let role = "owner";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clock = () => new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}).replace(".",":");
const MONTHS = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
const fmtDate = iso => { const [y,m,d]=iso.split("-"); return `${d} ${MONTHS[Number(m)-1]} ${y}`; };
const staff = () => role==="owner" ? "Amelia" : "Dinda";
function logStock(name, type, kind, delta, balance) {
  stockLog.unshift({ time:"02 Des · "+clock(), name, type, kind, change:(delta>=0?"+":"")+delta+" unit", balance, by:staff() });
}
let expenseFilter = { status:"all", category:"all", from:"2026-12-01", to:"2026-12-31" };
let returnFilter = "all";
const rupiah = value => "Rp " + Number(value || 0).toLocaleString("id-ID");
const titles = { dashboard:"Ringkasan", sales:"Transaksi Penjualan", products:"Data Produk", inventory:"Persediaan & Stok", returns:"Retur & Kedaluwarsa", expenses:"Pengeluaran Operasional", reports:"Laporan Toko" };
const content = document.getElementById("content");

function badge(text, kind="") { return `<span class="badge ${kind}">${text}</span>`; }
function heading(title, subtitle, actions="") {
  return `<div class="page-heading"><div><div class="eyebrow">Toko Bahan Kue Lotus Palembang</div><h1>${title}</h1><p class="subheading">${subtitle}</p></div><div class="heading-actions">${actions}</div></div>`;
}
function button(text, action, style="primary", extra="") {
  return `<button class="btn btn-${style}" data-action="${action}" ${extra}>${text}</button>`;
}
function stat(label, value, note, icon) {
  return `<div class="card stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></div>`;
}
function tableRows(rows) {
  return rows.map(p => `<tr><td><div class="product-name"><span class="product-thumb">${p.icon}</span><span>${esc(p.name)}<small class="product-meta">${esc(p.category)}</small></span></div></td><td>${rupiah(p.buy)}</td><td><b>${rupiah(p.price)}</b></td><td>${p.stock} unit</td><td>${p.min} unit</td><td>${p.expiry}</td><td>${p.stock <= p.min ? badge(p.stock === 0 ? "Habis" : "Stok menipis", p.stock === 0 ? "danger" : "warn") : badge(p.status, p.status === "Aktif" ? "" : "neutral")}</td><td><button class="text-link" data-action="edit-product" data-name="${esc(p.name)}">Kelola ···</button></td></tr>`).join("");
}
function productTable(rows=products) {
  return `<div class="card table-card"><div class="table-wrap"><table><thead><tr><th>Nama produk</th><th>Harga beli</th><th>Harga jual</th><th>Stok saat ini</th><th>Min. stok</th><th>Kedaluwarsa</th><th>Status</th><th></th></tr></thead><tbody>${tableRows(rows)}</tbody></table></div><div class="table-footer"><span>Menampilkan ${rows.length} dari ${products.length} produk</span><span>Halaman 1 dari 1　 ‹　›</span></div></div>`;
}
function stockTable(rows=products) {
  return `<div class="card table-card"><div class="table-wrap"><table><thead><tr><th>Nama produk</th><th>Stok saat ini</th><th>Min. stok</th><th>Kedaluwarsa</th><th>Status ketersediaan</th></tr></thead><tbody>${rows.map(p=>`<tr><td><div class="product-name"><span class="product-thumb">${p.icon}</span><span>${esc(p.name)}<small class="product-meta">${esc(p.category)}</small></span></div></td><td><b>${p.stock} unit</b></td><td>${p.min} unit</td><td>${p.expiry}</td><td>${p.stock<=p.min?badge(p.stock===0?"Stok habis":"Stok menipis",p.stock===0?"danger":"warn"):badge("Tersedia")}</td></tr>`).join("")}</tbody></table></div><div class="table-footer"><span>Menampilkan ${rows.length} produk</span><span>Stok diperbarui otomatis saat transaksi</span></div></div>`;
}
function dashboard() {
  const owner = role === "owner";
  const low = products.filter(p=>p.stock<=p.min);
  const pending = expenses.filter(e=>e.status==="Menunggu").length;
  const butter = products.find(p=>p.name==="Butter Anchor Unsalted");
  const tepung = products.find(p=>p.name==="Tepung Terigu Segitiga Biru");
  return `${heading("Selamat pagi, Amelia 👋", "Berikut ringkasan operasional Toko Lotus hari ini, Rabu 2 Desember 2026.", owner ? button("＋ Tambah Produk", "add-product") : button("＋ Transaksi Baru", "new-sale"))}
    <div class="grid stats">
      ${stat("Penjualan hari ini", rupiah(salesToday),'<span class="positive">↑ 12,8%</span> dibanding kemarin', "↗")}
      ${stat("Transaksi hari ini", txToday, "Rata-rata " + rupiah(Math.round(salesToday/txToday)) + " / transaksi", "▣")}
      ${stat("Produk aktif", "186", "dari 192 produk terdaftar", "◈")}
      ${stat(owner ? "Perlu perhatian" : "Stok menipis", owner ? (low.length+2)+" item" : low.length+" item", owner ? "2 kedaluwarsa · "+pending+" pengeluaran menunggu" : "Cek ketersediaan sebelum transaksi", "⚑")}
    </div>
    <div class="grid dashboard-grid">
      <section class="card panel"><div class="panel-head"><div><h2 class="panel-title">Ringkasan penjualan</h2><p class="panel-subtitle">Performa penjualan minggu ini</p></div><select class="filter-select"><option>7 hari terakhir</option><option>30 hari terakhir</option></select></div>
        <div class="sales-summary"><strong>Rp 18.420.500</strong><span>↑ 8,4% minggu lalu</span></div>
        <div class="chart">${[["Sen",46,68],["Sel",67,54],["Rab",54,87],["Kam",77,63],["Jum",61,84],["Sab",86,73],["Min",52,95]].map((d,i)=>`<div class="chart-col"><div class="chart-bars"><i class="bar" style="height:${d[1]}%"></i><i class="bar ${i===6?"current":""}" style="height:${d[2]}%"></i></div><small>${d[0]}</small></div>`).join("")}</div>
        <div class="legend"><span><i></i>Minggu lalu</span><span><i class="current"></i>Minggu ini</span></div>
      </section>
      <section class="card panel"><div class="panel-head"><div><h2 class="panel-title">Perlu perhatian</h2><p class="panel-subtitle">Hal yang perlu segera ditindaklanjuti</p></div><button class="text-link" data-page="inventory">Lihat semua</button></div>
        <div class="alert-list">
          ${butter&&butter.stock<=butter.min?`<div class="alert-row"><span class="alert-mark red">!</span><div class="alert-copy"><strong>Butter Anchor Unsalted</strong><small>Stok tersisa ${butter.stock} · Minimum ${butter.min}</small></div><span class="alert-tag red">Stok rendah</span></div>`:""}
          <div class="alert-row"><span class="alert-mark">◷</span><div class="alert-copy"><strong>Butter Anchor Unsalted</strong><small>Kedaluwarsa dalam 10 hari</small></div><span class="alert-tag">Kedaluwarsa</span></div>
          ${owner ? (pending ? `<div class="alert-row"><span class="alert-mark">◉</span><div class="alert-copy"><strong>${pending} pengeluaran menunggu</strong><small>Perlu verifikasi pemilik toko</small></div><span class="alert-tag">Menunggu</span></div>` : "") : (tepung&&tepung.stock<=tepung.min ? `<div class="alert-row"><span class="alert-mark">◈</span><div class="alert-copy"><strong>Tepung Terigu Segitiga Biru</strong><small>Stok tersisa ${tepung.stock} · Minimum ${tepung.min}</small></div><span class="alert-tag">Stok rendah</span></div>` : "")}
        </div>
      </section>
    </div>
    <div class="grid bottom-grid">
      <section class="card panel"><div class="panel-head"><div><h2 class="panel-title">Produk dengan stok rendah</h2><p class="panel-subtitle">Pantau ketersediaan barang di toko</p></div><button class="text-link" data-page="inventory">Kelola stok →</button></div>
        <div class="table-wrap"><table><thead><tr><th>Produk</th><th>Stok</th><th>Minimum</th><th>Status</th></tr></thead><tbody>
          ${low.map(p=>`<tr><td><div class="product-name"><span class="product-thumb">${p.icon}</span>${esc(p.name)}</div></td><td>${p.stock} unit</td><td>${p.min} unit</td><td>${p.stock===0?badge("Stok habis","danger"):badge("Stok menipis","warn")}</td></tr>`).join("")||'<tr><td colspan="4" class="empty-note">Semua stok dalam kondisi aman.</td></tr>'}
        </tbody></table></div>
      </section>
      <section class="card panel"><div class="panel-head"><div><h2 class="panel-title">Aktivitas terbaru</h2><p class="panel-subtitle">Aktivitas operasional hari ini</p></div></div>
        <div class="activity-list">
          ${recentActs.slice(0,2).join("")}
          <div class="activity"><i class="activity-dot"></i><div class="activity-copy"><b>Penjualan #TRX-0284</b> berhasil dibayar Rp 185.000<small>09:42 · Kasir Dinda</small></div></div>
          <div class="activity"><i class="activity-dot" style="background:var(--orange);box-shadow:0 0 0 4px var(--orange-soft)"></i><div class="activity-copy"><b>Pengeluaran</b> pembelian kantong plastik diajukan<small>09:18 · Kasir Dinda</small></div></div>
          <div class="activity"><i class="activity-dot" style="background:var(--blue);box-shadow:0 0 0 4px var(--blue-soft)"></i><div class="activity-copy"><b>Stok diperbarui</b> Tepung Terigu +24 unit<small>08:55 · Amelia Lestari</small></div></div>
        </div>
      </section>
    </div>`;
}
function productsPage() {
  const owner = role === "owner";
  const actions = owner ? `${button("Ubah Harga", "price-product", "light")} ${button("＋ Tambah Produk", "add-product")}` : "";
  return `${heading("Data Produk", "Kelola katalog, harga, stok minimum, dan status produk.", actions)}
    <div class="toolbar"><div class="search"><span>⌕</span><input id="product-search" placeholder="Cari nama produk atau kategori..."></div><select class="filter-select" id="product-filter"><option value="all">Semua status</option><option value="low">Stok menipis</option><option value="Aktif">Aktif</option><option value="Nonaktif">Nonaktif</option></select><div class="toolbar-spacer"></div><span style="color:var(--muted);font-size:10px">192 produk terdaftar</span></div>
    <div id="product-table">${productTable()}</div>`;
}
function salesPage() {
  return `${heading("Transaksi Penjualan", "Pilih produk, atur jumlah, lalu selesaikan pembayaran dan cetak struk.", button("Lihat Arsip Transaksi", "archive-sales", "light"))}
    <div class="grid section-grid">
      <section class="card panel"><div class="panel-head"><div><h2 class="panel-title">Pilih produk belanja</h2><p class="panel-subtitle">Cari produk atau pilih dari daftar yang tersedia</p></div><span class="badge">Stok tersedia</span></div>
        <div class="toolbar"><div class="search"><span>⌕</span><input id="sale-search" placeholder="Ketik nama produk..."></div></div>
        <div class="table-wrap"><table><thead><tr><th>Produk</th><th>Harga jual</th><th>Stok</th><th></th></tr></thead><tbody id="sale-products">${saleRows("")}</tbody></table></div>
      </section>
      <section class="card panel"><div class="panel-head"><div><h2 class="panel-title">Ringkasan tagihan</h2><p class="panel-subtitle">Transaksi baru · #TRX-${String(nextTrx).padStart(4,"0")}</p></div><span class="badge info" id="cart-count">0 item</span></div>
        <div id="cart-lines" class="empty-note">Belum ada produk dipilih.<br><small>Pilih produk di sebelah kiri untuk memulai.</small></div>
        <div class="receipt-rule"></div><div class="receipt-total"><span>Subtotal</span><b id="cart-subtotal">Rp 0</b></div><div class="receipt-total"><span>Diskon</span><span>Rp 0</span></div><div class="receipt-total grand"><span>Total tagihan</span><span id="cart-total">Rp 0</span></div>
        <div style="margin-top:16px" id="pay-button">${button("Lanjut ke Pembayaran →", "checkout", "primary", "disabled")}</div>
      </section>
    </div>`;
}
function inventoryPage() {
  const owner = role === "owner";
  return `${heading("Persediaan & Stok", "Pantau saldo stok terkini dan catat setiap pergerakan barang.", owner ? `${button("Koreksi Stok", "adjust-stock", "light")} ${button("＋ Repack Produk", "repack")}` : "")}
    <div class="mini-metrics">${[['Total SKU','192'],['Stok menipis',products.filter(p=>p.stock<=p.min).length+' item'],['Stok habis',products.filter(p=>p.stock===0).length+' item']].map(x=>`<div class="mini-metric"><small>${x[0]}</small><strong>${x[1]}</strong></div>`).join("")}</div>
    <div class="toolbar"><div class="search"><span>⌕</span><input id="stock-search" placeholder="Cari produk..."></div><select class="filter-select" id="stock-category"><option value="">Semua kategori</option><option value="Bahan kue">Bahan kue</option><option value="Dairy">Dairy</option></select><div class="toolbar-spacer"></div><button class="btn btn-light" data-action="stock-history">◷ Riwayat Stok</button></div>
    <div class="grid section-grid"><div id="stock-table">${role==="owner"?productTable():stockTable()}</div>
      <aside class="card panel"><div class="panel-head"><div><h2 class="panel-title">Ketersediaan cepat</h2><p class="panel-subtitle">Stok yang butuh perhatian</p></div></div>
      <div class="alert-list">${products.filter(p=>p.stock<=p.min).map(p=>`<div class="alert-row"><span class="alert-mark ${p.stock===0?'red':''}">!</span><div class="alert-copy"><strong>${esc(p.name)}</strong><small>Sisa ${p.stock} · Minimum ${p.min}</small></div>${badge(p.stock===0?"Habis":"Rendah",p.stock===0?"danger":"warn")}</div>`).join("")}</div>
      <div class="notice warn" style="margin-top:16px">Penjualan dan retur akan memperbarui saldo stok secara otomatis.</div></aside>
    </div><div class="card panel" style="margin-top:16px"><div class="panel-head"><div><h2 class="panel-title">Riwayat pergerakan stok</h2><p class="panel-subtitle">Catatan terbaru repack, koreksi, penjualan, dan retur</p></div><button class="text-link" data-action="stock-history">Lihat semua</button></div>
      <div class="table-wrap"><table><thead><tr><th>Waktu</th><th>Produk</th><th>Jenis perubahan</th><th>Perubahan</th><th>Saldo akhir</th><th>Petugas</th></tr></thead><tbody>${stockLogRows(3)}</tbody></table></div></div>`;
}
function returnsPage() {
  const owner = role==="owner";
  const actions = owner ? button("＋ Catat Pre-Retur", "new-return") : "";
  const pendingRet = returns.filter(r=>r.status==="Menunggu");
  const extra = returns.filter(r=>r.fresh);
  const monthQty = 4 + extra.reduce((n,r)=>n+r.qty,0);
  const monthValue = 286000 + extra.reduce((n,r)=>n+r.qty*r.buy,0);
  const shown = returns.filter(r=>returnFilter==="all"||r.status===returnFilter);
  const processList = returns.slice(0,4).map((r,i)=>r.status==="Menunggu"
    ? `<div class="activity"><i class="activity-dot" style="background:var(--orange);box-shadow:0 0 0 4px var(--orange-soft)"></i><div class="activity-copy"><b>${esc(r.short)} · ${r.qty} unit</b> pre-retur menunggu konfirmasi supplier<small>${r.date.slice(0,6)} · ${esc(r.by)}　${owner?`<button class="text-link" data-action="approve-return" data-index="${i}">Tindak lanjuti</button>`:""}</small></div></div>`
    : `<div class="activity"><i class="activity-dot"></i><div class="activity-copy"><b>${esc(r.short)} · ${r.qty} unit</b> retur selesai · stok telah diperbarui<small>${r.date.slice(0,6)} · ${esc(r.by)}</small></div></div>`).join("");
  const sel = v => returnFilter===v ? "selected" : "";
  return `${heading("Retur & Kedaluwarsa", "Pantau produk mendekati tanggal kedaluwarsa dan kelola proses retur.", actions)}
    <div class="grid stats">${stat("Mendekati kedaluwarsa","2 produk","Dalam 30 hari ke depan","◷")}${stat("Pre-retur menunggu",`${pendingRet.length} pengajuan`,"Menunggu tindak lanjut","↶")}${stat("Retur bulan ini",`${monthQty} produk`,"Total retur tercatat","↩")}${stat("Nilai retur",rupiah(monthValue),"Periode bulan berjalan","Rp")}</div>
    <div class="grid section-grid"><section class="card panel"><div class="panel-head"><div><h2 class="panel-title">Produk mendekati kedaluwarsa</h2><p class="panel-subtitle">Prioritaskan pengecekan barang dengan tanggal terdekat</p></div>${badge("2 perlu dicek","warn")}</div>
      <div class="table-wrap"><table><thead><tr><th>Produk</th><th>Batch</th><th>Jumlah</th><th>Kedaluwarsa</th><th>Sisa waktu</th><th>Status</th></tr></thead><tbody><tr><td><div class="product-name"><span class="product-thumb">🧈</span>Butter Anchor Unsalted</div></td><td>BA-2109</td><td>5 unit</td><td>12 Des 2026</td><td>10 hari</td><td>${badge("Segera","danger")}</td></tr><tr><td><div class="product-name"><span class="product-thumb">🌾</span>Tepung Terigu Segitiga Biru</div></td><td>TT-1126</td><td>8 unit</td><td>18 Des 2026</td><td>16 hari</td><td>${badge("Perhatian","warn")}</td></tr></tbody></table></div>
      </section><section class="card panel"><div class="panel-head"><div><h2 class="panel-title">Proses retur</h2><p class="panel-subtitle">Status pengajuan dan retur produk</p></div></div>
      <div class="activity-list">${processList}</div>
      ${owner?`<div style="margin-top:18px">${button("Buat Catatan Retur", "new-return", "light")}</div>`:""}
      </section></div>
    <div class="card panel" style="margin-top:16px"><div class="panel-head"><div><h2 class="panel-title">Riwayat retur</h2><p class="panel-subtitle">Arsip pencatatan pre-retur dan retur produk</p></div><select class="filter-select" data-retfilter><option value="all" ${sel("all")}>Semua status</option><option value="Menunggu" ${sel("Menunggu")}>Menunggu</option><option value="Selesai" ${sel("Selesai")}>Selesai</option></select></div><div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Produk</th><th>Jumlah</th><th>Alasan</th><th>Status retur</th><th>Petugas</th></tr></thead><tbody>${shown.map(r=>`<tr><td>${r.date}</td><td>${esc(r.name)}</td><td>${r.qty} unit</td><td>${esc(r.reason)}</td><td>${badge(r.status, r.status==="Menunggu"?"warn":"")}</td><td>${esc(r.by)}</td></tr>`).join("")||'<tr><td colspan="6" class="empty-note">Tidak ada data retur.</td></tr>'}</tbody></table></div></div>`;
}
function expenseStats() {
  const fresh = expenses.filter(e=>e.fresh);
  const appr = fresh.filter(e=>e.status==="Disetujui");
  return { pending: expenses.filter(e=>e.status==="Menunggu").length, approved: 12+appr.length, rejected: 1+fresh.filter(e=>e.status==="Ditolak").length, total: 1248500+appr.reduce((n,e)=>n+e.amount,0) };
}
function expensesPage() {
  const owner = role==="owner";
  const s = expenseStats(), f = expenseFilter;
  const rows = expenses.filter(e=>(f.status==="all"||e.status===f.status)&&(f.category==="all"||e.category===f.category)&&(!f.from||e.date>=f.from)&&(!f.to||e.date<=f.to));
  const sel = (k,v) => f[k]===v ? "selected" : "";
  const kind = { Menunggu:"warn", Disetujui:"", Ditolak:"danger" };
  return `${heading("Pengeluaran Operasional", owner ? "Tinjau pengajuan, verifikasi bukti, dan catat pengeluaran toko." : "Ajukan pengeluaran operasional dan pantau status persetujuan.", owner ? button("＋ Catat Pengeluaran", "new-expense") : button("＋ Ajukan Pengeluaran", "new-expense"))}
    <div class="grid stats">${stat("Total pengeluaran",rupiah(s.total),"Bulan Desember 2026","↘")}${stat("Menunggu persetujuan",`${s.pending} pengajuan`,"Perlu verifikasi pemilik","◷")}${stat("Disetujui",`${s.approved} pengajuan`,"Bulan berjalan","✓")}${stat("Ditolak",`${s.rejected} pengajuan`,"Bulan berjalan","×")}</div>
    ${owner?(s.pending?`<div class="notice warn" style="margin-bottom:15px"><b>Perlu ditinjau:</b> Ada ${s.pending} pengajuan pengeluaran yang menunggu persetujuan Anda.</div>`:""):`<div class="notice" style="margin-bottom:15px">Setiap pengajuan akan dikirim ke Pemilik Toko untuk diverifikasi. Lampirkan bukti agar proses lebih cepat.</div>`}
    <div class="toolbar"><select class="filter-select" data-expfilter="status"><option value="all" ${sel("status","all")}>Semua status</option><option value="Menunggu" ${sel("status","Menunggu")}>Menunggu Persetujuan</option><option value="Disetujui" ${sel("status","Disetujui")}>Disetujui</option><option value="Ditolak" ${sel("status","Ditolak")}>Ditolak</option></select><select class="filter-select" data-expfilter="category"><option value="all" ${sel("category","all")}>Semua kategori</option><option value="Operasional" ${sel("category","Operasional")}>Operasional</option><option value="Perlengkapan" ${sel("category","Perlengkapan")}>Perlengkapan</option><option value="Logistik" ${sel("category","Logistik")}>Logistik</option><option value="Lainnya" ${sel("category","Lainnya")}>Lainnya</option></select><div class="toolbar-spacer"></div><input class="date-input" type="date" value="${f.from}" data-expfilter="from"><span>—</span><input class="date-input" type="date" value="${f.to}" data-expfilter="to"></div>
    <div class="card table-card"><div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Rincian pengeluaran</th><th>Kategori</th><th>Diajukan oleh</th><th>Nominal</th><th>Bukti</th><th>Status</th>${owner?'<th>Aksi</th>':''}</tr></thead><tbody>
    ${rows.map(e=>`<tr><td>${fmtDate(e.date)}</td><td><b>${esc(e.title)}</b><small class="product-meta">${esc(e.note)}</small></td><td>${esc(e.category)}</td><td>${esc(e.by)}</td><td><b>${rupiah(e.amount)}</b></td><td><button class="text-link" data-action="view-proof" data-id="${e.id}">Lihat bukti ↗</button></td><td>${badge(e.status,kind[e.status])}</td>${owner?(e.status==="Menunggu"?`<td><button class="text-link" data-action="review-expense" data-id="${e.id}">Tinjau</button></td>`:'<td>—</td>'):''}</tr>`).join("")||`<tr><td colspan="${owner?8:7}" class="empty-note">Tidak ada pengeluaran sesuai filter.</td></tr>`}
    </tbody></table></div><div class="table-footer"><span>Menampilkan ${rows.length} pengeluaran</span><span>Total periode <b style="color:var(--ink)">${rupiah(rows.reduce((n,e)=>n+e.amount,0))}</b></span></div></div>`;
}
function stockLogRows(limit) {
  return stockLog.slice(0,limit).map(l=>`<tr><td>${l.time}</td><td>${esc(l.name)}</td><td>${badge(l.type,l.kind)}</td><td>${l.change}</td><td>${l.balance} unit</td><td>${l.by}</td></tr>`).join("");
}
function saleRows(q) {
  q = (q||"").toLowerCase();
  return products.filter(p=>p.stock>0&&p.status==="Aktif"&&p.name.toLowerCase().includes(q)).map(p=>`<tr><td><div class="product-name"><span class="product-thumb">${p.icon}</span>${esc(p.name)}</div></td><td>${rupiah(p.price)}</td><td>${p.stock}</td><td><button class="btn btn-light btn-sm" data-action="add-cart" data-name="${esc(p.name)}">＋ Tambah</button></td></tr>`).join("")||'<tr><td colspan="4" class="empty-note">Produk tidak ditemukan.</td></tr>';
}
function reportsPage() {
  const es = expenseStats();
  return `${heading("Laporan Toko", "Pantau performa penjualan, persediaan, retur, dan pengeluaran.", `${button("Cetak Laporan", "print-report", "light")} ${button("↓ Export CSV", "export-report")}`)}
    <div class="toolbar"><label style="font-size:10px;color:var(--muted)">Periode laporan</label><input class="date-input" id="report-from" type="date" value="2026-12-01"><span>—</span><input class="date-input" id="report-to" type="date" value="2026-12-02"><button class="btn btn-light" data-action="apply-report">Terapkan</button></div>
    <div class="grid stats">${stat("Total penjualan","Rp 18.420.500","01–02 Desember 2026","↗")}${stat("Transaksi","246","Rata-rata Rp 74.880","▣")}${stat("Pengeluaran",rupiah(es.total),es.approved+" pengajuan disetujui","↘")}${stat("Retur produk","4 unit","Nilai retur Rp 286.000","↶")}</div>
    <div class="grid dashboard-grid"><section class="card panel"><div class="panel-head"><div><h2 class="panel-title">Pratinjau data laporan toko</h2><p class="panel-subtitle">Rekap berdasarkan periode yang dipilih</p></div>${badge("01–02 Des 2026","info")}</div>
      <div class="table-wrap"><table><thead><tr><th>Jenis laporan</th><th>Jumlah data</th><th>Nilai / ringkasan</th><th>Terakhir diperbarui</th><th>Status</th></tr></thead><tbody><tr><td><b>Rekap penjualan</b></td><td>246 transaksi</td><td>Rp 18.420.500</td><td>Hari ini, 10:15</td><td>${badge("Siap")}</td></tr><tr><td><b>Arsip transaksi</b></td><td>246 transaksi</td><td>Metode: Tunai, QRIS</td><td>Hari ini, 10:15</td><td>${badge("Siap")}</td></tr><tr><td><b>Persediaan & retur</b></td><td>192 SKU · 4 retur</td><td>${products.filter(p=>p.stock<=p.min).length} stok rendah</td><td>Hari ini, 10:12</td><td>${badge("Siap")}</td></tr><tr><td><b>Pengeluaran operasional</b></td><td>${es.approved} pengajuan</td><td>${rupiah(es.total)}</td><td>Hari ini, 09:58</td><td>${badge("Siap")}</td></tr></tbody></table></div>
      </section><section class="card panel"><div class="panel-head"><div><h2 class="panel-title">Ringkasan periode</h2><p class="panel-subtitle">Angka kunci operasional</p></div></div><div class="activity-list"><div class="activity"><i class="activity-dot"></i><div class="activity-copy">Penjualan bersih<b style="display:block">Rp 18.420.500</b></div></div><div class="activity"><i class="activity-dot" style="background:var(--orange);box-shadow:0 0 0 4px var(--orange-soft)"></i><div class="activity-copy">Rata-rata transaksi<b style="display:block">Rp 74.880</b></div></div><div class="activity"><i class="activity-dot" style="background:var(--blue);box-shadow:0 0 0 4px var(--blue-soft)"></i><div class="activity-copy">Metode pembayaran terbanyak<b style="display:block">Tunai · 68%</b></div></div></div></section></div>`;
}
function render() {
  if(role==="cashier"&&activePage==="products")activePage="inventory";
  if(role==="cashier"&&["returns","reports"].includes(activePage))activePage="dashboard";
  document.querySelectorAll(".nav-item").forEach(el => el.classList.toggle("active", el.dataset.page===activePage));
  document.querySelectorAll(".owner-only").forEach(el => el.hidden = role!=="owner");
  document.getElementById("crumb-title").textContent = titles[activePage];
  document.getElementById("sidebar-role").textContent = role==="owner" ? "Pemilik Toko" : "Kasir";
  const page = { dashboard, products:productsPage, sales:salesPage, inventory:inventoryPage, returns:returnsPage, expenses:expensesPage, reports:reportsPage }[activePage];
  document.getElementById("expense-nav-count").textContent = expenses.filter(e=>e.status==="Menunggu").length;
  document.getElementById("inventory-nav-count").textContent = products.filter(p=>p.stock<=p.min).length;
  content.innerHTML = page();
  if(activePage==="products") bindProductFilters();
  if(activePage==="inventory") bindStockFilter();
  if(activePage==="sales") bindSaleSearch();
  document.getElementById("sidebar").classList.remove("open");
}
function bindProductFilters() {
  const search=document.getElementById("product-search"), filter=document.getElementById("product-filter");
  const update=()=>{ const q=search.value.toLowerCase(); const f=filter.value; const rows=products.filter(p=>(p.name.toLowerCase().includes(q)||p.category.toLowerCase().includes(q))&&(f==="all"||(f==="low"?p.stock<=p.min:p.status===f))); document.getElementById("product-table").innerHTML=productTable(rows); };
  search.addEventListener("input",update); filter.addEventListener("change",update);
}
function stockRowsFiltered() {
  const q=document.getElementById("stock-search").value.toLowerCase(), cat=document.getElementById("stock-category").value.toLowerCase();
  return products.filter(p=>(p.name.toLowerCase().includes(q)||p.category.toLowerCase().includes(q))&&(!cat||p.category.toLowerCase().includes(cat)));
}
function bindStockFilter() {
  const search=document.getElementById("stock-search"), category=document.getElementById("stock-category");
  const update=()=>{const rows=stockRowsFiltered();document.getElementById("stock-table").innerHTML=role==="owner"?productTable(rows):stockTable(rows);};
  search.addEventListener("input",update); category.addEventListener("change",update);
}
let cart={};
function syncCart() {
  Object.keys(cart).forEach(name=>{
    const p=products.find(x=>x.name===name);
    if(!p||p.status!=="Aktif"||p.stock<=0){delete cart[name];return;}
    cart[name].price=p.price;
    if(cart[name].qty>p.stock)cart[name].qty=p.stock;
  });
}
const cartTotal=()=>Object.values(cart).reduce((n,v)=>n+v.qty*v.price,0);
function bindSaleSearch() {
  const search=document.getElementById("sale-search");
  search.addEventListener("input",()=>{document.getElementById("sale-products").innerHTML=saleRows(search.value);});
  updateCart();
}
function updateCart() {
  const lineRoot=document.getElementById("cart-lines"); if(!lineRoot)return;
  syncCart();
  const lines=Object.entries(cart);
  const quantity=lines.reduce((n,[,v])=>n+v.qty,0);
  const total=cartTotal();
  document.getElementById("cart-count").textContent=`${quantity} item`;
  document.getElementById("cart-subtotal").textContent=rupiah(total);
  document.getElementById("cart-total").textContent=rupiah(total);
  lineRoot.innerHTML=lines.length?lines.map(([name,v])=>`<div style="display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--line);font-size:10px"><span style="flex:1"><b>${esc(name)}</b><small class="product-meta">${rupiah(v.price)} / unit</small></span><button class="text-link" data-action="cart-minus" data-name="${esc(name)}">−</button><b>${v.qty}</b><button class="text-link" data-action="cart-plus" data-name="${esc(name)}">＋</button><b style="min-width:73px;text-align:right">${rupiah(v.qty*v.price)}</b></div>`).join(""):'<div class="empty-note">Belum ada produk dipilih.<br><small>Pilih produk di sebelah kiri untuk memulai.</small></div>';
  document.getElementById("pay-button").innerHTML=button("Lanjut ke Pembayaran →","checkout","primary",quantity?"":"disabled");
}
function toast(message) {
  const root=document.getElementById("toast-root");
  root.innerHTML=`<div class="toast"><span class="toast-icon">✓</span><span>${esc(message)}</span></div>`;
  clearTimeout(window.toastTimer); window.toastTimer=setTimeout(()=>root.innerHTML="",3200);
}
function closeModal() { document.getElementById("overlay-root").innerHTML=""; }
function openModal(title, subtitle, body) {
  document.getElementById("overlay-root").innerHTML=`<div class="modal-backdrop" id="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-head"><div><h2>${title}</h2><p>${subtitle}</p></div><button class="close-modal" data-action="close-modal" aria-label="Tutup">×</button></div><div class="modal-body">${body}</div></section></div>`;
}
const input=(label,name,placeholder="",type="text",opts="")=>`<div class="field"><label for="${name}">${label}</label><input id="${name}" name="${name}" type="${type}" placeholder="${placeholder}" ${opts}></div>`;
const productOptions=()=>products.map(p=>`<option value="${esc(p.name)}">${esc(p.name)}</option>`).join("");
function productModal() {
  openModal("Tambah produk baru","Lengkapi informasi produk untuk ditambahkan ke katalog.",`<form id="product-form"><div class="form-grid">${input("Nama produk","product-name-input","Contoh: Tepung Terigu Premium")}<div class="field"><label>Kategori / satuan</label><select name="category"><option>Bahan kue · 1 kg</option><option>Cokelat · 1 kg</option><option>Dairy · 227 gr</option><option>Dekorasi · 100 gr</option></select></div>${input("Harga beli","buy-price","Contoh: 12000","number",'min="0"')}${input("Harga jual","sell-price","Contoh: 15000","number",'min="0"')}${input("Stok awal","initial-stock","Jumlah unit","number",'min="0"')}${input("Batas stok minimum","min-stock","Contoh: 5","number",'min="0"')}${input("Tanggal kedaluwarsa","expiry-date","","date")}<div class="field"><label>Status produk</label><select name="status"><option>Aktif</option><option>Nonaktif</option></select></div></div><div class="form-actions"><button type="button" class="btn btn-light" data-action="close-modal">Batal</button><button class="btn btn-primary" type="submit">Simpan Produk</button></div></form>`);
}
function paymentModal() {
  syncCart();
  const total=cartTotal();
  if(!total){toast("Keranjang masih kosong.");updateCart();return;}
  openModal("Proses pembayaran","Pastikan nominal pembayaran dan kembalian sudah sesuai.",`<form id="payment-form"><div class="notice" style="margin-bottom:15px">Total tagihan <b style="margin-left:auto">${rupiah(total)}</b></div><div class="form-grid"><div class="field"><label>Metode pembayaran</label><select id="payment-method"><option>Tunai</option><option>QRIS</option><option>Transfer bank</option></select></div>${input("Nominal diterima","amount-paid",rupiah(total),"number","value='"+total+"' min='0'")}</div><div class="notice warn" id="change-due" style="margin-top:13px">Kembalian <b style="margin-left:auto">Rp 0</b></div><div class="form-actions"><button type="button" class="btn btn-light" data-action="close-modal">Kembali</button><button class="btn btn-primary" type="submit">✓ Tandai Lunas</button></div></form>`);
  const amount=document.getElementById("amount-paid");
  amount.addEventListener("input",()=>{const due=Math.max(0,Number(amount.value)-total);document.getElementById("change-due").innerHTML=`Kembalian <b style="margin-left:auto">${rupiah(due)}</b>`;});
}
function newExpenseModal() {
  openModal("Ajukan pengeluaran","Lampirkan bukti dan rincian agar pengajuan mudah diverifikasi.",`<form id="expense-form"><div class="form-grid">${input("Nominal pengeluaran","expense-amount","Contoh: 85000","number",'min="0"')}<div class="field"><label>Kategori</label><select id="expense-category"><option>Operasional</option><option>Perlengkapan</option><option>Logistik</option><option>Lainnya</option></select></div><div class="field full"><label>Rincian pengeluaran</label><textarea id="expense-note" required placeholder="Jelaskan kebutuhan atau keperluan pengeluaran"></textarea></div><div class="field full"><label>Lampiran bukti pengeluaran</label><input type="file" id="expense-file" accept="image/*,.pdf"><span class="field-help">Format JPG, PNG, atau PDF · Maksimal 5 MB</span></div></div><div class="form-actions"><button type="button" class="btn btn-light" data-action="close-modal">Batal</button><button type="submit" class="btn btn-primary">Kirim Pengajuan</button></div></form>`);
}
function adjustModal() {
  openModal("Koreksi stok","Catat saldo baru dengan alasan yang dapat ditelusuri.",`<form id="adjust-form"><div class="form-grid"><div class="field full"><label>Produk</label><select id="adjust-product">${productOptions()}</select></div><div class="field"><label>Saldo saat ini</label><input id="current-stock" readonly value="${products[0].stock} unit"></div>${input("Saldo stok baru","new-stock","Jumlah unit","number",'min="0"')}<div class="field full"><label>Alasan koreksi</label><textarea required placeholder="Contoh: hasil hitung fisik berbeda dengan sistem"></textarea></div></div><div class="notice" style="margin-top:13px">Perubahan stok <b id="stock-delta" style="margin-left:auto">0 unit</b></div><div class="form-actions"><button type="button" class="btn btn-light" data-action="close-modal">Batal</button><button type="submit" class="btn btn-primary">Simpan Koreksi</button></div></form>`);
  const select=document.getElementById("adjust-product"), current=document.getElementById("current-stock"), next=document.getElementById("new-stock"), delta=document.getElementById("stock-delta");
  const update=()=>{const p=products.find(x=>x.name===select.value);current.value=p.stock+" unit";const d=Number(next.value||p.stock)-p.stock;delta.textContent=(d>=0?"+":"")+d+" unit";};
  select.addEventListener("change",update);next.addEventListener("input",update);
}
function repackModal() {
  openModal("Repack produk","Konversi stok sumber dan periksa saldo sebelum menyimpan.",`<form id="repack-form"><div class="form-grid"><div class="field full"><label>Produk sumber</label><select id="repack-product">${productOptions()}</select></div><div class="field"><label>Saldo sumber saat ini</label><input id="repack-balance" readonly value="${products[0].stock} unit"></div>${input("Jumlah sumber yang dipakai","source-qty","Contoh: 1","number",'min="1"')} ${input("Hasil kemasan baru","pack-output","Contoh: 10","number",'min="0"')}<div class="field"><label>Saldo sumber setelah repack</label><input id="repack-result" readonly value="${products[0].stock} unit"></div><div class="field full"><label>Catatan repack</label><input placeholder="Ukuran atau rincian repack"></div></div><div class="form-actions"><button type="button" class="btn btn-light" data-action="close-modal">Batal</button><button type="submit" class="btn btn-primary">Simpan Repack</button></div></form>`);
  const select=document.getElementById("repack-product"), qty=document.getElementById("source-qty"), balance=document.getElementById("repack-balance"), result=document.getElementById("repack-result");
  const update=()=>{const p=products.find(x=>x.name===select.value);balance.value=p.stock+" unit";result.value=Math.max(0,p.stock-Number(qty.value||0))+" unit";};
  select.addEventListener("change",update);qty.addEventListener("input",update);
}
function priceModal() {
  openModal("Ubah harga produk","Pilih produk dan tetapkan harga jual terbaru.",`<form id="price-form"><div class="form-grid"><div class="field full"><label>Produk</label><select id="price-product-select">${productOptions()}</select></div><div class="field"><label>Harga beli saat ini</label><input id="current-buy" readonly></div><div class="field"><label>Harga jual saat ini</label><input id="current-price" readonly></div>${input("Harga jual baru","new-price","Contoh: 15000","number",'min="0"')}</div><div class="form-actions"><button type="button" class="btn btn-light" data-action="close-modal">Batal</button><button type="submit" class="btn btn-primary">Simpan Harga</button></div></form>`);
  const select=document.getElementById("price-product-select");
  const update=()=>{const p=products.find(x=>x.name===select.value);document.getElementById("current-buy").value=rupiah(p.buy);document.getElementById("current-price").value=rupiah(p.price);document.getElementById("new-price").value=p.price;};
  select.addEventListener("change",update);update();
}
function returnModal() {
  openModal("Catat pre-retur / retur","Catat kondisi produk, alasan, dan jumlah yang dikembalikan.",`<form id="return-form"><div class="form-grid"><div class="field full"><label>Produk</label><select id="return-product">${productOptions()}</select></div>${input("Jumlah produk","return-qty","Jumlah unit","number",'min="1"')}<div class="field"><label>Status pencatatan</label><select id="return-status"><option>Pre-retur</option><option>Retur dikirim</option><option>Retur selesai</option></select></div><div class="field full"><label>Alasan retur</label><textarea id="return-reason" required placeholder="Produk mendekati kedaluwarsa, rusak, dll."></textarea></div></div><div class="form-actions"><button type="button" class="btn btn-light" data-action="close-modal">Batal</button><button type="submit" class="btn btn-primary">Simpan Catatan</button></div></form>`);
}
function exportCSV() {
  const es=expenseStats();
  const rows=[
    ["Jenis laporan","Jumlah data","Nilai / ringkasan"],
    ["Rekap penjualan","246 transaksi","Rp 18.420.500"],
    ["Arsip transaksi","246 transaksi","Metode: Tunai, QRIS"],
    ["Persediaan & retur","192 SKU · 4 retur",products.filter(p=>p.stock<=p.min).length+" stok rendah"],
    ["Pengeluaran operasional",es.approved+" pengajuan",rupiah(es.total)],
    [],
    ["Produk","Kategori","Harga beli","Harga jual","Stok","Min. stok","Kedaluwarsa","Status"],
    ...products.map(p=>[p.name,p.category,p.buy,p.price,p.stock,p.min,p.expiry,p.status]),
    [],
    ["Tanggal","Pengeluaran","Kategori","Diajukan oleh","Nominal","Status"],
    ...expenses.map(e=>[fmtDate(e.date),e.title,e.category,e.by,e.amount,e.status])
  ];
  const csv="\ufeff"+rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(",")).join("\r\n");
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
  a.download="laporan-toko-lotus.csv";
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function handleAction(action, el) {
  const name=el.dataset.name;
  if(action==="add-product") productModal();
  if(action==="new-sale") {activePage="sales";render();}
  if(action==="add-cart") {const p=products.find(x=>x.name===name);if(!p)return;cart[name]=cart[name]||{qty:0,price:p.price};if(cart[name].qty<p.stock)cart[name].qty++;else toast("Jumlah melebihi stok yang tersedia.");updateCart();}
  if(action==="cart-plus") {const p=products.find(x=>x.name===name);if(!p||!cart[name])return;if(cart[name].qty<p.stock)cart[name].qty++;else toast("Jumlah melebihi stok yang tersedia.");updateCart();}
  if(action==="cart-minus") {if(!cart[name])return;cart[name].qty--;if(cart[name].qty<=0)delete cart[name];updateCart();}
  if(action==="checkout") paymentModal();
  if(action==="close-modal") closeModal();
  if(action==="new-expense") newExpenseModal();
  if(action==="adjust-stock") adjustModal();
  if(action==="repack") repackModal();
  if(action==="price-product") priceModal();
  if(action==="edit-product") {
    const p=products.find(x=>x.name===name); if(!p)return;
    openModal("Kelola produk",esc(name),`<div class="notice">Status saat ini: <b>${p.status}</b>. Perubahan status akan memengaruhi ketersediaan produk untuk transaksi.</div><div class="form-grid" style="margin-top:15px"><div class="field"><label>Status produk</label><select id="status-select"><option ${p.status==="Aktif"?"selected":""}>Aktif</option><option ${p.status==="Nonaktif"?"selected":""}>Nonaktif</option></select></div><div class="field"><label>Harga jual</label><input value="${rupiah(p.price)}" readonly></div></div><div class="form-actions"><button class="btn btn-light" data-action="close-modal">Batal</button><button class="btn btn-primary" data-action="save-status" data-name="${esc(name)}">Simpan Status</button></div>`);
  }
  if(action==="save-status") {const p=products.find(x=>x.name===name);if(!p)return;p.status=document.getElementById("status-select").value;closeModal();render();toast(`Status kelola ${p.name} berhasil diperbarui.`);}
  if(action==="new-return") returnModal();
  if(action==="approve-return") {const r=returns[Number(el.dataset.index)];if(!r)return;r.status="Selesai";render();toast(`Pre-retur ${r.short} ditindaklanjuti dan ditandai selesai.`);}
  if(action==="review-expense") {
    const e=expenses.find(x=>x.id===Number(el.dataset.id)); if(!e)return;
    openModal("Verifikasi pengeluaran",`${esc(e.title)} · diajukan ${esc(e.by.split(" · ")[0])}, ${fmtDate(e.date)}`,`<div class="notice warn">Nominal <b style="margin-left:auto">${rupiah(e.amount)}</b></div><p style="font-size:11px;color:var(--muted);line-height:1.6">${esc(e.note)} · Lampiran bukti tersedia untuk ditinjau.</p><div class="form-actions"><button class="btn btn-danger" data-action="reject-expense" data-id="${e.id}">Tolak</button><button class="btn btn-primary" data-action="approve-expense" data-id="${e.id}">Setujui Pengeluaran</button></div>`);
  }
  if(action==="approve-expense"||action==="reject-expense") {
    const e=expenses.find(x=>x.id===Number(el.dataset.id)); if(!e||e.status!=="Menunggu")return;
    e.status=action==="approve-expense"?"Disetujui":"Ditolak"; e.fresh=true;
    closeModal();render();toast(action==="approve-expense"?"Pengeluaran disetujui dan tercatat pada laporan toko.":"Pengajuan pengeluaran ditolak. Status telah diperbarui.");
  }
  if(action==="view-proof") {
    const e=expenses.find(x=>x.id===Number(el.dataset.id));
    openModal("Bukti pengeluaran",`Lampiran transaksi · ${e?fmtDate(e.date):"02 Desember 2026"}`,`<div class="notice">🧾　${e&&e.file?`Bukti <b>${esc(e.file)}</b> tersimpan dan siap ditinjau pemilik toko.`:"Bukti pengeluaran tersimpan dan siap ditinjau pemilik toko."}</div>`);
  }
  if(action==="stock-history") openModal("Riwayat stok","Seluruh catatan pergerakan stok",`<div class="table-wrap"><table><thead><tr><th>Waktu</th><th>Produk</th><th>Jenis</th><th>Perubahan</th><th>Saldo akhir</th><th>Petugas</th></tr></thead><tbody>${stockLogRows(stockLog.length)}</tbody></table></div>`);
  if(action==="archive-sales") openModal("Arsip transaksi","Transaksi penjualan hari ini",`<div class="table-wrap"><table><thead><tr><th>No. transaksi</th><th>Waktu</th><th>Kasir</th><th>Metode</th><th>Total</th></tr></thead><tbody>${salesLog.map(s=>`<tr><td><b>${s.no}</b></td><td>${s.time}</td><td>${esc(s.by)}</td><td>${esc(s.method)}</td><td>${rupiah(s.total)}</td></tr>`).join("")}</tbody></table></div>`);
  if(action==="apply-report") {
    const from=document.getElementById("report-from").value, to=document.getElementById("report-to").value;
    if(!from||!to||from>to){toast("Periode laporan tidak valid. Pastikan tanggal awal tidak melebihi tanggal akhir.");return;}
    toast("Data laporan diperbarui sesuai periode yang dipilih.");
  }
  if(action==="export-report") {exportCSV();toast("Laporan toko berhasil diekspor ke CSV.");}
  if(action==="print-report") {toast("Laporan dikirim ke dialog cetak.");window.print();}
  if(action==="print-receipt") {document.body.classList.add("receipt-print");window.print();}
  if(action==="notifications") {const n=products.filter(p=>p.stock<=p.min).length, e=expenses.filter(x=>x.status==="Menunggu").length;toast(`Ada ${e} pengeluaran dan ${n} produk yang perlu perhatian.`);}
}
window.addEventListener("afterprint",()=>document.body.classList.remove("receipt-print"));
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeModal();});
document.addEventListener("click",event=>{
  const pageButton=event.target.closest("[data-page]");
  if(pageButton){activePage=pageButton.dataset.page;render();return;}
  const actionButton=event.target.closest("[data-action]");
  if(actionButton){handleAction(actionButton.dataset.action,actionButton);return;}
  if(event.target.id==="modal-backdrop")closeModal();
});
document.addEventListener("change",event=>{
  const t=event.target; if(!t.dataset)return;
  if(t.dataset.expfilter){expenseFilter[t.dataset.expfilter]=t.value;render();}
  else if("retfilter" in t.dataset){returnFilter=t.value;render();}
});
document.addEventListener("submit",event=>{
  event.preventDefault();
  const id=event.target.id;
  if(id==="product-form"){
    const fd=new FormData(event.target);
    const date=fd.get("expiry-date");const dt=date?new Date(date+"T00:00:00"):null;
    const p={name:(fd.get("product-name-input")||"").trim(),category:fd.get("category"),buy:Number(fd.get("buy-price")),price:Number(fd.get("sell-price")),stock:Math.floor(Number(fd.get("initial-stock"))),min:Math.floor(Number(fd.get("min-stock"))),expiry:dt?dt.toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"}):"—",status:fd.get("status"),icon:"🧁"};
    if(!p.name||!(p.price>0)){toast("Nama produk dan harga jual wajib diisi.");return;}
    if(!(p.buy>=0)||!(p.stock>=0)||!(p.min>=0)){toast("Harga beli, stok awal, dan stok minimum tidak boleh negatif.");return;}
    if(products.some(x=>x.name.toLowerCase()===p.name.toLowerCase())){toast("Produk dengan nama tersebut sudah terdaftar.");return;}
    products.unshift(p);if(p.stock>0)logStock(p.name,"Stok masuk","",p.stock,p.stock);
    closeModal();render();toast("Produk berhasil disimpan dan siap dikelola.");
  } else if(id==="payment-form"){
    syncCart();
    const paid=Number(document.getElementById("amount-paid").value);const total=cartTotal();
    if(!total){closeModal();render();toast("Keranjang kosong atau stok berubah. Silakan pilih produk kembali.");return;}
    if(!(paid>=total)){toast("Nominal pembayaran belum mencukupi.");return;}
    const method=document.getElementById("payment-method").value;
    const no="TRX-"+String(nextTrx++).padStart(4,"0"), time=clock(), cashier=staff();
    const items=Object.entries(cart);
    items.forEach(([name,v])=>{const p=products.find(x=>x.name===name);p.stock-=v.qty;logStock(name,"Penjualan","info",-v.qty,p.stock);});
    salesLog.unshift({no,time,by:cashier,total,method});salesToday+=total;txToday++;
    recentActs.unshift(`<div class="activity"><i class="activity-dot"></i><div class="activity-copy"><b>Penjualan #${no}</b> berhasil dibayar ${rupiah(total)}<small>${time} · Kasir ${esc(cashier)}</small></div></div>`);
    const receipt=`<div class="receipt"><div class="receipt-head"><h3>Toko Bahan Kue Lotus</h3><p>Jl. Demang Lebar Daun, Palembang<br>Telp. (0711) 123456</p></div><div class="receipt-rule"></div><div class="receipt-meta">No. Transaksi: ${no}<br>Tanggal: 02 Desember 2026, ${time}<br>Kasir: ${esc(cashier)}</div><div class="receipt-rule"></div>${items.map(([name,v])=>`<div class="receipt-total"><span>${esc(name)}<br>${v.qty} × ${rupiah(v.price)}</span><b>${rupiah(v.qty*v.price)}</b></div>`).join("")}<div class="receipt-total grand"><span>Total</span><span>${rupiah(total)}</span></div><div class="receipt-total"><span>Bayar (${esc(method)})</span><span>${rupiah(paid)}</span></div><div class="receipt-total"><span>Kembalian</span><span>${rupiah(paid-total)}</span></div><div class="receipt-rule"></div><div class="receipt-head"><p>Terima kasih telah berbelanja 🙏<br>Semoga harimu manis!</p></div></div><div class="form-actions"><button class="btn btn-light" data-action="close-modal">Tutup</button><button class="btn btn-primary" data-action="print-receipt">▣ Cetak Struk</button></div>`;
    cart={};render();openModal("Pembayaran berhasil · LUNAS","Stok telah diperbarui dan transaksi tersimpan.",receipt);toast("Transaksi berhasil dibayar. Struk siap dicetak.");
  } else if(id==="expense-form"){
    const amount=Number(document.getElementById("expense-amount").value);
    const note=document.getElementById("expense-note").value.trim();
    if(!(amount>0)){toast("Nominal pengeluaran harus lebih besar dari Rp 0.");return;}
    if(!note){toast("Rincian pengeluaran wajib diisi.");return;}
    const file=document.getElementById("expense-file").files[0];
    if(file&&file.size>5*1024*1024){toast("Ukuran lampiran melebihi 5 MB.");return;}
    const owner=role==="owner";
    expenses.unshift({id:nextExpenseId++,date:"2026-12-02",title:note.length>60?note.slice(0,57)+"…":note,note:owner?"Dicatat pemilik toko":"Diajukan kasir",category:document.getElementById("expense-category").value,by:owner?"Amelia · Pemilik":"Dinda · Kasir",amount,status:owner?"Disetujui":"Menunggu",fresh:true,file:file?file.name:""});
    expenseFilter={...expenseFilter,status:"all",category:"all"};
    closeModal();render();toast(owner?"Pengeluaran berhasil dicatat dan disetujui.":"Pengajuan pengeluaran berhasil dicatat · Menunggu persetujuan.");
  } else if(id==="adjust-form"){
    const p=products.find(x=>x.name===document.getElementById("adjust-product").value);const val=document.getElementById("new-stock").value;const next=Math.floor(Number(val));
    if(val===""||!(next>=0)){toast("Saldo stok baru wajib diisi dan tidak boleh negatif.");return;}
    const delta=next-p.stock;
    if(delta===0){toast("Saldo stok baru sama dengan saldo saat ini.");return;}
    p.stock=next;logStock(p.name,"Koreksi","neutral",delta,next);
    closeModal();render();toast(`Koreksi stok ${p.name} berhasil disimpan.`);
  } else if(id==="price-form"){
    const p=products.find(x=>x.name===document.getElementById("price-product-select").value);const price=Number(document.getElementById("new-price").value);
    if(!price||price<=0){toast("Harga jual harus lebih besar dari Rp 0.");return;}
    p.price=price;closeModal();render();toast(`Harga jual ${p.name} berhasil diperbarui.`);
  } else if(id==="repack-form"){
    const p=products.find(x=>x.name===document.getElementById("repack-product").value);const used=Math.floor(Number(document.getElementById("source-qty").value));
    if(!(used>0)||used>p.stock){toast("Jumlah sumber harus diisi dan tidak boleh melebihi saldo stok.");return;}
    p.stock-=used;logStock(p.name,"Repack","",-used,p.stock);
    closeModal();render();toast(`Repack dicatat. Saldo ${p.name} sekarang ${p.stock} unit.`);
  } else if(id==="return-form"){
    const p=products.find(x=>x.name===document.getElementById("return-product").value);const qty=Math.floor(Number(document.getElementById("return-qty").value));
    const reason=document.getElementById("return-reason").value.trim();
    if(!(qty>0)||qty>p.stock){toast("Jumlah retur harus diisi dan tidak boleh melebihi saldo stok.");return;}
    if(!reason){toast("Alasan retur wajib diisi.");return;}
    const done=document.getElementById("return-status").value==="Retur selesai";
    p.stock-=qty;logStock(p.name,"Retur","warn",-qty,p.stock);
    returns.unshift({date:"02 Des 2026",name:p.name,short:p.name,qty,reason,status:done?"Selesai":"Menunggu",by:"Amelia",buy:p.buy,fresh:true});
    closeModal();render();toast("Catatan retur berhasil disimpan.");
  } else {
    closeModal();
  }
});
let authenticatedUser=null;
document.getElementById("active-role").addEventListener("change",event=>{
  if(authenticatedUser&&authenticatedUser.role==="cashier"&&event.target.value==="owner"){
    event.target.value="cashier";
    toast("Kasir tidak memiliki akses mode Pemilik Toko.");
    return;
  }
  role=event.target.value;
  if(role==="cashier"&&["reports","returns"].includes(activePage))activePage="dashboard";
  render();toast(role==="owner"?"Mode Pemilik Toko aktif · Akses penuh.":"Mode Kasir aktif · Fokus transaksi, cek stok, dan pengajuan.");
});
document.getElementById("mobile-menu").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("notification-button").addEventListener("click",()=>handleAction("notifications",{dataset:{}}));
document.getElementById("global-search").addEventListener("keydown",event=>{if(event.key==="Enter"){activePage=role==="owner"?"products":"inventory";render();const field=document.getElementById(role==="owner"?"product-search":"stock-search");field.value=event.target.value;field.dispatchEvent(new Event("input"));}});

async function showAuthenticatedApp(user) {
  authenticatedUser=user;
  role=user.role;
  document.querySelector(".user-mini strong").textContent=user.name;
  document.querySelector(".user-mini .avatar").textContent=user.initials;
  document.getElementById("active-role").value=role;
  document.getElementById("login-page").hidden=true;
  document.getElementById("app-shell").hidden=false;
  render();
}

async function checkSession() {
  try {
    const response=await fetch("/api/session",{headers:{Accept:"application/json"}});
    if(response.ok){
      showAuthenticatedApp(await response.json());
      return;
    }
  } catch {}
  document.getElementById("login-page").hidden=false;
  document.getElementById("app-shell").hidden=true;
}

document.getElementById("login-form").addEventListener("submit",async event=>{
  event.preventDefault();
  const form=new FormData(event.target);
  const submit=event.target.querySelector("button[type='submit']");
  const error=document.getElementById("login-error");
  submit.disabled=true;
  error.hidden=true;
  try {
    const response=await fetch("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:form.get("username"),password:form.get("password")})});
    const result=await response.json();
    if(!response.ok){error.textContent=result.message||"Login gagal.";error.hidden=false;return;}
    showAuthenticatedApp(result.user);
  } catch {
    error.textContent="Tidak dapat terhubung ke server. Coba lagi.";
    error.hidden=false;
  } finally {
    submit.disabled=false;
  }
});
document.getElementById("toggle-password").addEventListener("click",event=>{
  const field=document.getElementById("login-password");
  const show=field.type==="password";
  field.type=show?"text":"password";
  event.target.textContent=show?"Sembunyikan":"Lihat";
});
document.getElementById("logout-button").addEventListener("click",async ()=>{
  await fetch("/api/logout",{method:"POST"}).catch(()=>{});
  document.getElementById("login-form").reset();
  document.getElementById("login-page").hidden=false;
  document.getElementById("app-shell").hidden=true;
  activePage="dashboard";
});
checkSession();
