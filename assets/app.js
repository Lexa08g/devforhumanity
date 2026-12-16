// Data contoh. Ganti dengan data dari backend (mis. @json($projects) di Blade).
const rp = n => 'Rp' + n.toLocaleString('id-ID');
const P = [
  {n:'Rapor Baca', b:'Pendidikan', d:'Catatan kemampuan membaca murid SD yang tetap jalan tanpa internet.', t:'Laravel, PWA', h:'Butuh developer sinkronisasi data', m:2850000, s:2400000},
  {n:'Jadwal Posyandu', b:'Kesehatan', d:'Pengingat imunisasi dan timbang bulanan untuk kader dan orang tua.', t:'Flutter, Go', h:'Butuh penguji di Android lama', m:2100000, s:1800000},
  {n:'Titik Kumpul', b:'Kebencanaan', d:'Peta jalur evakuasi desa yang bisa dibuka saat jaringan putus.', t:'Next.js, Leaflet', h:'Butuh relawan pemetaan', m:1650000, s:1300000},
  {n:'Dapur Bersama', b:'Pengentasan kemiskinan', d:'Stok dan pembagian bahan pangan untuk dapur umum warga.', t:'Laravel, MySQL', h:'Butuh desainer antarmuka', m:1100000, s:700000},
  {n:'Lapor Banjir', b:'Kebencanaan', d:'Warga mengirim tinggi air per RT lewat pesan singkat.', t:'Go, PostgreSQL', h:'Butuh dokumentasi API', m:750000, s:0},
  {n:'Kamus Isyarat', b:'Pendidikan', d:'Video pendek bahasa isyarat daerah untuk dipakai di kelas.', t:'Vue, FFmpeg', h:'Butuh kontributor video', m:0, s:0},
];
const fee = p => Math.round(p.m * .007);
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* daftar proyek + filter */
const list = $('[data-projects]');
if (list) {
  let bidang = 'Semua', q = '';
  const draw = () => {
    let rows = P.filter(p => (bidang === 'Semua' || p.b === bidang) && (p.n + ' ' + p.t).toLowerCase().includes(q));
    const total = rows.length;
    if (list.dataset.limit) rows = rows.slice(0, +list.dataset.limit);
    list.innerHTML = rows.map(p => `
      <a href="${p.n === 'Rapor Baca' ? 'detail.html' : '#'}" ${p.n === 'Rapor Baca' ? '' : `data-demo="Di prototipe ini, halaman detail baru dibuat untuk Rapor Baca."`}
        class="group grid gap-x-8 gap-y-2 border-b border-line py-5 hover:bg-mist md:grid-cols-[minmax(0,1fr)_15rem_9rem] md:px-3">
        <div><p class="flex flex-wrap items-center gap-2"><span class="text-xl font-bold tracking-tight group-hover:text-blue">${p.n}</span><span class="verified">✓ Terverifikasi</span></p>
          <p class="mt-1 max-w-xl text-muted">${p.d}</p><p class="mt-1.5 text-sm">${p.b}, dibuat dengan ${p.t}</p></div>
        <p class="self-center text-sm font-semibold">${p.h}</p>
        <p class="self-center text-sm md:text-right"><b class="text-base">${rp(p.m)}</b> <span class="text-muted md:block">donasi masuk</span></p>
      </a>`).join('') || `<div class="py-12 text-center"><p class="font-bold">Belum ada proyek yang cocok.</p><p class="text-muted">Coba kata lain atau pilih bidang Semua.</p></div>`;
    const c = $('[data-count]'); if (c) c.textContent = total + ' proyek';
  };
  const f = $('[data-filters]');
  if (f) {
    f.innerHTML = ['Semua', ...new Set(P.map(p => p.b))].map(b => `<button class="rounded-md border border-line px-3 py-2 text-sm font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white" aria-pressed="${b === 'Semua'}">${b}</button>`).join('');
    f.onclick = e => { const x = e.target.closest('button'); if (!x) return; bidang = x.textContent; $$('button', f).forEach(y => y.setAttribute('aria-pressed', y === x)); draw(); };
    $('#q').oninput = e => { q = e.target.value.trim().toLowerCase(); draw(); };
  }
  draw();
}

/* batang alur dana */
const fund = $('[data-fund]');
if (fund) {
  const view = {
    salur: ['Sudah sampai ke penerima, per proyek', p => p.s],
    sisa: ['Tercatat, menunggu jadwal penyaluran berikutnya', p => p.m - fee(p) - p.s],
    biaya: ['Dipotong penyedia pembayaran (contoh tarif 0,7%)', fee],
  };
  const show = k => {
    $('[data-fund-note]', fund).textContent = view[k][0];
    $('[data-fund-list]', fund).innerHTML = P.filter(p => view[k][1](p) > 0).map(p => `<li class="flex justify-between gap-4 border-b border-line py-2"><span>${p.n}</span><b class="">${rp(view[k][1](p))}</b></li>`).join('');
    $$('.seg', fund).forEach(s => { const on = s.dataset.seg === k; s.setAttribute('aria-pressed', on); });
    $$('.leg', fund).forEach(s => s.classList.toggle('underline', s.dataset.seg === k));
  };
  fund.addEventListener('click', e => { const b = e.target.closest('[data-seg]'); if (b) show(b.dataset.seg); });
  show('salur');
}

/* tabel penyaluran + donatur */
const salur = $('[data-salur]');
if (salur) {
  const to = [['18 Nov 2026','Rapor Baca','SD percobaan (contoh)'],['25 Nov 2026','Jadwal Posyandu','Posyandu Melati (contoh)'],['2 Des 2026','Titik Kumpul','Karang Taruna desa (contoh)'],['9 Des 2026','Dapur Bersama','Dapur warga RW 04 (contoh)']];
  salur.innerHTML = to.map(([t,n,r]) => { const p = P.find(x => x.n === n); return `<tr class="border-b border-line"><td data-l="Tanggal" class="py-3 pr-4">${t}</td><td data-l="Proyek" class="pr-4 font-semibold">${n}</td><td data-l="Penerima" class="pr-4">${r}</td><td data-l="Jumlah" class="pr-4 text-right font-bold">${rp(p.s)}</td><td data-l="Bukti" class="text-right"><button class="link" data-demo="Di sini tampil bukti transfer untuk ${n}, dengan data pribadi disamarkan.">Lihat</button></td></tr>`; }).join('');
  $('[data-donors]').innerHTML = [['Kak Wira',25000,'Rapor Baca','Semoga cepat dipakai di sekolah lain.'],['Hamba Allah',10000,'Jadwal Posyandu',''],['made_dev',50000,'Titik Kumpul','Nanti saya bantu PR juga.'],['Anonim',5000,'Rapor Baca',''],['Bu Ayu',100000,'Dapur Bersama','Untuk dapur warga.'],['Anonim',10000,'Lapor Banjir','']]
    .map(([a,m,p,msg]) => `<li class="border-b border-line py-3"><div class="flex justify-between gap-4"><b>${a}</b><b class="">${rp(m)}</b></div><p class="text-sm text-muted">${p}${msg ? `. “${msg}”` : ''}</p></li>`).join('');
}

/* dialog (dipakai untuk info dan donasi) */
document.body.insertAdjacentHTML('beforeend', `<dialog id="dlg" aria-labelledby="dlg-t" class="m-auto max-h-[92dvh] w-[min(30rem,calc(100%-1.5rem))] rounded-lg p-0 text-ink shadow-2xl backdrop:bg-ink/70 max-sm:mb-0 max-sm:w-full max-sm:max-w-full max-sm:rounded-b-none"><div class="p-5 sm:p-7"></div></dialog>`);
const dlg = $('#dlg'), body = $('div', dlg);
const open = html => { body.innerHTML = html; if (!dlg.open) dlg.showModal(); };
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
document.addEventListener('click', e => {
  const d = e.target.closest('[data-demo]');
  if (d) { e.preventDefault(); open(`<h2 id="dlg-t" class="text-xl">Simulasi prototipe</h2><p class="mt-2">${d.dataset.demo}</p><button class="btn btn-blue mt-5 w-full" data-close>Tutup</button>`); }
  const g = e.target.closest('[data-get]');
  if (g) ask(g.dataset.get);
});

function done(kind, extra = '') {
  open(`${extra}<h2 id="dlg-t" class="text-2xl">${kind === 'ZIP' ? 'Unduhan dimulai' : 'Membuka GitHub'}</h2><p class="mt-2 text-muted">Ini simulasi, jadi tidak ada berkas yang benar-benar diambil.</p><button class="btn btn-blue mt-5 w-full" data-close>Selesai</button>`);
}
function ask(kind) {
  const next = kind === 'ZIP' ? 'unduh' : 'buka GitHub';
  open(`<h2 id="dlg-t" class="text-2xl">Mau dukung Rapor Baca?</h2><p class="mt-1 text-muted">Sukarela. Tanpa donasi pun kamu tetap bisa ${next}.</p>
  <form id="don" class="mt-5 space-y-4">
    <fieldset><legend class="mb-2 text-sm font-semibold">Nominal</legend><div class="grid grid-cols-4 gap-2">
      ${[5000,10000,25000,50000].map(v => `<label class="cursor-pointer rounded-md border border-line py-2.5 text-center text-sm font-bold has-checked:border-ink has-checked:bg-amber has-focus-visible:outline-3 has-focus-visible:outline-blue"><input class="sr-only" type="radio" name="n" value="${v}" ${v === 10000 ? 'checked' : ''}>${v/1000} rb</label>`).join('')}
    </div><input id="lain" type="number" min="1000" step="500" class="mt-2" placeholder="Nominal lain, minimal 1000" aria-label="Nominal lain"></fieldset>
    <label class="block text-sm font-semibold">Nama atau nama samaran<input id="nm" class="mt-1 font-normal" maxlength="40" placeholder="Kosongkan untuk Anonim"></label>
    <label class="block text-sm font-semibold">Pesan (boleh kosong)<textarea class="mt-1 font-normal" rows="2" maxlength="140"></textarea></label>
    <div class="grid gap-2"><button class="btn btn-amber">Lanjut ke QRIS</button><button type="button" id="skip" class="btn btn-line">Lewati dan ${next}</button></div>
  </form>`);
  $('#skip').onclick = () => done(kind);
  $('#lain').oninput = e => { if (e.target.value) $$('[name=n]').forEach(r => r.checked = false); };
  $('#don').onchange = e => { if (e.target.name === 'n') $('#lain').value = ''; };
  $('#don').onsubmit = e => {
    e.preventDefault();
    const amt = +($('#lain').value || $('[name=n]:checked')?.value || 0), who = esc($('#nm').value.trim() || 'Anonim');
    if (amt < 1000) return $('#lain').focus();
    pay(kind, amt, who);
  };
}
function pay(kind, amt, who) {
  // Pola hiasan, sengaja bukan QR asli
  let cells = '';
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) if (Math.abs(Math.sin(x*12.9898 + y*78.233) * 43758.5453 % 1) > .52) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  open(`<h2 id="dlg-t" class="text-2xl">Pindai untuk membayar</h2><p class="mt-1 text-3xl font-extrabold">${rp(amt)}</p>
  <div class="relative mx-auto mt-4 w-52"><svg viewBox="-1 -1 23 23" class="w-full border border-line" fill="#132046" role="img" aria-label="Gambar QR contoh">${cells}</svg><span class="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-amber py-1 text-center text-sm font-extrabold">QR contoh, bukan pembayaran</span></div>
  <p class="mt-4 text-sm text-muted">Biaya penyedia pembayaran (contoh 0,7%) ${rp(Math.round(amt*.007))} dipotong dari donasi. Sisanya ${rp(amt - Math.round(amt*.007))} dicatat untuk Rapor Baca.</p>
  <div class="mt-4 grid gap-2"><button id="ok" class="btn btn-blue">Simulasikan pembayaran berhasil</button><button id="back" class="btn btn-line">Ganti nominal</button></div>`);
  $('#back').onclick = () => ask(kind);
  $('#ok').onclick = () => done(kind, `<p class="mb-5 rounded-md bg-green-soft p-4 text-sm"><b class="text-green">Pembayaran berhasil.</b><br>Terima kasih, ${who}. ${rp(amt)} tercatat dengan nomor contoh DFH-1214-0087.</p>`);
}
