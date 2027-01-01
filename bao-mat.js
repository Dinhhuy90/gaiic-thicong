// Đăng nhập: giữ 5 ngày, đăng xuất thiết bị khác, quên mật khẩu bằng Authenticator. Cần các hàm trong bao-mat-284.sql.
// Nạp TRƯỚC app.js (app.js dùng window.gaiicStorage khi tạo kết nối).
'use strict';
(() => {
  const KEEP = 'gaiic-remember';
  const temporary = () => localStorage.getItem(KEEP) === '0';
  window.gaiicStorage = {
    getItem: k => sessionStorage.getItem(k) ?? localStorage.getItem(k),
    setItem: (k, v) => { const [to, from] = temporary() ? [sessionStorage, localStorage] : [localStorage, sessionStorage]; to.setItem(k, v); from.removeItem(k); },
    removeItem: k => { sessionStorage.removeItem(k); localStorage.removeItem(k); }
  };

  const el = (tag, text, css) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (css) n.style.cssText = css; return n; };
  const field = (type, label) => { const i = el('input', null, 'width:100%;box-sizing:border-box;padding:10px;border:1px solid #cbbda8;border-radius:8px;font:inherit;margin:4px 0'); i.type = type; i.placeholder = label; i.setAttribute('aria-label', label); return i; };
  const button = (text, fn, primary) => {
    const b = el('button', text, 'padding:9px 14px;border:1px solid #b99b7c;border-radius:8px;font:inherit;cursor:pointer;margin:4px 4px 4px 0;' + (primary ? 'background:#964b00;color:#fff' : 'background:#fff;color:#613408'));
    b.type = 'button';
    b.onclick = async () => { b.disabled = true; try { await fn(); } catch (e) { alert(e.message || 'Không thực hiện được.'); } finally { b.disabled = false; } };
    return b;
  };
  const rpc = async (name, args) => {
    const { data, error } = await state.sb.rpc(name, args);
    if (error) throw Error(/Could not find the function/i.test(error.message) ? 'Máy chủ chưa được cập nhật phần bảo mật.' : error.message);
    return data;
  };
  const loginEmail = value => {
    const v = String(value || '').trim();
    if (v.includes('@')) return v.toLowerCase();
    const phone = normalizePhone(v);
    return phone ? phone.slice(1) + '@staff.gaiic.workers.dev' : '';
  };

  // ---- màn đăng nhập
  function addKeepBox() {
    const form = document.getElementById('authForm');
    if (!form || form.querySelector('[name="keep"]')) return;
    const label = el('label', null, 'display:flex;flex-direction:row;align-items:center;gap:8px;margin-top:10px;font-weight:400');
    const box = el('input', null, 'width:auto;margin:0;flex:none'); box.type = 'checkbox'; box.name = 'keep'; box.checked = !temporary();
    label.append(box, document.createTextNode('Tự đăng nhập trên máy này trong 5 ngày'));
    form.querySelector('[type="submit"]').before(label);
  }
  document.addEventListener('submit', e => {
    const box = e.target.id === 'authForm' && e.target.querySelector('[name="keep"]');
    if (box) localStorage.setItem(KEEP, box.checked ? '1' : '0');
  }, true);

  // ---- quên mật khẩu
  function recovery() {
    const box = el('div'); box.className = 'auth';
    const login = field('text', 'Số điện thoại (nhân viên) hoặc email (giám đốc)');
    const code = field('text', 'Mã 6 số trong Authenticator'); code.inputMode = 'numeric'; code.maxLength = 6;
    const pass = field('password', 'Mật khẩu mới (từ 8 ký tự, có chữ và số)'); pass.autocomplete = 'new-password';
    const again = field('password', 'Nhập lại mật khẩu mới'); again.autocomplete = 'new-password';
    const note = el('p', '', 'color:#a33');
    box.append(el('h2', 'Quên mật khẩu'), el('p', 'Dùng mã Authenticator đã cài trước (nút Bảo mật).'), login, code, pass, again, note,
      button('Đổi mật khẩu', async () => {
        note.textContent = '';
        const email = loginEmail(login.value);
        if (!email) { note.textContent = 'Nhập số điện thoại 10 số hoặc email.'; return; }
        if (pass.value !== again.value) { note.textContent = 'Hai mật khẩu chưa khớp.'; return; }
        const result = await rpc('gaiic_totp_reset', { p_login: email, p_code: code.value.trim(), p_password: pass.value });
        if (result !== 'ok') { note.textContent = result; return; }
        showLogin(); const msg = document.getElementById('authError'); msg.style.color = '#176b36'; msg.textContent = 'Đã đổi mật khẩu. Đăng nhập bằng mật khẩu mới.';
      }, true),
      button('Quay lại đăng nhập', async () => showLogin()),
      el('p', 'Chưa cài Authenticator: nhân viên nhờ Giám đốc bấm Cấp lại mật khẩu tạm.', 'color:#776;font-size:13px'));
    document.getElementById('app').replaceChildren(box);
  }
  document.addEventListener('click', e => {
    if (e.target.closest?.('#forgotPasswordBtn')) { e.preventDefault(); e.stopImmediatePropagation(); recovery(); }
  }, true);

  // ---- bảo mật: Authenticator và thiết bị
  function deviceName(ua) {
    const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Điện thoại Android' : /Windows/.test(ua) ? 'Máy tính Windows' : /Macintosh/.test(ua) ? 'Máy Mac' : 'Không rõ';
    const web = /Edg/.test(ua) ? 'Edge' : /coc_coc/.test(ua) ? 'Cốc Cốc' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : '';
    return os + (web ? ' · ' + web : '');
  }
  const when = t => t ? new Date(t).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
  async function security() {
    let installed = await rpc('gaiic_totp_status');
    document.getElementById('security-box')?.remove();
    const box = el('dialog', null, 'width:min(860px,94vw);max-height:90vh;overflow:auto;border:1px solid #e3d8c8;border-radius:14px;padding:20px;color:#222;background:#fff'); box.id = 'security-box';
    const close = button('Đóng', async () => { box.close(); box.remove(); }); close.style.float = 'right';
    const area = el('div');
    box.append(close, el('h3', 'Mã Authenticator (để lấy lại mật khẩu)'), area);
    function start() {
      const pass = field('password', 'Mật khẩu hiện tại'); pass.autocomplete = 'current-password'; pass.style.width = 'min(280px,100%)';
      area.replaceChildren(el('p', installed ? 'Đã cài Authenticator.' : 'Chưa cài. Nhập mật khẩu hiện tại rồi bấm Cài.'), pass,
        button(installed ? 'Cài lại Authenticator' : 'Cài Authenticator', async () => {
          const v = await rpc('gaiic_totp_start', { p_password: pass.value });
          if (v.error) throw Error(v.error);
          const email = (await state.sb.auth.getUser()).data.user?.email || '';
          const who = email.endsWith('@staff.gaiic.workers.dev') ? '0' + email.split('@')[0].slice(2) : email;
          const uri = 'otpauth://totp/thicong.gaiic.com:' + encodeURIComponent(who) + '?secret=' + v.secret + '&issuer=thicong.gaiic.com';
          area.replaceChildren(el('p', '1. Mở Google Authenticator, quét mã này (hoặc nhập khóa bên dưới).'));
          if (typeof GaiiQR !== 'undefined') { const qr = el('canvas'); area.append(qr); await GaiiQR.toCanvas(qr, uri, { width: 190, margin: 2 }); }
          const link = el('a', 'Đang dùng điện thoại: bấm vào đây để thêm vào Authenticator'); link.href = uri;
          const code = field('text', 'Mã 6 số'); code.inputMode = 'numeric'; code.maxLength = 6; code.style.width = 'min(200px,100%)';
          area.append(el('p', v.secret.replace(/(.{4})/g, '$1 '), 'font-family:monospace;user-select:all'), link, el('p', '2. Nhập 6 số đang hiện trong Authenticator rồi bấm Lưu.'), code,
            button('Lưu', async () => { if (!await rpc('gaiic_totp_confirm', { p_code: code.value.trim() })) throw Error('Mã không đúng. Kiểm tra giờ trên điện thoại.'); installed = true; start(); }, true));
        }, true));
      if (installed) area.append(button('Gỡ', async () => { const v = await rpc('gaiic_totp_start', { p_password: pass.value, p_off: true }); if (v.error) throw Error(v.error); installed = false; start(); }));
    }
    start();
    if (state.profile?.role === 'director') {
      const list = el('div');
      box.append(el('h3', 'Thiết bị đang đăng nhập'), list);
      const paint = async () => {
        const devices = await rpc('gaiic_devices');
        const wrap = el('div', null, 'overflow:auto'), table = el('table', null, 'border-collapse:collapse;width:100%'); wrap.append(table);
        const cell = (row, tag, value) => { const c = el(tag, null, 'border-bottom:1px solid #e8dfd2;padding:8px 6px;text-align:left'); if (value instanceof Node) c.append(value); else c.textContent = value; row.append(c); };
        const head = table.insertRow(); for (const t of ['Người dùng', 'Thiết bị', 'Đăng nhập lúc', 'Dùng lần cuối', 'Thao tác']) cell(head, 'th', t);
        for (const d of devices) {
          const r = table.insertRow();
          cell(r, 'td', d.name || d.login); cell(r, 'td', deviceName(d.user_agent) + (d.current ? ' (máy đang dùng)' : '')); cell(r, 'td', when(d.started)); cell(r, 'td', when(d.last_used));
          cell(r, 'td', d.current ? '—' : button('Đăng xuất', async () => { await rpc('gaiic_device_revoke', { p_id: d.session_id }); await paint(); }));
        }
        list.replaceChildren(wrap, button('Đăng xuất tất cả thiết bị khác', async () => { if (confirm('Đăng xuất tất cả thiết bị khác?')) { await rpc('gaiic_device_revoke', { p_all: true }); await paint(); } }));
      };
      await paint();
    }
    document.body.append(box);
    box.showModal();
  }
  function addSecurityButtons() {
    for (const out of document.querySelectorAll('[data-action="signout"]')) {
      if (out.previousElementSibling?.hasAttribute('data-security')) continue;
      const b = el('button', 'Bảo mật'); b.type = 'button'; b.className = out.className; b.setAttribute('data-security', '');
      if (out.classList.contains('danger')) { b.className = 'btn'; b.style.marginRight = '8px'; }
      if (out.classList.contains('director-exit')) { b.style.cssText = 'width:auto;padding:0 12px;margin-right:6px'; }
      b.onclick = () => security().catch(e => alert(e.message));
      out.before(b);
    }
  }

  new MutationObserver(() => { addKeepBox(); addSecurityButtons(); }).observe(document.documentElement, { childList: true, subtree: true });

  // ---- quá 5 ngày hoặc bị đăng xuất từ máy khác thì về màn đăng nhập
  let checking = false, lastUser = '', lastAt = 0;
  async function check(force) {
    if (checking || typeof state === 'undefined' || !state.sb || !state.user) return;
    if (!force && state.user.id === lastUser && Date.now() - lastAt < 60000) return;
    checking = true; lastUser = state.user.id; lastAt = Date.now();
    try {
      const { data, error } = await state.sb.rpc('gaiic_session_check');
      if (!error && data === false) {
        await state.sb.auth.signOut({ scope: 'local' });
        showLogin();
        document.getElementById('authError').textContent = 'Phiên đăng nhập đã hết (quá 5 ngày hoặc bị đăng xuất). Vui lòng đăng nhập lại.';
      }
    } finally { checking = false; }
  }
  setInterval(() => check(false).catch(() => {}), 3000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(true).catch(() => {}); });
})();
