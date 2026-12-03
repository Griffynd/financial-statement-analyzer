// Trinh chieu slide. Tao boi: Ngo Ba Hung - Ngay: 2026-12-03 (v51)
// S = noi dung src/slide.json (build.py chen vao). Dia chi: slide.html#<id bo>/<so slide>
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let bo = S.bo[0], so = 0;

// v51b 2026-12-03 (Ngo Ba Hung): thiet ke lai - bia co so bai lon, but toan dang so nhat ky No/Co
const cau = s => esc(s).replace(/^(Câu \d+[.:])/, '<b>$1</b>').replace(/^(Căn cứ:)/, '<b>$1</b>');
const veBT = e => `<div class="bt">${e.ten ? `<p class="bt-ten">${esc(e.ten)}</p>` : ''}
  ${e.no.map(v => `<p class="bt-no"><span>Nợ</span>${esc(v)}</p>`).join('')}${e.co.map(v => `<p class="bt-co"><span>Có</span>${esc(v)}</p>`).join('')}</div>`;
// v53b 2026-12-03 (Ngo Ba Hung): cot toan so (bang anh huong BS, PL) can phai
const laSo = o => /^[\d.,()–\s]*$/.test(o);
function veBang(g) {
  const so = g.cot.map((_, j) => j > 0 && g.dong.every(d => laSo(String(d[j]))));
  const c = j => so[j] ? ' class="so"' : '';
  return `<table${g.dong.length > 7 ? ' class="dai"' : ''}><thead><tr>${g.cot.map((h, j) => `<th${c(j)}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${g.dong.map(d => `<tr>${d.map((o, j) => `<td${c(j)}>${esc(o)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function veSlide(s, i, n, b) {
  if (s.bia) return `<section class="slide bia">${b.so ? `<p class="bia-so" aria-hidden="true">${String(b.so).padStart(2, '0')}</p>` : ''}
    <h2>${esc(b.ten.replace(/^Bài \d+: /, ''))}</h2><p class="bia-phu">${esc(b.phu)}</p><p class="chan">Học hợp nhất báo cáo tài chính</p></section>`;
  const chinh = s.t === 'Ý chính';
  return `<section class="slide${chinh ? ' chinh' : ''}"><h2>${esc(s.t)}</h2><div class="than">`
    + (s.buoc ? `<ol class="buoc">${s.buoc.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : '')
    + (s.y ? (chinh ? `<p class="y-chinh">${esc(s.y[0])}</p>` : `<ul>${s.y.map(y => `<li>${cau(y)}</li>`).join('')}</ul>`) : '')
    + (s.bt ? `<div class="bts">${s.bt.map(veBT).join('')}</div>` : '')
    + (s.bang ? veBang(s.bang) : '')
    + `</div><p class="chan"><span>${esc(b.ten)}</span><span>${i + 1} / ${n}</span></p></section>`;
}
const dsSlide = b => [{ bia: 1 }, ...b.slide];

function veBo() {
  const ds = dsSlide(bo);
  $('khung').innerHTML = ds.map((s, i) => veSlide(s, i, ds.length, bo)).join('');
  $('tai-ppt').href = 'slide/' + bo.id + '.pptx';
  $('chon-bo').value = bo.id;
  document.title = bo.ten + ' · Slide';
  den(Math.min(so, ds.length - 1));
}
function den(i) {
  const tat = $('khung').children;
  so = Math.max(0, Math.min(i, tat.length - 1));
  [...tat].forEach((el, k) => el.classList.toggle('hien', k === so));
  $('dem').textContent = (so + 1) + ' / ' + tat.length;
  $('truoc').disabled = so === 0;
  $('sau').disabled = so === tat.length - 1;
  history.replaceState(null, '', '#' + bo.id + '/' + (so + 1));
}
function docDiaChi() {
  const [id, n] = decodeURIComponent(location.hash.slice(1)).split('/');
  bo = S.bo.find(b => b.id === id) || S.bo[0];
  so = (parseInt(n, 10) || 1) - 1;
  veBo();
}

$('chon-bo').innerHTML = S.bo.map(b => `<option value="${b.id}">${esc(b.ten)}</option>`).join('');
$('chon-bo').addEventListener('change', e => { bo = S.bo.find(b => b.id === e.target.value); so = 0; veBo(); });
$('truoc').addEventListener('click', () => den(so - 1));
$('sau').addEventListener('click', () => den(so + 1));
$('tai-pdf').addEventListener('click', () => window.print());
$('toan').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : $('khung').requestFullscreen());
$('khung').addEventListener('click', () => { if (document.fullscreenElement) den(so + 1); });
document.addEventListener('keydown', e => {
  if (e.target.closest?.('input, select, textarea')) return;
  if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); den(so + 1); }
  else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); den(so - 1); }
});
let x0 = null;
$('khung').addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
$('khung').addEventListener('touchend', e => {
  if (x0 === null) return;
  const d = e.changedTouches[0].clientX - x0; x0 = null;
  if (Math.abs(d) > 50) den(so + (d < 0 ? 1 : -1));
});
window.addEventListener('hashchange', docDiaChi);
docDiaChi();
