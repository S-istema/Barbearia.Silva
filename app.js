/* =========================================
   BARBEARIA SILVA — APP v3
   Reset secreto + Faturamento completo
   ========================================= */

const CFG = {
    BIN_ID:  '6a012c67adc21f119a802ed6',
    API_KEY: '$2a$10$zfLo4xQ0.IvfaaQaJbTDle3OU9eW24NU.iN7JbK9Ph9OpF0MiuRRu',
    BASE:    'https://api.jsonbin.io/v3',
    ADMIN_USER: 'Emanuel',
    ADMIN_PASS: '123456',
    WPP: '5500000000000',
    SLOT: 30,
    DEV_CODE: '120410',     // Código secreto para resetar
    DEV_TAPS: 5,            // Quantos toques para abrir
};

const SRV = [
    {id:1, nome:'Corte Social',    p:17,  d:30, ic:'fa-cut',        f:true},
    {id:2, nome:'Barba',              p:10,  d:10, ic:'fa-razor',      f:true},
    {id:3, nome:'Corte + Barba',      p:30,  d:40, ic:'fa-cut',        f:true},
    {id:4, nome:'Degradê',            p:20,  d:30, ic:'fa-cut',        f:true},
    {id:5, nome:'Degradê + Barba',    p:35,  d:45, ic:'fa-cut',        f:false},
    {id:6, nome:'Corte Infantil',     p:15,  d:25, ic:'fa-child',      f:false},
    {id:7, nome:'Sobrancelha',        p:5,  d:5, ic:'fa-eye',        f:false},
    {id:8, nome:'Pigmentação',        p:50,  d:40, ic:'fa-paint-brush',f:false},
    {id:9, nome:'Hidratação',         p:40,  d:30, ic:'fa-tint',       f:false},
    {id:10,nome:'Platinado',          p:80,  d:60, ic:'fa-star',       f:false},
    {id:11,nome:'Combo Completo',     p:95,  d:80, ic:'fa-gem',        f:true},
    {id:12,nome:'Hot Towel',          p:20,  d:15, ic:'fa-fire',       f:false},
];

const HRS = {
    0:null,
    1:[{s:'08:00',e:'12:00'},{s:'14:00',e:'18:00'}],
    2:[{s:'08:00',e:'12:00'},{s:'14:00',e:'18:00'}],
    3:[{s:'08:00',e:'12:00'},{s:'14:00',e:'18:00'}],
    4:[{s:'08:00',e:'12:00'},{s:'14:00',e:'18:00'}],
    5:[{s:'08:00',e:'12:00'},{s:'14:00',e:'18:00'}],
    6:[{s:'08:00',e:'17:00'}],
};

const S = {
    apts: [],
    bk: {step:1, srv:null, date:null, time:null},
    calDate: new Date(),
    lastBk: null,
    allSlots: [],
    isAdmin: false,
    countdownTimer: null,
    devTaps: 0,
    devTimer: null,
};

// ══════════════════════════════════════
// BOOT
// ══════════════════════════════════════
window.addEventListener('load', async () => {
    monitorNet();
    await loadData();
    initHome();
    initSrv();
    initCal();
    initDevTrigger();
    maskInit('fPhone');
    maskInit('searchFone');

    setTimeout(() => {
        document.getElementById('splash').classList.add('out');
        document.getElementById('app').style.display = 'block';
    }, 2400);
});

function monitorNet() {
    const b = document.getElementById('offlineBanner');
    window.addEventListener('offline', () => b.style.display = 'flex');
    window.addEventListener('online', () => { b.style.display = 'none'; loadData(); });
    if (!navigator.onLine) b.style.display = 'flex';
}

// ══════════════════════════════════════
// API
// ══════════════════════════════════════
async function loadData() {
    try {
        const r = await fetch(`${CFG.BASE}/b/${CFG.BIN_ID}/latest`, {
            headers: { 'X-Master-Key': CFG.API_KEY }
        });
        if (!r.ok) throw 0;
        const d = await r.json();
        S.apts = d.record.appointments || [];
        sync();
    } catch {
        const l = localStorage.getItem('bs');
        S.apts = l ? JSON.parse(l) : [];
    }
}

async function saveData() {
    sync();
    try {
        await fetch(`${CFG.BASE}/b/${CFG.BIN_ID}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'X-Master-Key': CFG.API_KEY,
            },
            body: JSON.stringify({ appointments: S.apts })
        });
    } catch {}
}

function sync() {
    localStorage.setItem('bs', JSON.stringify(S.apts));
}

// ══════════════════════════════════════
// BOTÃO SECRETO DEV
// ══════════════════════════════════════
function initDevTrigger() {
    const trigger = document.getElementById('devTrigger');
    trigger.addEventListener('click', () => {
        S.devTaps++;
        clearTimeout(S.devTimer);

        // Reset contagem após 3 segundos sem toque
        S.devTimer = setTimeout(() => { S.devTaps = 0; }, 3000);

        if (S.devTaps >= CFG.DEV_TAPS) {
            S.devTaps = 0;
            openDevPanel();
        }
    });

    // Input do código
    const codeInput = document.getElementById('devCode');
    codeInput.addEventListener('input', () => {
        const val = codeInput.value.replace(/\D/g, '');
        codeInput.value = val;
        document.getElementById('btnDevReset').disabled = val !== CFG.DEV_CODE;
    });
}

function openDevPanel() {
    document.getElementById('devPanel').style.display = 'flex';
    document.getElementById('devCode').value = '';
    document.getElementById('btnDevReset').disabled = true;
}

function closeDevPanel() {
    document.getElementById('devPanel').style.display = 'none';
}

async function devReset() {
    const code = document.getElementById('devCode').value;
    if (code !== CFG.DEV_CODE) {
        toast('Código incorreto!', 'error');
        return;
    }

    const btn = document.getElementById('btnDevReset');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Resetando...';

    try {
        // Limpa local
        localStorage.removeItem('bs');
        S.apts = [];

        // Limpa JSONBin
        await fetch(`${CFG.BASE}/b/${CFG.BIN_ID}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'X-Master-Key': CFG.API_KEY,
            },
            body: JSON.stringify({ appointments: [] })
        });

        closeDevPanel();
        toast('🧹 Sistema resetado com sucesso!', 'success');

        // Recarrega tudo
        setTimeout(() => location.reload(), 1500);

    } catch {
        toast('Erro ao resetar. Tente novamente.', 'error');
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-trash-alt"></i> RESETAR TUDO';
    }
}

// ══════════════════════════════════════
// NAV
// ══════════════════════════════════════
function showScreen(id) {
    const cur = document.querySelector('.screen.active');
    const nxt = document.getElementById(id);
    if (!nxt || cur === nxt) return;
    if (cur) {
        cur.classList.add('out');
        setTimeout(() => cur.classList.remove('active', 'out'), 280);
    }
    setTimeout(() => { nxt.classList.add('active'); onEnter(id); }, 60);
}

function onEnter(id) {
    if (id === 'screen-admin')     { renderAdminDay(); startCountdown(); }
    if (id === 'screen-historico') { renderHistStats(); renderHistList(); }
    if (id === 'screen-booking')   resetBooking();
    if (id === 'screen-horarios')  renderNowCard();
}

// ══════════════════════════════════════
// HOME
// ══════════════════════════════════════
function initHome() {
    renderBadge();
    renderFeat();
    renderNextSlot();
    renderQS();
    setInterval(renderBadge, 60000);
}

function renderBadge() {
    const el = document.getElementById('openBadge');
    if (isOpen()) {
        el.textContent = '● Aberta agora';
        el.className = 'open-badge aberto';
    } else {
        el.textContent = '● Fechada agora';
        el.className = 'open-badge fechado';
    }
}

function isOpen() {
    const n = new Date(), p = HRS[n.getDay()];
    if (!p) return false;
    const c = n.getHours() * 60 + n.getMinutes();
    return p.some(x => {
        const [sh,sm] = x.s.split(':').map(Number);
        const [eh,em] = x.e.split(':').map(Number);
        return c >= sh*60+sm && c < eh*60+em;
    });
}

function renderFeat() {
    document.getElementById('featuredServices').innerHTML = SRV.filter(s => s.f).map(s => `
        <div class="feat-card" onclick="goBookingWith(${s.id})">
            <div class="feat-icon"><i class="fas ${s.ic}"></i></div>
            <div class="feat-name">${s.nome}</div>
            <div class="feat-price">R$${s.p}</div>
        </div>`).join('');
}

function renderNextSlot() {
    const card = document.getElementById('nextSlotCard');
    const slot = nextFreeSlot();
    if (slot) {
        card.innerHTML = `<i class="fas fa-bolt"></i><span>Próximo horário livre: <strong>${slot}</strong></span>`;
        card.style.display = 'flex';
    } else {
        card.style.display = 'none';
    }
}

function renderQS() {
    const t = toISO(new Date());
    document.getElementById('qsToday').textContent = S.apts.filter(a => a.date === t && a.status !== 'cancelado').length;
}

function nextFreeSlot() {
    const now = new Date();
    for (let d = 0; d < 7; d++) {
        const dt = new Date(now); dt.setDate(now.getDate() + d);
        const dow = dt.getDay(), p = HRS[dow];
        if (!p) continue;
        const iso = toISO(dt);
        const bk = S.apts.filter(a => a.date === iso && a.status !== 'cancelado').map(a => a.time);
        for (const pr of p) {
            for (const t of genSlots(pr)) {
                if (bk.includes(t)) continue;
                if (d === 0) {
                    const [h, m] = t.split(':').map(Number);
                    if (h*60+m <= now.getHours()*60+now.getMinutes()) continue;
                }
                return `${t} (${d === 0 ? 'hoje' : d === 1 ? 'amanhã' : dNome(dow)})`;
            }
        }
    }
    return null;
}

function renderNowCard() {
    const el = document.getElementById('nowCard');
    const ds = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
    const n = new Date();
    if (isOpen()) {
        el.className = 'now-card open';
        el.innerHTML = `<i class="fas fa-check-circle"></i><div>Estamos abertos!<small>${ds[n.getDay()]} — atendendo agora</small></div>`;
    } else {
        el.className = 'now-card closed';
        el.innerHTML = `<i class="fas fa-times-circle"></i><div>Estamos fechados<small>${ds[n.getDay()]}</small></div>`;
    }
}

// ══════════════════════════════════════
// SERVIÇOS
// ══════════════════════════════════════
function initSrv() {
    document.getElementById('srvGrid').innerHTML = SRV.map(s => `
        <div class="srv-item" id="si${s.id}" onclick="selSrv(${s.id})">
            <div class="si-icon"><i class="fas ${s.ic}"></i></div>
            <div class="si-info">
                <div class="si-name">${s.nome}</div>
                <div class="si-dur"><i class="fas fa-clock"></i>${s.d} min</div>
            </div>
            <div class="si-price">R$${s.p}</div>
            <div class="si-chk"><i class="fas fa-check"></i></div>
        </div>`).join('');
}

function selSrv(id) {
    S.bk.srv = SRV.find(s => s.id === id);
    document.querySelectorAll('.srv-item').forEach(e => e.classList.remove('sel'));
    document.getElementById(`si${id}`).classList.add('sel');
}

// ══════════════════════════════════════
// CALENDÁRIO
// ══════════════════════════════════════
function initCal() {
    document.getElementById('btnPrevM').onclick = () => { S.calDate.setMonth(S.calDate.getMonth()-1); renderCal(); };
    document.getElementById('btnNextM').onclick = () => { S.calDate.setMonth(S.calDate.getMonth()+1); renderCal(); };
    renderCal();
}

function renderCal() {
    const ms = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
    const d = S.calDate, y = d.getFullYear(), m = d.getMonth();
    document.getElementById('calMY').textContent = `${ms[m]} ${y}`;
    const first = new Date(y,m,1).getDay(), total = new Date(y,m+1,0).getDate();
    const today = new Date(); today.setHours(0,0,0,0);
    let h = '';
    for (let i = 0; i < first; i++) h += '<div class="cday emp"></div>';
    for (let day = 1; day <= total; day++) {
        const dt = new Date(y,m,day), dow = dt.getDay(), past = dt < today, closed = HRS[dow] === null;
        const iso = toISO(dt), isT = dt.getTime() === today.getTime(), isSel = S.bk.date === iso;
        let c = 'cday';
        if (past || closed) c += ' dis';
        else {
            const sl = slotsForDay(dow), bk = S.apts.filter(a => a.date === iso && a.status !== 'cancelado').length;
            const pct = sl.length ? bk/sl.length : 0;
            if (pct >= 1) c += ' full'; else if (pct >= .5) c += ' busy'; else if (bk > 0) c += ' has-apt';
        }
        if (isT) c += ' today'; if (isSel) c += ' sel';
        const cl = (!past && !closed) ? `onclick="selDate('${iso}')"` : '';
        h += `<div class="${c}" ${cl}>${day}</div>`;
    }
    document.getElementById('calGrid').innerHTML = h;
}

function selDate(iso) {
    S.bk.date = iso; S.bk.time = null; renderCal();
}

// ══════════════════════════════════════
// SLOTS
// ══════════════════════════════════════
function slotsForDay(dow) {
    const p = HRS[dow]; if (!p) return [];
    let s = []; p.forEach(x => s = s.concat(genSlots(x))); return s;
}

function genSlots(p) {
    const [sh,sm] = p.s.split(':').map(Number), [eh,em] = p.e.split(':').map(Number);
    let c = sh*60+sm, e = eh*60+em, r = [];
    while (c < e) { r.push(pad(Math.floor(c/60))+':'+pad(c%60)); c += CFG.SLOT; }
    return r;
}

function renderSlots() {
    const w = document.getElementById('slotsWrap'), bn = document.getElementById('dateBanner');
    if (!S.bk.date) { w.innerHTML = '<div class="empty"><i class="fas fa-calendar"></i><p>Selecione uma data</p></div>'; return; }
    const [y,m,d] = S.bk.date.split('-').map(Number), dow = new Date(y,m-1,d).getDay();
    const dn = ['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'];
    bn.innerHTML = `<i class="fas fa-calendar-check"></i> ${dn[dow]}, ${pad(d)}/${pad(m)}/${y}`;
    const p = HRS[dow];
    if (!p) { w.innerHTML = '<div class="empty"><i class="fas fa-times-circle"></i><p>Fechado</p></div>'; return; }
    const bk = S.apts.filter(a => a.date === S.bk.date && a.status !== 'cancelado').map(a => a.time);
    const now = new Date(), isT = S.bk.date === toISO(now);
    S.allSlots = slotsForDay(dow).map(t => {
        let taken = bk.includes(t);
        const [h,mi] = t.split(':').map(Number);
        if (isT && h*60+mi <= now.getHours()*60+now.getMinutes()) taken = true;
        const livres = slotsForDay(dow).filter(s => !bk.includes(s)).length;
        return { time:t, taken, period:h<12?'manha':'tarde', isLast:livres<=3&&!taken };
    });
    filterSlots(document.querySelector('.period-tab.active')?.dataset.period || 'todos');
}

function filterSlots(p) {
    const w = document.getElementById('slotsWrap');
    const f = p === 'todos' ? S.allSlots : S.allSlots.filter(s => s.period === p);
    if (!f.length) { w.innerHTML = '<div class="empty"><i class="fas fa-clock"></i><p>Sem horários</p></div>'; return; }
    w.innerHTML = f.map(s => {
        let c = 'slot-item';
        if (s.taken) c += ' taken';
        if (s.time === S.bk.time) c += ' sel';
        if (s.isLast && !s.taken) c += ' last';
        return `<div class="${c}" ${s.taken ? '' : `onclick="selSlot('${s.time}')"`}>${s.time}${s.isLast&&!s.taken?'<br><small style="font-size:.6rem;color:var(--amber)">último!</small>':''}</div>`;
    }).join('');
}

function selSlot(t) {
    S.bk.time = t;
    filterSlots(document.querySelector('.period-tab.active')?.dataset.period || 'todos');
}

function filterPeriod(p, btn) {
    document.querySelectorAll('.period-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filterSlots(p);
}

// ══════════════════════════════════════
// BOOKING STEPS
// ══════════════════════════════════════
function resetBooking() {
    S.bk = {step:1, srv:null, date:null, time:null};
    S.calDate = new Date();
    document.querySelectorAll('.srv-item').forEach(e => e.classList.remove('sel'));
    document.querySelectorAll('.step-page').forEach(e => e.classList.remove('active'));
    document.getElementById('step1').classList.add('active');
    ['fName','fPhone','fNotes'].forEach(id => document.getElementById(id).value = '');
    const c = document.getElementById('chkTerms'); if (c) c.checked = false;
    updateUI(); renderCal();
}

function updateUI() {
    const st = S.bk.step;
    for (let i = 1; i <= 4; i++) {
        const n = document.getElementById(`sn${i}`), c = document.getElementById(`sc${i}`);
        n.classList.remove('active','done');
        if (i < st) n.classList.add('done');
        if (i === st) n.classList.add('active');
        if (c) c.classList.toggle('done', i < st);
    }
    document.getElementById('bPrev').style.visibility = st > 1 ? 'visible' : 'hidden';
    document.getElementById('bNext').style.display = st < 4 ? 'flex' : 'none';
    document.getElementById('bConfirm').style.display = st === 4 ? 'flex' : 'none';
    if (st === 4) fillRes();
}

function nextStep() {
    if (!valid(S.bk.step)) return;
    document.getElementById(`step${S.bk.step}`).classList.remove('active');
    S.bk.step++;
    document.getElementById(`step${S.bk.step}`).classList.add('active');
    if (S.bk.step === 3) renderSlots();
    updateUI();
    document.getElementById('stepContent').scrollTop = 0;
}

function prevStep() {
    document.getElementById(`step${S.bk.step}`).classList.remove('active');
    S.bk.step--;
    document.getElementById(`step${S.bk.step}`).classList.add('active');
    updateUI();
    document.getElementById('stepContent').scrollTop = 0;
}

function valid(st) {
    if (st === 1 && !S.bk.srv)  { toast('Selecione um serviço! ✂️','warning'); return false; }
    if (st === 2 && !S.bk.date) { toast('Selecione uma data! 📅','warning'); return false; }
    if (st === 3 && !S.bk.time) { toast('Selecione um horário! 🕐','warning'); return false; }
    if (st === 4) {
        const n = document.getElementById('fName').value.trim();
        const p = document.getElementById('fPhone').value.replace(/\D/g,'');
        if (n.length < 2) { toast('Informe seu nome! 👤','warning'); return false; }
        if (p.length < 10) { toast('WhatsApp inválido! 📱','warning'); return false; }
        if (!document.getElementById('chkTerms').checked) { toast('Marque a confirmação!','warning'); return false; }
    }
    return true;
}

function fillRes() {
    const s = S.bk, [y,m,d] = s.date.split('-').map(Number);
    const dn = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
    const dow = new Date(y, m-1, d).getDay();
    document.getElementById('rSrv').textContent = s.srv.nome;
    document.getElementById('rPrice').textContent = `R$ ${s.srv.p.toFixed(2)}`;
    document.getElementById('rDate').textContent = `${dn[dow]}, ${pad(d)}/${pad(m)}/${y}`;
    document.getElementById('rTime').textContent = s.time;
    document.getElementById('rDuration').textContent = `${s.srv.d} min`;
}

// ══════════════════════════════════════
// CONFIRMAR BOOKING
// ══════════════════════════════════════
async function confirmBooking() {
    const btn = document.getElementById('bConfirm');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Salvando...';

    const apt = {
        id: genId(),
        service: S.bk.srv.nome,
        serviceId: S.bk.srv.id,
        price: S.bk.srv.p,
        duration: S.bk.srv.d,
        date: S.bk.date,
        time: S.bk.time,
        clientName: document.getElementById('fName').value.trim(),
        clientPhone: document.getElementById('fPhone').value.trim(),
        notes: document.getElementById('fNotes').value.trim(),
        status: 'confirmado',
        createdAt: new Date().toISOString(),
    };

    S.apts.push(apt);
    await saveData();
    S.lastBk = apt;

    showOkModal(apt);
    showScreen('screen-home');
    initHome();

    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-check"></i> Confirmar';
}

// ══════════════════════════════════════
// MODAIS
// ══════════════════════════════════════
function showOkModal(apt) {
    const [y,m,d] = apt.date.split('-').map(Number);
    const dn = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
    const dow = new Date(y, m-1, d).getDay();
    document.getElementById('modalOkDetail').innerHTML = `
        <b>✂️ Serviço:</b> ${apt.service}<br>
        <b>💰 Valor:</b> R$ ${apt.price.toFixed(2)}<br>
        <b>📅 Data:</b> ${dn[dow]}, ${pad(d)}/${pad(m)}/${y}<br>
        <b>🕐 Horário:</b> ${apt.time}<br>
        <b>👤 Nome:</b> ${apt.clientName}<br>
        <b>📱 WhatsApp:</b> ${apt.clientPhone}<br>
        <b>🔑 Código:</b> #${apt.id}`;
    document.getElementById('modalOk').style.display = 'flex';
}

function closeOk() { document.getElementById('modalOk').style.display = 'none'; }

function doShare() {
    const a = S.lastBk; if (!a) return;
    const [y,m,d] = a.date.split('-').map(Number);
    const txt = `✂️ *Barbearia Silva*\n\nAgendamento confirmado!\n📋 ${a.service}\n📅 ${pad(d)}/${pad(m)}/${y} às ${a.time}\n💰 R$ ${a.price.toFixed(2)}\n🔑 #${a.id}`;
    if (navigator.share) navigator.share({title:'Barbearia Silva', text:txt});
    else window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank');
}

// ══════════════════════════════════════
// MEU AGENDAMENTO
// ══════════════════════════════════════
function doSearch() {
    const phone = document.getElementById('searchFone').value.replace(/\D/g,'');
    const out = document.getElementById('searchOut');
    if (phone.length < 10) { toast('WhatsApp inválido','warning'); return; }

    const found = S.apts.filter(a => a.clientPhone.replace(/\D/g,'') === phone)
        .sort((a,b) => new Date(b.date+'T'+b.time) - new Date(a.date+'T'+a.time));

    if (!found.length) {
        out.innerHTML = '<div class="empty" style="margin-top:20px"><i class="fas fa-search"></i><p>Nenhum agendamento encontrado.</p></div>';
        return;
    }

    const dn = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
    out.innerHTML = found.map(a => {
        const [y,m,d] = a.date.split('-').map(Number);
        const dow = new Date(y,m-1,d).getDay();
        const fut = new Date(a.date+'T'+a.time) > new Date();
        const canC = a.status === 'confirmado' && fut;
        let cls = 'apt-card';
        if (a.status !== 'confirmado') cls += ' ' + a.status;
        if (!fut && a.status === 'confirmado') cls += ' past';
        return `<div class="${cls}">
            <div class="apt-top"><div class="apt-srv">${a.service}</div><span class="apt-badge ${a.status}">${a.status}</span></div>
            <div class="apt-rows">
                <div class="apt-row"><i class="fas fa-calendar"></i>${dn[dow]}, ${pad(d)}/${pad(m)}/${y} às ${a.time}</div>
                <div class="apt-row"><i class="fas fa-tag"></i>R$ ${a.price.toFixed(2)} · ${a.duration} min</div>
                <div class="apt-row"><i class="fas fa-hashtag"></i>#${a.id}</div>
            </div>
            <div class="apt-actions">
                ${canC ? `<button class="btn-cancel-small" onclick="askCancel('${a.id}','${a.service}','${pad(d)}/${pad(m)}/${y}','${a.time}')"><i class="fas fa-times-circle"></i> Cancelar</button>` : ''}
            </div></div>`;
    }).join('');
}

function askCancel(id, srv, date, time) {
    document.getElementById('cancDetail').textContent = `${srv} em ${date} às ${time}`;
    document.getElementById('modalCanc').style.display = 'flex';
    document.getElementById('btnDoCanc').onclick = async () => {
        closeCanc();
        const a = S.apts.find(x => x.id === id);
        if (a) { a.status = 'cancelado'; await saveData(); }
        toast('Cancelado!', 'success');
        doSearch();
    };
}

function closeCanc() { document.getElementById('modalCanc').style.display = 'none'; }

// ══════════════════════════════════════
// ADMIN — AGENDA DO DIA + FATURAMENTO
// ══════════════════════════════════════
function goAdmin() { showScreen('screen-admin-login'); }

function doLogin() {
    const u = document.getElementById('lUser').value.trim();
    const p = document.getElementById('lPass').value;
    if (u === CFG.ADMIN_USER && p === CFG.ADMIN_PASS) {
        S.isAdmin = true;
        showScreen('screen-admin');
        toast(`Olá, ${u}! 👋`, 'success');
    } else {
        toast('Senha incorreta!', 'error');
    }
}

function doLogout() {
    S.isAdmin = false;
    document.getElementById('lUser').value = '';
    document.getElementById('lPass').value = '';
    if (S.countdownTimer) clearInterval(S.countdownTimer);
    showScreen('screen-home');
}

async function doRefresh() {
    const b = document.getElementById('refreshBtn');
    b.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    await loadData();
    renderAdminDay();
    b.innerHTML = '<i class="fas fa-sync-alt"></i>';
    toast('Atualizado!', 'success');
}

function renderAdminDay() {
    const now = new Date(), today = toISO(now);
    const ds = ['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'];
    const ms = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];

    // Header
    document.getElementById('aDow').textContent = ds[now.getDay()];
    document.getElementById('aDateFull').textContent = `${now.getDate()} de ${ms[now.getMonth()]} de ${now.getFullYear()}`;
    const pill = document.getElementById('aOpenNow');
    if (isOpen()) { pill.className = 'admin-open-pill open'; pill.textContent = '● Aberto'; }
    else { pill.className = 'admin-open-pill closed'; pill.textContent = '● Fechado'; }

    // Dados do dia
    const dayApts = S.apts.filter(a => a.date === today).sort((a,b) => a.time.localeCompare(b.time));
    const pendentes = dayApts.filter(a => a.status === 'confirmado');
    const atendidos = dayApts.filter(a => a.status === 'concluido');
    const fatHoje = atendidos.reduce((acc,a) => acc + (a.price||0), 0);

    // Stats dia
    document.getElementById('dsAguardando').textContent = pendentes.length;
    document.getElementById('dsAtendidos').textContent = atendidos.length;
    document.getElementById('dsFatHoje').textContent = `R$${fatHoje}`;

    // ══ FATURAMENTO DETALHADO ══
    renderFaturamento(now, today);

    // Próximo cliente
    renderNextClient(pendentes, now);

    // Fila
    document.getElementById('filaCount').textContent = `${pendentes.length} na fila`;
    const filaEl = document.getElementById('filaList');
    if (!pendentes.length) {
        filaEl.innerHTML = '<div class="empty"><i class="fas fa-check-double"></i><p>Nenhum cliente aguardando! 🎉</p></div>';
        return;
    }
    const nowMin = now.getHours()*60 + now.getMinutes();
    filaEl.innerHTML = pendentes.map((a,i) => {
        const [h,m] = a.time.split(':').map(Number);
        const isPast = h*60+m < nowMin;
        const isNext = i === 0;
        let cls = 'fila-card';
        if (isPast) cls += ' pendente';
        if (isNext) cls += ' proximo';
        return `
        <div class="${cls}">
            <div class="fila-time">${a.time}
                ${isPast ? '<small style="color:var(--red)">atrasado</small>' : ''}
                ${isNext && !isPast ? '<small style="color:var(--gold)">próximo</small>' : ''}
            </div>
            <div class="fila-info">
                <div class="fila-name">${a.clientName}</div>
                <div class="fila-srv">${a.service} · R$${a.price} · ${a.duration}min</div>
                <div class="fila-phone">📱 ${a.clientPhone}${a.notes?' · 💬 '+a.notes:''}</div>
            </div>
            <div class="fila-actions">
                <button class="fila-btn done" onclick="admAction('${a.id}','concluido','${a.clientName}')"><i class="fas fa-check"></i></button>
                <button class="fila-btn canc" onclick="admAction('${a.id}','cancelado','${a.clientName}')"><i class="fas fa-times"></i></button>
                <button class="fila-btn wpp" onclick="admWpp('${a.clientPhone}','${a.clientName}','${a.service}','${a.time}')"><i class="fab fa-whatsapp"></i></button>
            </div>
        </div>`;
    }).join('');
}

// ══ FATURAMENTO ══
function renderFaturamento(now, today) {
    // Semana (dom a sáb)
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0,0,0,0);

    // Mês
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // Filtrar concluídos
    const diaConc = S.apts.filter(a => a.date === today && a.status === 'concluido');
    const semanaConc = S.apts.filter(a => new Date(a.date) >= weekStart && a.status === 'concluido');
    const mesConc = S.apts.filter(a => new Date(a.date) >= monthStart && a.status === 'concluido');
    const totalConc = S.apts.filter(a => a.status === 'concluido');

    const fatDia = diaConc.reduce((s,a) => s + (a.price||0), 0);
    const fatSemana = semanaConc.reduce((s,a) => s + (a.price||0), 0);
    const fatMes = mesConc.reduce((s,a) => s + (a.price||0), 0);
    const fatTotal = totalConc.reduce((s,a) => s + (a.price||0), 0);

    document.getElementById('fatDia').textContent = `R$${fatDia}`;
    document.getElementById('fatDiaQtd').textContent = `${diaConc.length} atendimento${diaConc.length !== 1 ? 's' : ''}`;

    document.getElementById('fatSemana').textContent = `R$${fatSemana}`;
    document.getElementById('fatSemanaQtd').textContent = `${semanaConc.length} atendimento${semanaConc.length !== 1 ? 's' : ''}`;

    document.getElementById('fatMes').textContent = `R$${fatMes}`;
    document.getElementById('fatMesQtd').textContent = `${mesConc.length} atendimento${mesConc.length !== 1 ? 's' : ''}`;

    document.getElementById('fatTotal').textContent = `R$${fatTotal}`;
}

function renderNextClient(pendentes, now) {
    const card = document.getElementById('nextClientCard');
    if (!pendentes.length) { card.style.display = 'none'; return; }
    const next = pendentes[0];
    const [h,m] = next.time.split(':').map(Number);
    const diff = (h*60+m) - (now.getHours()*60+now.getMinutes());
    let countdown = '';
    if (diff > 0) countdown = `em ${diff} min`;
    else if (diff === 0) countdown = 'AGORA! 🔥';
    else countdown = `${Math.abs(diff)} min atrasado ⚠️`;
    const initials = next.clientName.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();

    card.style.display = 'block';
    card.innerHTML = `
        <div class="nc-top">
            <div class="nc-avatar">${initials}</div>
            <div style="flex:1">
                <div class="nc-name">${next.clientName}</div>
                <div class="nc-time">🕐 ${next.time} — <span id="countdownText">${countdown}</span></div>
            </div>
        </div>
        <div class="nc-service">✂️ ${next.service} · R$${next.price} · ${next.duration}min${next.notes?' · 💬 '+next.notes:''}</div>
        <div class="nc-actions">
            <button class="nc-btn done" onclick="admAction('${next.id}','concluido','${next.clientName}')"><i class="fas fa-check"></i> Atendido</button>
            <button class="nc-btn canc" onclick="admAction('${next.id}','cancelado','${next.clientName}')"><i class="fas fa-times"></i> Faltou</button>
            <button class="nc-btn wpp" onclick="admWpp('${next.clientPhone}','${next.clientName}','${next.service}','${next.time}')"><i class="fab fa-whatsapp"></i></button>
        </div>`;
}

function startCountdown() {
    if (S.countdownTimer) clearInterval(S.countdownTimer);
    S.countdownTimer = setInterval(() => {
        const el = document.getElementById('countdownText');
        if (!el) return;
        const today = toISO(new Date());
        const pend = S.apts.filter(a => a.date === today && a.status === 'confirmado').sort((a,b) => a.time.localeCompare(b.time));
        if (!pend.length) return;
        const [h,m] = pend[0].time.split(':').map(Number);
        const now = new Date(), diff = (h*60+m) - (now.getHours()*60+now.getMinutes());
        if (diff > 0) el.textContent = `em ${diff} min`;
        else if (diff === 0) el.textContent = 'AGORA! 🔥';
        else el.textContent = `${Math.abs(diff)} min atrasado ⚠️`;
    }, 30000);
}

// Admin action com modal
function admAction(id, status, name) {
    const modal = document.getElementById('modalAdmAction');
    const iconEl = document.getElementById('admActionIcon');
    const titleEl = document.getElementById('admActionTitle');
    const descEl = document.getElementById('admActionDesc');

    if (status === 'concluido') {
        iconEl.style.cssText = 'background:rgba(46,204,113,.12);border-color:rgba(46,204,113,.3);color:var(--green)';
        iconEl.innerHTML = '<i class="fas fa-check-circle"></i>';
        titleEl.textContent = 'Marcar como atendido?';
        descEl.textContent = `${name} será concluído.`;
    } else {
        iconEl.style.cssText = 'background:rgba(231,76,60,.12);border-color:rgba(231,76,60,.3);color:var(--red)';
        iconEl.innerHTML = '<i class="fas fa-user-times"></i>';
        titleEl.textContent = 'Cliente faltou?';
        descEl.textContent = `${name} será cancelado.`;
    }

    modal.style.display = 'flex';
    document.getElementById('btnAdmConfirm').onclick = async () => {
        closeAdmAction();
        const a = S.apts.find(x => x.id === id);
        if (a) { a.status = status; await saveData(); }
        renderAdminDay();
        toast(status === 'concluido' ? '✅ Atendido!' : '❌ Cancelado!', 'success');
    };
}

function closeAdmAction() { document.getElementById('modalAdmAction').style.display = 'none'; }

function admWpp(phone, name, srv, time) {
    const c = phone.replace(/\D/g,''), n = c.startsWith('55') ? c : '55'+c;
    const txt = `Olá ${name}! 👋\n\nLembrete *Barbearia Silva*:\n✂️ ${srv}\n🕐 Hoje às ${time}\n\nTe esperamos! 💈`;
    window.open(`https://wa.me/${n}?text=${encodeURIComponent(txt)}`, '_blank');
}

// ══════════════════════════════════════
// ADMIN — HISTÓRICO
// ══════════════════════════════════════
function renderHistStats() {
    const now = new Date();
    const ws = new Date(now); ws.setDate(now.getDate()-now.getDay()); ws.setHours(0,0,0,0);
    const ms = new Date(now.getFullYear(), now.getMonth(), 1);

    const week = S.apts.filter(a => new Date(a.date) >= ws && a.status !== 'cancelado');
    const month = S.apts.filter(a => new Date(a.date) >= ms && a.status !== 'cancelado');
    const fatMes = S.apts.filter(a => new Date(a.date) >= ms && a.status === 'concluido').reduce((s,a) => s+(a.price||0), 0);

    document.getElementById('hsSemana').textContent = week.length;
    document.getElementById('hsMes').textContent = month.length;
    document.getElementById('hsFat').textContent = `R$${fatMes}`;
    document.getElementById('hsTotal').textContent = S.apts.length;
}

function renderHistList() {
    const fDate = document.getElementById('hfDate').value;
    const fStatus = document.getElementById('hfStatus').value;
    const fNome = document.getElementById('hfNome').value.trim().toLowerCase();

    let list = [...S.apts];
    if (fDate) list = list.filter(a => a.date === fDate);
    if (fStatus !== 'all') list = list.filter(a => a.status === fStatus);
    if (fNome) list = list.filter(a => a.clientName.toLowerCase().includes(fNome));

    list.sort((a,b) => new Date(b.date+'T'+b.time) - new Date(a.date+'T'+a.time));

    const el = document.getElementById('histList');
    if (!list.length) {
        el.innerHTML = '<div class="empty"><i class="fas fa-inbox"></i><p>Nenhum registro</p></div>';
        return;
    }

    const dn = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
    el.innerHTML = list.map(a => {
        const [y,m,d] = a.date.split('-').map(Number);
        const dow = new Date(y,m-1,d).getDay();
        return `
        <div class="hist-card ${a.status}">
            <div class="hc-header">
                <div class="hc-name">${a.clientName}</div>
                <div class="hc-date">${dn[dow]} ${pad(d)}/${pad(m)}<br>${a.time}</div>
            </div>
            <div class="hc-detail">
                ✂️ ${a.service} · 💰 R$${a.price.toFixed(2)} · ⏱ ${a.duration}min<br>
                📱 ${a.clientPhone}${a.notes?' · 💬 '+a.notes:''}
            </div>
            <div class="hc-bottom">
                <span class="apt-badge ${a.status}">${a.status}</span>
                ${a.status==='confirmado'?`
                    <button class="fila-btn done" style="margin-left:auto" onclick="histAction('${a.id}','concluido')"><i class="fas fa-check"></i></button>
                    <button class="fila-btn canc" onclick="histAction('${a.id}','cancelado')"><i class="fas fa-times"></i></button>`:''}
            </div>
        </div>`;
    }).join('');
}

async function histAction(id, status) {
    const a = S.apts.find(x => x.id === id);
    if (a) { a.status = status; await saveData(); }
    renderHistStats(); renderHistList();
    toast(status === 'concluido' ? '✅ Concluído!' : '❌ Cancelado!', 'success');
}

function clearHistFilters() {
    document.getElementById('hfDate').value = '';
    document.getElementById('hfStatus').value = 'all';
    document.getElementById('hfNome').value = '';
    renderHistList();
}

// ══════════════════════════════════════
// UTILS
// ══════════════════════════════════════
function togglePass() {
    const i = document.getElementById('lPass'), e = document.getElementById('eyeIcon');
    if (i.type === 'password') { i.type = 'text'; e.className = 'fas fa-eye-slash'; }
    else { i.type = 'password'; e.className = 'fas fa-eye'; }
}

function maskInit(id) {
    const el = document.getElementById(id); if (!el) return;
    el.addEventListener('input', () => {
        let v = el.value.replace(/\D/g,'').slice(0,11);
        if (v.length > 7) v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
        else if (v.length > 2) v = `(${v.slice(0,2)}) ${v.slice(2)}`;
        else if (v.length) v = `(${v}`;
        el.value = v;
    });
    el.addEventListener('keypress', e => { if (e.key === 'Enter' && id === 'searchFone') doSearch(); });
}

function toast(msg, type='info') {
    const w = document.getElementById('toastWrap'), el = document.createElement('div');
    const ic = {success:'fa-check-circle',error:'fa-times-circle',warning:'fa-exclamation-triangle',info:'fa-info-circle'};
    el.className = `toast ${type}`;
    el.innerHTML = `<i class="fas ${ic[type]}"></i> ${msg}`;
    w.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 3200);
}

function genId() { return Date.now().toString(36).toUpperCase().slice(-4) + Math.random().toString(36).slice(2,5).toUpperCase(); }
function toISO(d) { return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }
function pad(n) { return String(n).padStart(2,'0'); }
function dNome(d) { return ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][d]; }

function goBooking() { showScreen('screen-booking'); }
function goBookingWith(id) { showScreen('screen-booking'); setTimeout(() => selSrv(id), 400); }
function openWhatsApp() { window.open(`https://wa.me/${CFG.WPP}`, '_blank'); }
function openMaps() { window.open('https://maps.app.goo.gl/5xp3dfELVoat2eav6', '_blank'); }

// GLOBALS
window.showScreen=showScreen;window.goBooking=goBooking;window.goBookingWith=goBookingWith;
window.goAdmin=goAdmin;window.selSrv=selSrv;window.selDate=selDate;window.selSlot=selSlot;
window.filterPeriod=filterPeriod;window.nextStep=nextStep;window.prevStep=prevStep;
window.confirmBooking=confirmBooking;window.closeOk=closeOk;window.doShare=doShare;
window.doSearch=doSearch;window.askCancel=askCancel;window.closeCanc=closeCanc;
window.doLogin=doLogin;window.doLogout=doLogout;window.doRefresh=doRefresh;
window.admAction=admAction;window.closeAdmAction=closeAdmAction;window.admWpp=admWpp;
window.renderHistList=renderHistList;window.clearHistFilters=clearHistFilters;
window.histAction=histAction;window.openWhatsApp=openWhatsApp;window.openMaps=openMaps;
window.togglePass=togglePass;window.devReset=devReset;window.closeDevPanel=closeDevPanel;