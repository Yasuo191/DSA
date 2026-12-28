// ==================== THEME ====================
const themeBtn = document.getElementById('themeBtn');
if (localStorage.getItem('algo_theme') === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark');
  themeBtn.textContent = 'Sáng';
}
themeBtn.addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  if (isDark) {
    document.documentElement.removeAttribute('data-theme');
    themeBtn.textContent = 'Tối';
    localStorage.setItem('algo_theme', 'light');
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeBtn.textContent = 'Sáng';
    localStorage.setItem('algo_theme', 'dark');
  }
  renderGrowth(); renderInt(); renderBFS();
});

// ==================== FILTER & SEARCH ====================
const pills = document.querySelectorAll('.pill');
const chapters = document.querySelectorAll('.chapter');
const searchInput = document.getElementById('searchInput');
const clearSearch = document.getElementById('clearSearch');
const searchCount = document.getElementById('searchCount');
const emptyState = document.getElementById('emptyState');
let activeFilter = 'all';

function applyFilterAndSearch() {
  const q = searchInput.value.trim().toLowerCase();
  clearSearch.style.display = q ? 'inline' : 'none';
  let visibleCards = 0;

  chapters.forEach(ch => {
    const matchFilter = (activeFilter === 'all' || activeFilter === ch.dataset.chapter);
    if (!matchFilter) { ch.classList.add('hidden'); return; }
    let chVisible = 0;
    ch.querySelectorAll('.searchable').forEach(item => {
      const text = (item.textContent + ' ' + (item.dataset.keywords || '')).toLowerCase();
      if (!q || text.includes(q)) {
        item.classList.remove('hidden'); chVisible++; visibleCards++;
      } else {
        item.classList.add('hidden');
      }
    });
    ch.classList.toggle('hidden', chVisible === 0);
  });
  searchCount.textContent = q ? `${visibleCards} kết quả` : '';
  emptyState.style.display = visibleCards === 0 ? 'block' : 'none';
}

pills.forEach(p => p.addEventListener('click', () => {
  pills.forEach(x => x.classList.remove('active'));
  p.classList.add('active'); activeFilter = p.dataset.filter; applyFilterAndSearch();
}));
searchInput.addEventListener('input', applyFilterAndSearch);
clearSearch.addEventListener('click', () => { searchInput.value = ''; applyFilterAndSearch(); searchInput.focus(); });
document.addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement !== searchInput) { e.preventDefault(); searchInput.focus(); }
  if (e.key === 'Escape' && document.activeElement === searchInput) { searchInput.value = ''; applyFilterAndSearch(); searchInput.blur(); }
});

// Active TOC highlight on scroll
const tocItems = document.querySelectorAll('.toc-item');
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) tocItems.forEach(i => i.classList.toggle('active', i.dataset.target === entry.target.id));
  });
}, { rootMargin: '-120px 0px -65% 0px' });
chapters.forEach(ch => observer.observe(ch));

// ==================== VIZ 1: GROWTH CHART ====================
const nSlider = document.getElementById('nSlider');
function renderGrowth() {
  const n = parseInt(nSlider.value, 10);
  document.getElementById('nVal').textContent = n;
  const b1 = n * (n + 1) / 2;
  const k = Math.floor(Math.log2(n)) + 1;
  const b2 = k * k;
  const total = b1 + b2;
  document.getElementById('b1Val').textContent = b1.toLocaleString('vi-VN');
  document.getElementById('b2Val').textContent = b2.toLocaleString('vi-VN');
  document.getElementById('ratioVal').textContent = ((b1 / total) * 100).toFixed(1) + '%';

  const w = 700, h = 230, pad = 36;
  let p1 = '', p2 = '';
  for (let i = 1; i <= n; i++) {
    const x = pad + ((i - 1) / Math.max(n - 1, 1)) * (w - 2 * pad);
    const y1 = h - pad - ((i * (i + 1) / 2) / Math.max(b1, 10)) * (h - 2 * pad);
    const ki = Math.floor(Math.log2(i)) + 1;
    const y2 = h - pad - ((ki * ki) / Math.max(b1, 10)) * (h - 2 * pad);
    p1 += `${x.toFixed(1)},${y1.toFixed(1)} `;
    p2 += `${x.toFixed(1)},${y2.toFixed(1)} `;
  }
  const s = getComputedStyle(document.documentElement);
  document.getElementById('growthSvg').innerHTML = `
    <line x1="${pad}" y1="${h - pad}" x2="${w - pad}" y2="${h - pad}" stroke="${s.getPropertyValue('--border-strong').trim()}"/>
    <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${h - pad}" stroke="${s.getPropertyValue('--border-strong').trim()}"/>
    <polyline fill="none" stroke="${s.getPropertyValue('--accent').trim()}" stroke-width="3" points="${p1}"/>
    <polyline fill="none" stroke="${s.getPropertyValue('--green').trim()}" stroke-width="3" points="${p2}"/>
    <text x="${w - pad - 185}" y="${pad + 14}" fill="${s.getPropertyValue('--accent').trim()}" font-size="13">Khối 1: n(n+1)/2</text>
    <text x="${w - pad - 185}" y="${pad + 34}" fill="${s.getPropertyValue('--green').trim()}" font-size="13">Khối 2: (⌊log₂n⌋+1)²</text>`;
  document.getElementById('growthLog').innerHTML = `Tại <strong>n = ${n}</strong>: Tổng <code>count = ${total.toLocaleString('vi-VN')}</code>. Hạng <code>n(n+1)/2</code> chiếm <strong>${((b1 / total) * 100).toFixed(1)}%</strong> → độ phức tạp tiệm cận là <strong>Θ(n²)</strong>.`;
}
nSlider.addEventListener('input', renderGrowth); renderGrowth();

// ==================== VIZ 2: 11 ACTIVITIES ====================
const acts = [
  { id:'a1', s:1, f:4 }, { id:'a2', s:3, f:5 }, { id:'a3', s:0, f:6 },
  { id:'a4', s:5, f:7 }, { id:'a5', s:3, f:9 }, { id:'a6', s:5, f:9 },
  { id:'a7', s:6, f:10 }, { id:'a8', s:8, f:11 }, { id:'a9', s:8, f:12 },
  { id:'a10', s:2, f:14 }, { id:'a11', s:12, f:16 }
];
const intSteps = [
  { chosen:[0], rej:[], cur:0, log:'Khởi tạo: chọn <strong>a1 (s=1, f=4)</strong>, cập nhật <code>k = 1, f₁ = 4</code>.' },
  { chosen:[0], rej:[1], cur:1, log:'m=2: xét <strong>a2 (3, 5)</strong> → Bỏ (<code>s₂=3 &lt; f₁=4</code>).' },
  { chosen:[0], rej:[1,2], cur:2, log:'m=3: xét <strong>a3 (0, 6)</strong> → Bỏ (<code>s₃=0 &lt; f₁=4</code>).' },
  { chosen:[0,3], rej:[1,2], cur:3, log:'m=4: xét <strong>a4 (5, 7)</strong> → <strong>Chọn</strong> (<code>s₄=5 ≥ f₁=4, k=4, f₄=7</code>).' },
  { chosen:[0,3], rej:[1,2,4], cur:4, log:'m=5: xét <strong>a5 (3, 9)</strong> → Bỏ (<code>s₅=3 &lt; f₄=7</code>).' },
  { chosen:[0,3], rej:[1,2,4,5], cur:5, log:'m=6: xét <strong>a6 (5, 9)</strong> → Bỏ (<code>s₆=5 &lt; f₄=7</code>).' },
  { chosen:[0,3], rej:[1,2,4,5,6], cur:6, log:'m=7: xét <strong>a7 (6, 10)</strong> → Bỏ (<code>s₇=6 &lt; f₄=7</code>).' },
  { chosen:[0,3,7], rej:[1,2,4,5,6], cur:7, log:'m=8: xét <strong>a8 (8, 11)</strong> → <strong>Chọn</strong> (<code>s₈=8 ≥ f₄=7, k=8, f₈=11</code>).' },
  { chosen:[0,3,7], rej:[1,2,4,5,6,8], cur:8, log:'m=9: xét <strong>a9 (8, 12)</strong> → Bỏ (<code>s₉=8 &lt; f₈=11</code>).' },
  { chosen:[0,3,7], rej:[1,2,4,5,6,8,9], cur:9, log:'m=10: xét <strong>a10 (2, 14)</strong> → Bỏ (<code>s₁₀=2 &lt; f₈=11</code>).' },
  { chosen:[0,3,7,10], rej:[1,2,4,5,6,8,9], cur:10, log:'m=11: xét <strong>a11 (12, 16)</strong> → <strong>Chọn</strong> (<code>s₁₁=12 ≥ f₈=11</code>). Kết quả tối ưu: <strong>{a₁, a₄, a₈, a₁₁}</strong> (4 hoạt động)!' }
];
let intIdx = 0;
function renderInt() {
  const st = intSteps[intIdx];
  document.getElementById('intStep').textContent = `${intIdx + 1}/${intSteps.length}`;
  document.getElementById('intPrev').disabled = intIdx === 0;
  document.getElementById('intNext').disabled = intIdx === intSteps.length - 1;
  document.getElementById('intLog').innerHTML = st.log;
  const s = getComputedStyle(document.documentElement), cBorder = s.getPropertyValue('--border-strong').trim(), cText = s.getPropertyValue('--text').trim();
  let html = '';
  for (let t = 0; t <= 16; t += 2) {
    const x = 60 + t * 39;
    html += `<line x1="${x}" y1="14" x2="${x}" y2="296" stroke="${cBorder}" stroke-dasharray="2,3"/>`;
    html += `<text x="${x - 4}" y="314" font-size="12.5" fill="${cText}">${t}</text>`;
  }
  acts.forEach((a, i) => {
    const x1 = 60 + a.s * 39, x2 = 60 + a.f * 39, y = 18 + i * 25;
    let fill = s.getPropertyValue('--surface-subtle').trim(), stroke = cBorder;
    if (st.chosen.includes(i)) { fill = s.getPropertyValue('--green-soft').trim(); stroke = s.getPropertyValue('--green').trim(); }
    else if (st.rej.includes(i)) { fill = s.getPropertyValue('--red-soft').trim(); stroke = s.getPropertyValue('--red').trim(); }
    html += `<text x="14" y="${y + 15}" font-size="13.5" font-weight="600" fill="${cText}">${a.id}</text>`;
    html += `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="19" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="${st.cur === i ? 2.5 : 1.5}"/>`;
    html += `<text x="${x1 + 5}" y="${y + 14}" font-size="11.5" fill="${cText}">(${a.s},${a.f})</text>`;
  });
  document.getElementById('intervalSvg').innerHTML = html;
}
document.getElementById('intPrev').onclick = () => { if (intIdx > 0) { intIdx--; renderInt(); } };
document.getElementById('intNext').onclick = () => { if (intIdx < intSteps.length - 1) { intIdx++; renderInt(); } };
document.getElementById('intEnd').onclick = () => { intIdx = intSteps.length - 1; renderInt(); };
document.getElementById('intReset').onclick = () => { intIdx = 0; renderInt(); };
renderInt();

// ==================== VIZ 3: MERGE SORT ====================
const msSteps = [
  { groups: [[38,27,43,3,9,82,10]], cls:'active', log:'Mảng ban đầu: <code>[38, 27, 43, 3, 9, 82, 10]</code>.' },
  { groups: [[38,27,43],[3,9,82,10]], cls:'active', log:'<strong>Divide 1 (3+4):</strong> <code>[38, 27, 43]</code> và <code>[3, 9, 82, 10]</code>.' },
  { groups: [[38],[27,43],[3,9],[82,10]], cls:'active', log:'<strong>Divide 2:</strong> Chia đôi mỗi nửa.' },
  { groups: [[38],[27],[43],[3],[9],[82],[10]], cls:'pivot', log:'<strong>Base case:</strong> 7 mảng đơn đã tự sắp xếp.' },
  { groups: [[38],[27,43],[3,9],[10,82]], cls:'done', log:'<strong>Merge 1:</strong> Trộn từng cặp mảng con tăng dần.' },
  { groups: [[27,38,43],[3,9,10,82]], cls:'done', log:'<strong>Merge 2:</strong> Trộn thành 2 mảng tăng dần.' },
  { groups: [[3,9,10,27,38,43,82]], cls:'done', log:'<strong>Hoàn tất:</strong> <code>[3, 9, 10, 27, 38, 43, 82]</code>.' }
];
let msIdx = 0;
function renderMS() {
  const st = msSteps[msIdx];
  document.getElementById('msStep').textContent = `${msIdx}/${msSteps.length - 1}`;
  document.getElementById('msPrev').disabled = msIdx === 0;
  document.getElementById('msNext').disabled = msIdx === msSteps.length - 1;
  document.getElementById('msLog').innerHTML = st.log;
  document.getElementById('msDisplay').innerHTML = `<div class="arr-row">` + st.groups.map(g =>
    `<div class="arr-group">` + g.map(v => `<div class="cell ${st.cls}">${v}</div>`).join('') + `</div>`).join('') + `</div>`;
}
document.getElementById('msPrev').onclick = () => { if (msIdx > 0) { msIdx--; renderMS(); } };
document.getElementById('msNext').onclick = () => { if (msIdx < msSteps.length - 1) { msIdx++; renderMS(); } };
document.getElementById('msReset').onclick = () => { msIdx = 0; renderMS(); };
renderMS();

// ==================== VIZ 4: QUICK SORT ====================
const qsSteps = [
  { arr:[5,2,8,1,3], p:0, c:-1, log:'Khởi tạo mảng <code>[5, 2, 8, 1, 3]</code>, chọn chốt <strong>pivot = 5</strong>.' },
  { arr:[5,2,8,1,3], p:0, c:1, log:'Xét <code>2 ≤ 5</code> → giữ ở vùng bên trái.' },
  { arr:[5,2,8,1,3], p:0, c:2, log:'Xét <code>8 &gt; 5</code> → bỏ qua (vùng bên phải).' },
  { arr:[5,2,1,8,3], p:0, c:3, log:'Xét <code>1 ≤ 5</code> → hoán đổi <code>8</code> và <code>1</code>.' },
  { arr:[5,2,1,3,8], p:0, c:4, log:'Xét <code>3 ≤ 5</code> → hoán đổi <code>8</code> và <code>3</code>.' },
  { arr:[3,2,1,5,8], p:3, c:-1, done:true, log:'Đưa chốt <code>5</code> về đúng vị trí → phân hoạch hợp lệ: <strong>[3, 2, 1, 5, 8]</strong>.' }
];
let qsIdx = 0;
function renderQS() {
  const st = qsSteps[qsIdx];
  document.getElementById('qsStep').textContent = `${qsIdx}/${qsSteps.length - 1}`;
  document.getElementById('qsPrev').disabled = qsIdx === 0;
  document.getElementById('qsNext').disabled = qsIdx === qsSteps.length - 1;
  document.getElementById('qsLog').innerHTML = st.log;
  document.getElementById('qsDisplay').innerHTML = `<div class="arr-row">` + st.arr.map((v, i) => {
    const cls = st.done && i === st.p ? 'done' : i === st.p ? 'pivot' : i === st.c ? 'active' : '';
    return `<div class="cell ${cls}">${v}</div>`;
  }).join('') + `</div>`;
}
document.getElementById('qsPrev').onclick = () => { if (qsIdx > 0) { qsIdx--; renderQS(); } };
document.getElementById('qsNext').onclick = () => { if (qsIdx < qsSteps.length - 1) { qsIdx++; renderQS(); } };
document.getElementById('qsReset').onclick = () => { qsIdx = 0; renderQS(); };
renderQS();

// ==================== VIZ 5: KNAPSACK 0-1 ====================
const kpItems = [{w:2,v:3},{w:3,v:4},{w:4,v:5}], kpW = 5;
const kpDP = Array.from({length:4}, () => Array(kpW+1).fill(0));
const kpSteps = [{i:0, c:0, log:'Khởi tạo hàng 0 (0 vật): tất cả <code>dp[0][c] = 0</code>.'}];
for (let i=1; i<=3; i++) {
  const {w, v} = kpItems[i-1];
  for (let c=0; c<=kpW; c++) {
    let val = kpDP[i-1][c];
    let msg = `Vật ${i} (${w},${v}), <code>c=${c}</code>: `;
    if (w <= c && kpDP[i-1][c-w] + v > val) {
      val = kpDP[i-1][c-w] + v;
      msg += `Chọn → <code>max(${kpDP[i-1][c]}, ${kpDP[i-1][c-w]}+${v}) = ${val}</code>.`;
    } else if (w <= c) msg += `Không chọn tốt hơn → giữ <code>${val}</code>.`;
    else msg += `<code>w=${w} &gt; c=${c}</code> → giữ <code>${val}</code>.`;
    kpDP[i][c] = val; kpSteps.push({i, c, log:msg});
  }
}
kpSteps.push({i:3, c:5, done:true, log:'<strong>Hoàn tất!</strong> <code>dp[3][5] = 7</code> (Chọn Vật 1 và Vật 2: tổng trọng lượng 5, tổng giá trị 7).'});
let kpIdx = 0;
function renderKP() {
  const st = kpSteps[kpIdx];
  document.getElementById('kpStep').textContent = `${kpIdx}/${kpSteps.length - 1}`;
  document.getElementById('kpPrev').disabled = kpIdx === 0;
  document.getElementById('kpNext').disabled = kpIdx === kpSteps.length - 1;
  document.getElementById('kpLog').innerHTML = st.log;
  let html = '<table class="dp-table"><thead><tr><th>i \ c</th>' + [0,1,2,3,4,5].map(c=>`<th>${c}</th>`).join('') + '</tr></thead><tbody>';
  for (let i=0; i<=3; i++) {
    html += `<tr><th>${i===0?'0 (∅)':`Vật ${i} (${kpItems[i-1].w},${kpItems[i-1].v})`}</th>`;
    for (let c=0; c<=kpW; c++) {
      const filled = i===0 || i < st.i || (i === st.i && c <= st.c);
      const cls = st.done && i===3 && c===5 ? 'dp-path' : (!st.done && i===st.i && c===st.c && i>0 ? 'dp-cur' : '');
      html += `<td class="${cls}">${filled ? kpDP[i][c] : '·'}</td>`;
    }
    html += '</tr>';
  }
  document.getElementById('kpTableWrap').innerHTML = html + '</tbody></table>';
}
document.getElementById('kpPrev').onclick = () => { if (kpIdx > 0) { kpIdx--; renderKP(); } };
document.getElementById('kpNext').onclick = () => { if (kpIdx < kpSteps.length - 1) { kpIdx++; renderKP(); } };
document.getElementById('kpEnd').onclick = () => { kpIdx = kpSteps.length - 1; renderKP(); };
document.getElementById('kpReset').onclick = () => { kpIdx = 0; renderKP(); };
renderKP();

// ==================== VIZ 6: LCS ====================
const lcsX='ABCBDAB', lcsY='BDCABA', m=7, n=6;
const lcsDP = Array.from({length:m+1}, () => Array(n+1).fill(0));
for (let i=1; i<=m; i++) for (let j=1; j<=n; j++)
  lcsDP[i][j] = lcsX[i-1]===lcsY[j-1] ? lcsDP[i-1][j-1]+1 : Math.max(lcsDP[i-1][j], lcsDP[i][j-1]);
let lcsRow = 0;
function renderLCS() {
  document.getElementById('lcsStep').textContent = `${lcsRow}/${m+1}`;
  document.getElementById('lcsPrev').disabled = lcsRow === 0;
  document.getElementById('lcsNext').disabled = lcsRow === m+1;
  document.getElementById('lcsLog').innerHTML = lcsRow===0 ? 'Khởi tạo hàng 0 và cột 0 bằng 0.' :
    lcsRow<=m ? `Đã điền xong hàng <strong>i=${lcsRow} ('${lcsX[lcsRow-1]}')</strong>.` :
    '<strong>Hoàn tất!</strong> Độ dài LCS = <code>dp[7][6] = 4</code> (dãy <strong>BCBA</strong>).';
  let html = '<table class="dp-table"><thead><tr><th></th><th>∅</th>' + lcsY.split('').map(ch=>`<th>${ch}</th>`).join('') + '</tr></thead><tbody>';
  for (let i=0; i<=m; i++) {
    html += `<tr><th>${i===0?'∅':lcsX[i-1]}</th>`;
    for (let j=0; j<=n; j++) {
      const show = i===0 || j===0 || i<=Math.min(lcsRow,m);
      const cls = lcsRow===m+1 && i===m && j===n ? 'dp-path' : (i===lcsRow && j>0 && lcsRow>0 ? 'dp-cur' : '');
      html += `<td class="${cls}">${show ? lcsDP[i][j] : '·'}</td>`;
    }
    html += '</tr>';
  }
  document.getElementById('lcsTableWrap').innerHTML = html + '</tbody></table>';
}
document.getElementById('lcsPrev').onclick = () => { if (lcsRow > 0) { lcsRow--; renderLCS(); } };
document.getElementById('lcsNext').onclick = () => { if (lcsRow < m+1) { lcsRow++; renderLCS(); } };
document.getElementById('lcsReset').onclick = () => { lcsRow = 0; renderLCS(); };
renderLCS();

// ==================== VIZ 7: BFS ====================
const bfsNodes = { A:{x:85,y:110}, B:{x:240,y:48}, C:{x:240,y:172}, D:{x:420,y:48}, E:{x:420,y:172}, F:{x:575,y:110} };
const bfsEdges = [['A','B'],['A','C'],['B','D'],['C','E'],['D','F'],['E','F']];
const bfsSteps = [
  { cur:null, vis:['A'], d:{A:0}, log:'Bước 0: <code>Queue = [A]</code>, <code>d[A] = 0</code>.' },
  { cur:'A', vis:['A','B','C'], d:{A:0,B:1,C:1}, log:'Bước 1: Lấy <strong>A</strong> → phát hiện B, C. <code>Queue = [B, C]</code>.' },
  { cur:'B', vis:['A','B','C','D'], d:{A:0,B:1,C:1,D:2}, log:'Bước 2: Lấy <strong>B</strong> → phát hiện D. <code>Queue = [C, D]</code>.' },
  { cur:'C', vis:['A','B','C','D','E'], d:{A:0,B:1,C:1,D:2,E:2}, log:'Bước 3: Lấy <strong>C</strong> → phát hiện E. <code>Queue = [D, E]</code>.' },
  { cur:'D', vis:['A','B','C','D','E','F'], d:{A:0,B:1,C:1,D:2,E:2,F:3}, log:'Bước 4: Lấy <strong>D</strong> → phát hiện F. <code>Queue = [E, F]</code>.' },
  { cur:'E', vis:['A','B','C','D','E','F'], d:{A:0,B:1,C:1,D:2,E:2,F:3}, log:'Bước 5: Lấy <strong>E</strong> → không có đỉnh mới. <code>Queue = [F]</code>.' },
  { cur:'F', vis:['A','B','C','D','E','F'], d:{A:0,B:1,C:1,D:2,E:2,F:3}, log:'Bước 6: Lấy <strong>F</strong> → hoàn tất! <code>Queue = []</code>.' }
];
let bfsIdx = 0;
function renderBFS() {
  const st = bfsSteps[bfsIdx];
  document.getElementById('bfsStep').textContent = `${bfsIdx}/${bfsSteps.length - 1}`;
  document.getElementById('bfsPrev').disabled = bfsIdx === 0;
  document.getElementById('bfsNext').disabled = bfsIdx === bfsSteps.length - 1;
  document.getElementById('bfsLog').innerHTML = st.log;
  const s = getComputedStyle(document.documentElement);
  let html = '';
  bfsEdges.forEach(([u,v]) => html += `<line x1="${bfsNodes[u].x}" y1="${bfsNodes[u].y}" x2="${bfsNodes[v].x}" y2="${bfsNodes[v].y}" stroke="${s.getPropertyValue('--border-strong').trim()}" stroke-width="2.5"/>`);
  Object.entries(bfsNodes).forEach(([k,p]) => {
    const fill = st.cur===k ? s.getPropertyValue('--accent-soft').trim() : st.vis.includes(k) ? s.getPropertyValue('--green-soft').trim() : s.getPropertyValue('--surface').trim();
    const stroke = st.cur===k ? s.getPropertyValue('--accent').trim() : st.vis.includes(k) ? s.getPropertyValue('--green').trim() : s.getPropertyValue('--border-strong').trim();
    html += `<circle cx="${p.x}" cy="${p.y}" r="25" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>`;
    html += `<text x="${p.x-5}" y="${p.y+5}" font-size="15" font-weight="700" fill="${s.getPropertyValue('--text').trim()}">${k}</text>`;
    if (st.d[k] !== undefined) html += `<text x="${p.x-15}" y="${p.y+44}" font-size="13" fill="${s.getPropertyValue('--accent').trim()}">d=${st.d[k]}</text>`;
  });
  document.getElementById('bfsSvg').innerHTML = html;
}
document.getElementById('bfsPrev').onclick = () => { if (bfsIdx > 0) { bfsIdx--; renderBFS(); } };
document.getElementById('bfsNext').onclick = () => { if (bfsIdx < bfsSteps.length - 1) { bfsIdx++; renderBFS(); } };
document.getElementById('bfsReset').onclick = () => { bfsIdx = 0; renderBFS(); };
renderBFS();

// ==================== VIZ 8: DIJKSTRA (6 NODES - SLIDE) ====================
const dijRows = [
  {s:0, f:'–', d:['0','∞','∞','∞','∞','∞'], log:'Khởi tạo: <code>d[A] = 0</code>, các đỉnh khác = <code>∞</code>.'},
  {s:1, f:'A', d:['0','4','2','∞','∞','∞'], log:'Chốt <strong>A (0)</strong> → B=4, C=2.'},
  {s:2, f:'C', d:['0','3','2','10','12','∞'], log:'Chốt <strong>C (2)</strong> → giảm B=3, cập nhật D=10, E=12.'},
  {s:3, f:'B', d:['0','3','2','8','12','∞'], log:'Chốt <strong>B (3)</strong> → giảm D=8.'},
  {s:4, f:'D', d:['0','3','2','8','10','14'], log:'Chốt <strong>D (8)</strong> → giảm E=10, cập nhật F=14.'},
  {s:5, f:'E', d:['0','3','2','8','10','13'], log:'Chốt <strong>E (10)</strong> → giảm F=13.'},
  {s:6, f:'F', d:['0','3','2','8','10','13'], log:'Chốt <strong>F (13)</strong>. Hoàn tất: <strong>A → C → B → D → E → F</strong>.'}
];
let dijIdx = 0;
function renderDij() {
  document.getElementById('dijStep').textContent = `${dijIdx}/${dijRows.length - 1}`;
  document.getElementById('dijPrev').disabled = dijIdx === 0;
  document.getElementById('dijNext').disabled = dijIdx === dijRows.length - 1;
  document.getElementById('dijLog').innerHTML = dijRows[dijIdx].log;
  let html = '<table class="dp-table"><thead><tr><th>Bước</th><th>Đỉnh chốt</th><th>d[A]</th><th>d[B]</th><th>d[C]</th><th>d[D]</th><th>d[E]</th><th>d[F]</th></tr></thead><tbody>';
  for (let i=0; i<=dijIdx; i++) {
    const r = dijRows[i];
    html += `<tr class="${i===dijIdx?'dp-cur':''}"><td>${r.s}</td><td><strong>${r.f}</strong></td>${r.d.map(x=>`<td>${x}</td>`).join('')}</tr>`;
  }
  document.getElementById('dijTableWrap').innerHTML = html + '</tbody></table>';
}
document.getElementById('dijPrev').onclick = () => { if (dijIdx > 0) { dijIdx--; renderDij(); } };
document.getElementById('dijNext').onclick = () => { if (dijIdx < dijRows.length - 1) { dijIdx++; renderDij(); } };
document.getElementById('dijReset').onclick = () => { dijIdx = 0; renderDij(); };
renderDij();

// ==================== VIZ 9: DIJKSTRA (5 NODES - PRACTICE EXAM) ====================
const dij2Rows = [
  {s:'Khởi tạo', f:'–', d:['0','∞','∞','∞','∞'], log:'Nguồn A: <code>d[A]=0</code>, các đỉnh khác = <code>∞</code>.'},
  {s:1, f:'A', d:['0','4','2','∞','∞'], log:'Chốt <strong>A (0)</strong> → cập nhật B=4, C=2.'},
  {s:2, f:'C', d:['0','3','2','10','12'], log:'Chốt <strong>C (2)</strong> → giảm B=2+1=3; cập nhật D=2+8=10, E=2+10=12.'},
  {s:3, f:'B', d:['0','3','2','8','12'], log:'Chốt <strong>B (3)</strong> → giảm D=3+5=8.'},
  {s:4, f:'D', d:['0','3','2','8','10'], log:'Chốt <strong>D (8)</strong> → giảm E=8+2=10.'},
  {s:5, f:'E', d:['0','3','2','8','10'], log:'Chốt <strong>E (10)</strong>. Hoàn tất! Đường đi ngắn nhất A→E: <strong>A → C → B → D → E</strong> (chi phí 10).'}
];
let dij2Idx = 0;
function renderDij2() {
  document.getElementById('dij2Step').textContent = `${dij2Idx}/${dij2Rows.length - 1}`;
  document.getElementById('dij2Prev').disabled = dij2Idx === 0;
  document.getElementById('dij2Next').disabled = dij2Idx === dij2Rows.length - 1;
  document.getElementById('dij2Log').innerHTML = dij2Rows[dij2Idx].log;
  let html = '<table class="dp-table"><thead><tr><th>Bước</th><th>Đỉnh chốt</th><th>d(A)</th><th>d(B)</th><th>d(C)</th><th>d(D)</th><th>d(E)</th></tr></thead><tbody>';
  for (let i=0; i<=dij2Idx; i++) {
    const r = dij2Rows[i];
    html += `<tr class="${i===dij2Idx?'dp-cur':''}"><td>${r.s}</td><td><strong>${r.f}</strong></td>${r.d.map(x=>`<td>${x}</td>`).join('')}</tr>`;
  }
  document.getElementById('dij2TableWrap').innerHTML = html + '</tbody></table>';
}
document.getElementById('dij2Prev').onclick = () => { if (dij2Idx > 0) { dij2Idx--; renderDij2(); } };
document.getElementById('dij2Next').onclick = () => { if (dij2Idx < dij2Rows.length - 1) { dij2Idx++; renderDij2(); } };
document.getElementById('dij2Reset').onclick = () => { dij2Idx = 0; renderDij2(); };
renderDij2();