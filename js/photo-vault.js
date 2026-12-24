(function () {
  'use strict';

  // Ảnh học viên F.FIT nằm trong assets/private/ffit/*.enc và đã được mã hóa (AES-256-GCM).
  // Mở thẳng link file chỉ thấy dữ liệu mã hóa; trình duyệt giải mã sau khi nhập đúng mật khẩu.
  // Tạo lại file mã hóa: scripts/encrypt-photos.py. Không ghi mật khẩu vào repo.
  var BASE = '/assets/private/ffit/';
  var SESSION = 'yen-photo-vault-v1';
  var vaultInfo = null;
  var dataKey = null;
  var cache = {};

  function fromB64(text) { return Uint8Array.from(atob(text), function (c) { return c.charCodeAt(0); }); }
  function toB64(bytes) { return btoa(String.fromCharCode.apply(null, bytes)); }

  async function info() {
    if (!vaultInfo) {
      var response = await fetch(BASE + 'vault.json', { cache: 'no-cache' });
      if (!response.ok) throw new Error('vault');
      vaultInfo = await response.json();
    }
    return vaultInfo;
  }

  function importDataKey(raw) {
    return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  }

  // Trả về true nếu đúng mật khẩu, false nếu sai; ném lỗi nếu không tải được dữ liệu.
  async function unlock(password) {
    var v = await info();
    var material = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(password || '').trim()), 'PBKDF2', false, ['deriveKey']);
    var wrapKey = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt: fromB64(v.salt), iterations: v.iterations },
      material, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    var raw;
    try {
      raw = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(v.iv) }, wrapKey, fromB64(v.key)));
    } catch (e) { return false; }
    dataKey = await importDataKey(raw);
    try { sessionStorage.setItem(SESSION, v.id + ':' + toB64(raw)); } catch (e) {}
    return true;
  }

  // Đã mở khóa ở một trang ảnh khác trong cùng tab thì không hỏi lại.
  async function resume() {
    try {
      var saved = (sessionStorage.getItem(SESSION) || '').split(':');
      if (saved.length !== 2) return false;
      var v = await info();
      if (saved[0] !== v.id) return false;
      dataKey = await importDataKey(fromB64(saved[1]));
      return true;
    } catch (e) { return false; }
  }

  function url(name) {
    if (!cache[name]) {
      cache[name] = (async function () {
        if (!dataKey) throw new Error('locked');
        var response = await fetch(BASE + name + '.enc');
        if (!response.ok) throw new Error('missing');
        var bytes = new Uint8Array(await response.arrayBuffer());
        var plain = await crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: bytes.subarray(0, 12), additionalData: new TextEncoder().encode(name) }, dataKey, bytes.subarray(12));
        return URL.createObjectURL(new Blob([plain], { type: 'image/webp' }));
      })();
      cache[name].catch(function () { delete cache[name]; });
    }
    return cache[name];
  }

  function show(img, name) {
    img.dataset.vault = name;
    return url(name).then(function (src) {
      if (img.dataset.vault !== name) return; // người xem đã chuyển sang ảnh khác
      img.src = src;
      img.style.aspectRatio = '';
    }).catch(function () { img.alt = 'Chưa tải được ảnh, bạn tải lại trang nha.'; });
  }

  // Chỉ tải và giải mã ảnh khi người xem cuộn gần tới.
  var observer = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      show(entry.target, entry.target.dataset.vault);
    });
  }, { rootMargin: '600px' }) : null;

  function lazy(img, name) {
    img.dataset.vault = name;
    img.style.aspectRatio = '1 / 1';
    if (observer) observer.observe(img); else show(img, name);
  }

  // Nối form mật khẩu với kho ảnh. done() chạy một lần khi đã mở khóa.
  function bindForm(options) {
    var button = options.form.querySelector('button[type="submit"]');
    var opened = false;
    function open() { if (!opened) { opened = true; options.done(); } }
    function fail(message) { options.error.textContent = message; options.error.style.display = 'block'; }
    options.form.addEventListener('submit', async function (event) {
      event.preventDefault();
      options.error.style.display = 'none';
      button.disabled = true;
      try {
        if (await unlock(options.input.value)) open();
        else { fail('Mật khẩu không đúng. Vui lòng thử lại.'); options.input.value = ''; options.input.focus(); }
      } catch (e) { fail('Chưa mở được kho ảnh. Bạn kiểm tra mạng rồi thử lại nha.'); }
      button.disabled = false;
    });
    options.input.addEventListener('input', function () { options.error.style.display = 'none'; });
    resume().then(function (ok) { if (ok) open(); });
  }

  window.YenPhotoVault = Object.freeze({ bindForm: bindForm, lazy: lazy, show: show });
})();
