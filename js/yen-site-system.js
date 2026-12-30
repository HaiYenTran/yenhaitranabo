(function () {
  'use strict';

  var path = location.pathname.replace(/\/+$/, '') || '/';
  var ZALO_URL = 'https://zalo.me/0858400957';
  // Số gọi ghép từ nhiều phần để bot cào HTML/JS khó nhặt nguyên số; chỉ hiện khi người dùng bấm "Gọi Yến".
  var PHONE_PARTS = ['0818', '848', '287'];
  var PHONE = PHONE_PARTS.join('');
  var PHONE_DISPLAY = PHONE_PARTS.join(' ');
  var QUESTION_ENDPOINT = 'https://momoshare-contact.jennatranabo.workers.dev/';
  // Dán link mời nhóm/kênh Telegram cộng đồng vào đây (vd. https://t.me/+abc...). Để trống thì không hiện lời mời.
  var TELEGRAM_COMMUNITY_URL = 'https://t.me/+JrksIGBxtuQzMjI1';
  var TELEGRAM_COMMUNITY_NAME = 'nhóm MoMoShare - Cô Rùa Công Sở';
  var ICONS = {
    zalo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z"/></svg>',
    call: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
    ask: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>',
    tg: '<svg viewBox="0 0 24 24" aria-hidden="true" class="yt-fill"><path d="M21.9 4.3 18.7 19.5c-.2 1-.9 1.3-1.8.8l-4.8-3.6-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.4 13.2l-4.7-1.5c-1-.3-1-1 .2-1.5L20.4 3c.9-.3 1.6.2 1.5 1.3z"/></svg>'
  };
  var TOPICS = ['Cân nặng', 'Ăn uống', 'Giấc ngủ', 'Sách', 'Khác'];

  function analyticsProperties(extra) {
    return Object.assign({
      path: location.pathname,
      page_title: document.title
    }, extra || {});
  }

  function trackAnalyticsEvent(name, properties) {
    var attempts = 0;
    var send = function () {
      if (window.zaraz && typeof window.zaraz.track === 'function') {
        window.zaraz.track(name, analyticsProperties(properties));
        return;
      }
      attempts += 1;
      if (attempts < 20) window.setTimeout(send, 250);
    };
    send();
  }

  window.YenAnalytics = window.YenAnalytics || { track: trackAnalyticsEvent };

  document.addEventListener('click', function (event) {
    var target = event.target.closest('a, button');
    if (!target) return;
    var href = target.getAttribute('href') || '';
    if (target.matches('[data-yt-zalo], [data-zalo-trigger], .zalo-trigger') || /zalo\.me|zalo-qr/i.test(href)) {
      trackAnalyticsEvent('zalo_contact_click', { label: (target.textContent || '').trim().slice(0, 80) });
    }
    if (target.matches('[data-consult-type]')) {
      trackAnalyticsEvent('consultation_form_open', { consultation_type: target.getAttribute('data-consult-type') || 'unknown' });
    }
    if (/(?:^|\/)pages\/books\/doc-sach\.html/i.test(href)) {
      trackAnalyticsEvent('book_read_open', { destination: href });
    }
    if (/(?:^|\/)pages\/stories\/(?!nhung-cau-chuyen\.html)[^?#]+\.html/i.test(href) || /^nhung-cau-chuyen-bai-[^?#]+\.html/i.test(href)) {
      trackAnalyticsEvent('article_open', { destination: href });
    }
    if (target.matches('[data-youtube-video]')) {
      trackAnalyticsEvent('youtube_video_open', { video_id: target.getAttribute('data-youtube-video') || 'unknown' });
    }
  });

  if (window.yenBookOpened) trackAnalyticsEvent('book_reader_view', { book: window.yenBookOpened });
  if (/\/pages\/stories\/(?!nhung-cau-chuyen\.html$)[^/]+\.html$/i.test(path)) {
    trackAnalyticsEvent('article_view');
  }

  if (path.endsWith('/tim-hieu-thu-nhap-thu-hai.html') || path.endsWith('/pages/books/doc-sach.html')) {
    if (document.querySelector('[data-yt-zalo]')) buildZaloModal();
    if (path.endsWith('/tim-hieu-thu-nhap-thu-hai.html')) buildContactDock();
    return;
  }

  var root = '/';
  // Trang con của Sản phẩm số: không hiện menu/đường quay lại, chỉ giữ footer.
  var focusMode = /\/pages\/digital\/(?!digital_index\.html$)[^/]+\.html$/i.test(path) || /\/khao-sat-co-hoi\.html$/i.test(path);
  var links = [
    ['Trang chủ', '/'],
    ['Sống khỏe', '/healthylifestyle.html'],
    ['Góc chủ động & câu chuyện', '/passiveincome.html'],
    ['Khám phá', '/kham-pha.html', [
      ['Tủ sách', '/pages/books/tu-sach.html'],
      ['Sản phẩm số', '/pages/digital/digital_index.html'],
      ['Sự kiện', '/events.html'],
      ['Học AI cùng Yến', '/pages/ai/hoc-ai.html'],
      ['Blog Công nghệ', '/pages/tech/blog-cong-nghe.html']
    ]],
    ['Thành viên', '/members.html'],
    ['Liên hệ', '/contact.html']
  ];

  function isCurrent(href) {
    if (href === '/') return path === '/' || path.endsWith('/index.html');
    if (href === '/healthylifestyle.html') return /health|breakfast|healthymeal|kiem-soat-can-nang|ffit/i.test(path);
    if (href === '/passiveincome.html') return !/tu-do-noi-tam-khong-de-hoan-canh-kiem-soat/i.test(path) && /passive|stories|nhung-cau-chuyen|khao-sat|ondinh|dam-bao/i.test(path);
    if (href === '/kham-pha.html') return /kham-pha|digital|books|showcase|events|video-ai|\/pages\/(?:ai|tech)\//i.test(path);
    if (href === '/members.html') return /\/(?:members(?:-admin)?\.html|pages\/members\/)/i.test(path);
    return path === href;
  }

  function hideLegacyShell() {
    document.querySelectorAll('#mainNav, nav.navbar, body > nav, body > header.topbar, body > .topbar').forEach(function (el) {
      el.classList.add('yt-legacy-hidden');
      el.setAttribute('aria-hidden', 'true');
    });
  }

  function primaryGroup() {
    if (/\/pages\/stories\/tu-do-noi-tam-khong-de-hoan-canh-kiem-soat\.html$/.test(path)) {
      return { name: 'Thư viện bài viết', href: '/#thu-vien-bai-viet' };
    }
    if (/\/privacy\.html$/.test(path)) return { name: 'Liên hệ', href: '/contact.html' };
    if (/\/(?:pages\/(?:health|breakfast)\/|(?:nutrilite-plant-protein-review|protein-thuc-vat-tri-blend|omega-3-hap-thu-epa-dha|vitamin-c-extended-release)\.html$)/i.test(path)) {
      return { name: 'Sống khỏe', href: '/healthylifestyle.html' };
    }
    if (/\/(?:pages\/(?:passive-income|stories)\/|(?:2024LOOKBACK|GUITOICUATUONGLAI_CHAP1|gui20namsauChap2|affiliate-dropii-mlm-amway-comparison|crador-leadership-blueprint|khao-sat-co-hoi)\.html$)/i.test(path)) {
      return { name: 'Góc chủ động & câu chuyện', href: '/passiveincome.html' };
    }
    if (/\/pages\/books\/(?!tu-sach\.html$)[^/]+\.html$/i.test(path)) {
      return { name: 'Tủ sách', href: '/pages/books/tu-sach.html' };
    }
    if (/\/video-ai\.html$/i.test(path)) {
      return { name: 'Học AI cùng Yến', href: '/pages/ai/hoc-ai.html' };
    }
    if (/\/pages\/tech\/(?!blog-cong-nghe\.html$)[^/]+\.html$/i.test(path)) {
      return { name: 'Blog Công nghệ', href: '/pages/tech/blog-cong-nghe.html' };
    }
    if (/\/(?:pages\/(?:books|digital|showcase|ai|tech)\/|events(?:\/|\.html$))/i.test(path)) {
      return { name: 'Khám phá', href: '/kham-pha.html' };
    }
    return null;
  }

  function isGroupHome(group) {
    if (!group) return true;
    if (group.href === '/healthylifestyle.html') return /\/(?:healthylifestyle\.html|pages\/health\/healthylifestyle\.html)$/.test(path);
    if (group.href === '/passiveincome.html') return /\/(?:passiveincome\.html|pages\/passive-income\/passiveincome\.html)$/.test(path);
    if (group.href === '/kham-pha.html') return /\/kham-pha\.html$/.test(path);
    if (group.href === '/contact.html') return /\/contact\.html$/.test(path);
    return false;
  }

  function applyDesignSystem() {
    document.querySelectorAll('.btn-primary, .primary-btn, .cta-btn, .contact-cta, .personal-cta-button, .zalo-link, button.primary, a.primary, a.btn:not(.light):not(.secondary):not(.btn-secondary), button.btn:not(.light):not(.secondary):not(.btn-secondary)').forEach(function (el) {
      el.classList.add('yt-primary-action');
    });
    document.querySelectorAll('.story-card, .article-card, .series-card, .env-card, .book-card, .product-card, .digital-card, .event-card, .next-card, .plan-card, .explore-card, .card').forEach(function (el) {
      el.classList.add('yt-content-card');
    });
  }

  function buildGroupReturn(header) {
    if (focusMode) return;
    var group = primaryGroup();
    if (!group || isGroupHome(group)) return;
    var returnBar = document.createElement('nav');
    returnBar.className = 'yt-group-return';
    returnBar.setAttribute('aria-label', 'Nhóm nội dung chính');
    returnBar.innerHTML = '<a href="' + group.href + '"><span aria-hidden="true">←</span> Trở về ' + group.name + '</a>' +
      '<span class="yt-group-label">Nhóm nội dung chính · ' + group.name + '</span>';
    header.insertAdjacentElement('afterend', returnBar);
  }

  function buildHeader() {
    var header = document.createElement('header');
    header.className = 'yt-site-header';
    if (focusMode) {
      header.innerHTML = '<div class="yt-nav"><span class="yt-brand">YẾN TRẦN</span></div>';
      document.body.insertBefore(header, document.body.firstChild);
      return header;
    }
    header.innerHTML = '<nav class="yt-nav" aria-label="Điều hướng chính">' +
      '<a class="yt-brand" href="' + root + '">YẾN TRẦN</a>' +
      '<button class="yt-nav-toggle" type="button" aria-expanded="false" aria-controls="yt-nav-links" aria-label="Mở menu">☰</button>' +
      '<div class="yt-nav-links" id="yt-nav-links">' +
      links.map(function (item, index) {
        var current = isCurrent(item[1]) ? ' aria-current="page"' : '';
        var cls = item[1] === '/contact.html' ? ' class="yt-contact-link"' : (item[1] === '/members.html' ? ' class="yt-member-link"' : '');
        if (item[2]) {
          var subId = 'yt-subnav-' + index;
          return '<div class="yt-nav-group">' +
            '<a' + current + ' href="' + item[1] + '">' + item[0] + '</a>' +
            '<button class="yt-subnav-toggle" type="button" aria-expanded="false" aria-controls="' + subId + '" aria-label="Mở mục con của ' + item[0] + '"><span aria-hidden="true">▾</span></button>' +
            '<div class="yt-subnav" id="' + subId + '">' +
            item[2].map(function (sub) {
              var subDir = sub[1].indexOf('/pages/') === 0 ? sub[1].replace(/[^/]+\.html$/, '') : null;
              var subCurrent = (path === sub[1] || (subDir && path.indexOf(subDir) === 0)) ? ' aria-current="page"' : '';
              return '<a' + subCurrent + ' href="' + sub[1] + '">' + sub[0] + '</a>';
            }).join('') + '</div></div>';
        }
        return '<a' + cls + current + ' href="' + item[1] + '">' + item[0] + '</a>';
      }).join('') + '</div></nav>';
    document.body.insertBefore(header, document.body.firstChild);
    var toggle = header.querySelector('.yt-nav-toggle');
    toggle.addEventListener('click', function () {
      var open = header.getAttribute('data-open') !== 'true';
      header.setAttribute('data-open', String(open));
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
    });
    header.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { header.setAttribute('data-open', 'false'); }); });
    function closeSubnavs(except) {
      header.querySelectorAll('.yt-nav-group[data-sub-open="true"]').forEach(function (group) {
        if (group === except) return;
        group.setAttribute('data-sub-open', 'false');
        group.querySelector('.yt-subnav-toggle').setAttribute('aria-expanded', 'false');
      });
    }
    header.querySelectorAll('.yt-nav-group').forEach(function (group) {
      var subToggle = group.querySelector('.yt-subnav-toggle');
      subToggle.addEventListener('click', function (event) {
        event.stopPropagation();
        var open = group.getAttribute('data-sub-open') !== 'true';
        closeSubnavs(group);
        group.setAttribute('data-sub-open', String(open));
        subToggle.setAttribute('aria-expanded', String(open));
      });
      group.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && group.getAttribute('data-sub-open') === 'true') {
          closeSubnavs();
          subToggle.focus();
        }
      });
      group.addEventListener('focusout', function (event) {
        if (!group.contains(event.relatedTarget) && window.matchMedia('(min-width: 861px)').matches) closeSubnavs();
      });
    });
    document.addEventListener('click', function (event) { if (!header.contains(event.target)) closeSubnavs(); });
    return header;
  }

  function openZalo(event) {
    if (event) event.preventDefault();
    window.open(ZALO_URL, '_blank', 'noopener');
  }

  function buildFooter() {
    var footer = document.createElement('footer');
    footer.className = 'yt-site-footer';
    footer.innerHTML = '<div class="yt-footer-inner"><span>© Yến Trần · Sống khỏe, sống chủ động</span>' +
      '<span><a href="/healthylifestyle.html">Sống khỏe</a> · <a href="/passiveincome.html">Góc chủ động</a> · <a href="/kham-pha.html">Khám phá</a> · <a href="/contact.html">Liên hệ</a>' +
      (TELEGRAM_COMMUNITY_URL ? ' · <a href="' + TELEGRAM_COMMUNITY_URL + '" target="_blank" rel="noopener noreferrer" data-telegram-footer>Nhóm Telegram</a>' : '') + '</span></div>';
    document.body.appendChild(footer);
    var tg = footer.querySelector('[data-telegram-footer]');
    if (tg) tg.addEventListener('click', function () { trackAnalyticsEvent('telegram_community_click', { source: 'footer' }); });
  }

  function nextStepForPage() {
    if (/\/(?:video-ai\.html|pages\/ai\/[^/]+\.html)$/i.test(path)) {
      return { eyebrow: 'Bước tiếp theo · Xem thêm', title: 'Theo dõi những video tiếp theo của Yến', copy: 'Mở kênh MoMoShare Wellness để xem thêm video và nhận thông báo khi Yến đăng nội dung mới.', label: 'Mở kênh YouTube', href: 'https://www.youtube.com/@momosharewellness' };
    }
    var readerLink = document.querySelector('a[href*="pages/books/doc-sach.html"]');
    if (/\/pages\/books\/(?!tu-sach|doc-sach)/i.test(path) && readerLink) {
      return { eyebrow: 'Bước tiếp theo · Đọc', title: 'Mở bản đọc đầy đủ', copy: 'Nếu phần giới thiệu phù hợp với điều bạn đang tìm, hãy tiếp tục với bản đọc online và ghi lại một ý muốn áp dụng.', label: 'Đọc sách online', href: readerLink.href };
    }
    if (/\/(?:pages\/(?:health|breakfast)\/|healthylifestyle\.html$|healthymeal\.html$|nutrilite-|protein-thuc-vat|omega-3|vitamin-c)/i.test(path)) {
      return { eyebrow: 'Bước tiếp theo · Tự đánh giá', title: 'Nhìn toàn cảnh trước khi chọn điều cần đổi', copy: 'Dùng Bánh xe cuộc đời để xác định lĩnh vực đang cần ưu tiên thay vì thay đổi quá nhiều thứ cùng lúc.', label: 'Làm Bánh xe cuộc đời', href: '/pages/digital/banh-xe-cuoc-doi.html' };
    }
    if (/\/pages\/tech\//i.test(path)) {
      return { eyebrow: 'Bước tiếp theo · Làm rõ hướng đi', title: 'Bạn đang chuẩn bị gì cho 3–5 năm tới?', copy: 'Trả lời chuỗi câu hỏi ngắn để nhìn rõ mong muốn, nguồn lực và một bước thử nghiệm phù hợp cho hướng đi thứ hai của bạn.', label: 'Nhìn lại định hướng cá nhân', href: '/khao-sat-co-hoi.html' };
    }
    if (/\/(?:pages\/(?:stories|passive-income)\/|passiveincome\.html$|khao-sat-co-hoi\.html$|2024LOOKBACK|GUITOICUATUONGLAI|gui20namsau|affiliate-|crador-)/i.test(path)) {
      return { eyebrow: 'Bước tiếp theo · Làm rõ hướng đi', title: 'Biến điều vừa đọc thành câu trả lời của riêng bạn', copy: 'Trả lời chuỗi câu hỏi ngắn để nhìn rõ mong muốn, nguồn lực và bước thử nghiệm phù hợp trong giai đoạn hiện tại.', label: 'Nhìn lại định hướng cá nhân', href: '/khao-sat-co-hoi.html' };
    }
    if (/\/pages\/showcase\/(?:ffit_gallery|khoffit|myfit)\.html$/i.test(path)) {
      return { eyebrow: 'Bước tiếp theo · Tìm hiểu', title: 'Xem cách Yến đồng hành kiểm soát cân nặng', copy: 'Đọc rõ phương pháp, đối tượng phù hợp và cách bắt đầu trước khi quyết định có cần trao đổi riêng hay không.', label: 'Tìm hiểu cùng Yến', href: '/kiem-soat-can-nang.html' };
    }
    if (/\/events\.html$/i.test(path)) {
      return { eyebrow: 'Bước tiếp theo · Đăng ký', title: 'Trao đổi trước khi tham dự', copy: 'Gửi thông tin ngắn để Yến phản hồi về nội dung, cách chuẩn bị và mức độ phù hợp của sự kiện với bạn.', label: 'Đăng ký trao đổi', href: '/contact.html?consult=direction' };
    }
    if (focusMode) {
      return { eyebrow: 'Bước tiếp theo · Trao đổi', title: 'Bạn muốn áp dụng vào trường hợp của mình?', copy: 'Nhắn Yến vài thông tin ngắn về mục tiêu và tình trạng hiện tại qua Zalo. Yến sẽ đọc trước rồi phản hồi hướng phù hợp.', label: 'Nhắn Zalo cho Yến', zalo: true };
    }
    if (/\/pages\/digital\/(?!banh-xe-cuoc-doi|digital_index)/i.test(path)) {
      return { eyebrow: 'Bước tiếp theo · Trao đổi', title: 'Bạn muốn áp dụng vào trường hợp của mình?', copy: 'Gửi vài thông tin ngắn về mục tiêu và tình trạng hiện tại. Yến sẽ đọc trước rồi phản hồi hướng phù hợp.', label: 'Đăng ký tư vấn dinh dưỡng', href: '/contact.html?consult=nutrition' };
    }
    if (/\/pages\/digital\/digital_index\.html$/i.test(path) || /\/kham-pha\.html$/i.test(path)) {
      return { eyebrow: 'Bước tiếp theo · Dùng công cụ', title: 'Bắt đầu bằng một bức ảnh rõ hơn về hiện tại', copy: 'Chấm điểm tám lĩnh vực trong 5–7 phút để biết mình nên ưu tiên điều gì trước.', label: 'Làm Bánh xe cuộc đời', href: '/pages/digital/banh-xe-cuoc-doi.html' };
    }
    return { eyebrow: 'Bước tiếp theo · Kết nối', title: 'Chia sẻ điều bạn muốn làm rõ', copy: 'Nhắn Yến một câu ngắn về điều bạn đang quan tâm. Yến sẽ đọc và phản hồi trong vòng 24 giờ.', label: 'Nhắn Zalo cho Yến', zalo: true };
  }

  // Zalo mở thẳng cửa sổ chat (không còn bước quét QR).
  function buildZaloModal() {
    document.querySelectorAll('[data-yt-zalo]').forEach(function (el) {
      if (el._ytZaloBound) return;
      el._ytZaloBound = true;
      el.addEventListener('click', openZalo);
    });
  }

  function buildJourney() {
    var ownsFinalStep = /\/(?:contact|kiem-soat-can-nang|khao-sat-co-hoi|members|members-admin)\.html$/.test(path) || /\/pages\/(?:digital\/banh-xe-cuoc-doi|members\/[^/]+)\.html$/.test(path);
    if (!ownsFinalStep) {
      var step = nextStepForPage();
      var strip = document.createElement('section');
      strip.className = 'yt-contact-strip yt-next-step';
      strip.setAttribute('aria-labelledby', 'yt-next-step-title');
      var action = step.zalo
        ? '<button class="yt-zalo-button" type="button" data-yt-zalo>' + step.label + '</button>'
        : '<a class="yt-zalo-button" href="' + step.href + '">' + step.label + '</a>';
      strip.innerHTML = '<div><span class="yt-next-step-label">' + step.eyebrow + '</span><h2 id="yt-next-step-title">' + step.title + '</h2>' +
        '<p>' + step.copy + '</p></div>' + action;
      document.body.appendChild(strip);
    }
    buildFooter();
    if (document.querySelector('[data-yt-zalo]')) buildZaloModal();
  }


  // ===== Thanh liên hệ nổi: Zalo · Gọi · Hỏi Yến =====

  function buildContactDock() {
    if (document.querySelector('.yt-dock')) return;
    if (/\/(?:contact|members|members-login|members-admin)\.html$/i.test(path) || /\/pages\/(?:books\/doc-sach|members\/[^/]+)\.html$/i.test(path)) return;

    var dock = document.createElement('nav');
    dock.className = 'yt-dock';
    dock.setAttribute('aria-label', 'Liên hệ nhanh với Yến');
    dock.innerHTML =
      '<a class="yt-dock-btn yt-dock-zalo" href="' + ZALO_URL + '" target="_blank" rel="noopener noreferrer" data-dock="zalo">' + ICONS.zalo + '<span class="yt-dock-short">Zalo</span><span class="yt-dock-long">Nhắn Zalo</span></a>' +
      '<button class="yt-dock-btn yt-dock-call" type="button" data-dock="call">' + ICONS.call + '<span>Gọi Yến</span></button>' +
      '<button class="yt-dock-btn yt-dock-ask" type="button" data-dock="ask" aria-haspopup="dialog">' + ICONS.ask + '<span class="yt-dock-short">Hỏi Yến</span><span class="yt-dock-long">Đặt câu hỏi cho Yến</span></button>';
    document.body.appendChild(dock);
    document.body.classList.add('yt-has-dock');

    dock.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-dock]');
      if (!btn) return;
      var kind = btn.getAttribute('data-dock');
      trackAnalyticsEvent('contact_dock_click', { channel: kind });
      if (kind === 'ask') openAsk(btn);
      if (kind === 'call') {
        // Điện thoại: mở trình gọi ngay. Máy tính: hiện popup có số + nút sao chép.
        if (canCallDirectly()) location.href = 'tel:' + PHONE;
        else openCall(btn);
      }
    });
  }

  function canCallDirectly() {
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches && window.matchMedia('(hover: none)').matches;
    var mobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
    return !!(coarse || mobileUA);
  }

  function buildCallSheet() {
    var existing = document.querySelector('.yt-call');
    if (existing) return existing;
    var wrap = document.createElement('div');
    wrap.className = 'yt-call';
    wrap.hidden = true;
    wrap.innerHTML = '<button class="yt-call-backdrop" type="button" tabindex="-1" aria-label="Đóng"></button>' +
      '<section class="yt-call-box" role="dialog" aria-modal="true" aria-labelledby="yt-call-title">' +
      '<button class="yt-call-close" type="button" aria-label="Đóng">×</button>' +
      '<h2 id="yt-call-title">Gọi cho Yến</h2>' +
      '<p class="yt-call-sub">Bạn gọi hoặc nhắn số này bằng điện thoại nha.</p>' +
      '<p class="yt-call-number"></p>' +
      '<div class="yt-call-actions">' +
      '<button class="yt-call-copy" type="button">Sao chép số</button>' +
      '<a class="yt-call-tel">Gọi bằng ứng dụng máy tính</a>' +
      '</div>' +
      '<p class="yt-call-status" role="status" aria-live="polite"></p>' +
      '</section>';
    document.body.appendChild(wrap);
    wrap.querySelector('.yt-call-number').textContent = PHONE_DISPLAY;
    wrap.querySelector('.yt-call-tel').setAttribute('href', 'tel:' + PHONE);
    var status = wrap.querySelector('.yt-call-status');
    wrap.querySelector('.yt-call-backdrop').addEventListener('click', closeCall);
    wrap.querySelector('.yt-call-close').addEventListener('click', closeCall);
    wrap.querySelector('.yt-call-copy').addEventListener('click', function () {
      var done = function () { status.textContent = 'Đã sao chép số ' + PHONE_DISPLAY + '.'; trackAnalyticsEvent('contact_call_copy'); };
      var fallback = function () {
        var range = document.createRange();
        range.selectNodeContents(wrap.querySelector('.yt-call-number'));
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
        try { document.execCommand('copy') ? done() : (status.textContent = 'Bạn bôi đen số ở trên để sao chép nha.'); }
        catch (e) { status.textContent = 'Bạn bôi đen số ở trên để sao chép nha.'; }
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(PHONE).then(done, fallback);
      else fallback();
    });
    wrap.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeCall();
      if (event.key === 'Tab') {
        var focusable = Array.from(wrap.querySelectorAll('.yt-call-box button, .yt-call-box a[href]'));
        var first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
    return wrap;
  }

  function openCall(trigger) {
    var wrap = buildCallSheet();
    wrap._returnFocus = trigger || document.activeElement;
    wrap.querySelector('.yt-call-status').textContent = '';
    wrap.hidden = false;
    requestAnimationFrame(function () { wrap.classList.add('is-open'); });
    setTimeout(function () { wrap.querySelector('.yt-call-copy').focus(); }, 40);
  }

  function closeCall() {
    var wrap = document.querySelector('.yt-call');
    if (!wrap || wrap.hidden) return;
    wrap.classList.remove('is-open');
    wrap.hidden = true;
    if (wrap._returnFocus && typeof wrap._returnFocus.focus === 'function') wrap._returnFocus.focus();
  }

  function buildAskSheet() {
    var existing = document.querySelector('.yt-ask');
    if (existing) return existing;
    var wrap = document.createElement('div');
    wrap.className = 'yt-ask';
    wrap.hidden = true;
    var hasGroup = !!TELEGRAM_COMMUNITY_URL;
    wrap.innerHTML = '<button class="yt-ask-backdrop" type="button" tabindex="-1" aria-label="Đóng"></button>' +
      '<section class="yt-ask-sheet" role="dialog" aria-modal="true" aria-labelledby="yt-ask-title">' +
      '<button class="yt-ask-close" type="button" aria-label="Đóng">×</button>' +
      '<form class="yt-ask-form" novalidate>' +
      '<h2 id="yt-ask-title">Bạn muốn hỏi Yến điều gì?</h2>' +
      '<p class="yt-ask-sub">Yến đọc từng câu và trả lời trong vòng 24 giờ.</p>' +
      '<fieldset class="yt-ask-topics"><legend>Chủ đề</legend>' +
      TOPICS.map(function (t, i) { return '<label><input type="radio" name="topic" value="' + t + '"' + (i === 0 ? ' checked' : '') + '><span>' + t + '</span></label>'; }).join('') +
      '</fieldset>' +
      '<label class="yt-ask-field"><span>Câu hỏi của bạn</span><textarea name="message" rows="3" maxlength="1500" required placeholder="Ví dụ: Mình làm văn phòng, chiều hay đói, nên ăn gì nhẹ…"></textarea></label>' +
      '<label class="yt-ask-field"><span>Tên gọi</span><input name="name" type="text" maxlength="120" autocomplete="given-name" required placeholder="Yến nên gọi bạn là gì?"></label>' +
      '<label class="yt-ask-field"><span>Zalo / SĐT để Yến trả lời</span><input name="phone" type="tel" inputmode="tel" maxlength="20" autocomplete="tel" required placeholder="09xx xxx xxx"></label>' +
      '<div class="yt-ask-hp" aria-hidden="true"><label>Website <input name="website" type="text" tabindex="-1" autocomplete="off"></label></div>' +
      (hasGroup ? '<label class="yt-ask-consent"><input type="checkbox" name="share" checked><span>Cho Yến dùng câu hỏi này (giấu tên) để trả lời chung trong nhóm Telegram, giúp người khác cùng thắc mắc.</span></label>' : '') +
      '<p class="yt-ask-status" role="alert"></p>' +
      '<button class="yt-ask-send" type="submit">Gửi câu hỏi cho Yến</button>' +
      '<p class="yt-ask-privacy">Thông tin chỉ Yến đọc, không chia sẻ cho ai. <a href="/privacy.html">Chính sách bảo mật</a></p>' +
      '</form>' +
      '<div class="yt-ask-done" hidden tabindex="-1">' +
      '<div class="yt-ask-check" aria-hidden="true">✓</div>' +
      '<h2>Yến nhận được rồi nha!</h2>' +
      '<p class="yt-ask-sub">Yến sẽ nhắn lại qua Zalo/điện thoại trong vòng 24 giờ.</p>' +
      (hasGroup ? '<div class="yt-ask-tg"><strong>Trong lúc chờ, vào ' + TELEGRAM_COMMUNITY_NAME + ' trên Telegram</strong>' +
        '<p>Yến chia sẻ mẹo ăn uống, vận động nhẹ và trả lời những câu hỏi hay (giấu tên) trong nhóm.</p>' +
        '<a class="yt-ask-tg-btn" href="' + TELEGRAM_COMMUNITY_URL + '" target="_blank" rel="noopener noreferrer">' + ICONS.tg + 'Vào nhóm Telegram</a></div>' : '') +
      '<button class="yt-ask-later" type="button">' + (hasGroup ? 'Để sau' : 'Đóng') + '</button>' +
      '</div></section>';
    document.body.appendChild(wrap);

    var form = wrap.querySelector('.yt-ask-form');
    var status = wrap.querySelector('.yt-ask-status');
    var send = wrap.querySelector('.yt-ask-send');
    var done = wrap.querySelector('.yt-ask-done');
    var lastSent = 0;

    wrap.querySelector('.yt-ask-backdrop').addEventListener('click', closeAsk);
    wrap.querySelector('.yt-ask-close').addEventListener('click', closeAsk);
    wrap.querySelector('.yt-ask-later').addEventListener('click', closeAsk);
    var tgBtn = wrap.querySelector('.yt-ask-tg-btn');
    if (tgBtn) tgBtn.addEventListener('click', function () { trackAnalyticsEvent('telegram_community_click', { source: 'ask_success' }); });
    wrap.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeAsk();
      if (event.key === 'Tab') {
        var focusable = Array.from(wrap.querySelectorAll('.yt-ask-sheet button, .yt-ask-sheet a[href], .yt-ask-sheet input:not([tabindex="-1"]), .yt-ask-sheet textarea'))
          .filter(function (el) { return !el.disabled && el.offsetParent !== null; });
        if (!focusable.length) return;
        var first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });

    form.addEventListener('input', function () { status.textContent = ''; });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      status.textContent = '';
      var data = new FormData(form);
      var name = String(data.get('name') || '').trim();
      var phone = String(data.get('phone') || '').trim();
      var message = String(data.get('message') || '').trim();
      if (!message) { status.textContent = 'Bạn nhập câu hỏi giúp Yến nha.'; form.message.focus(); return; }
      if (!name) { status.textContent = 'Bạn cho Yến biết tên gọi nha.'; form.name.focus(); return; }
      if (!/^[+0-9 .()-]{8,20}$/.test(phone)) { status.textContent = 'Số Zalo/điện thoại chưa đúng, bạn kiểm tra lại giúp Yến.'; form.phone.focus(); return; }
      if (Date.now() - lastSent < 30000) { status.textContent = 'Bạn vừa gửi xong, đợi chút rồi gửi câu tiếp nha.'; return; }
      var topic = String(data.get('topic') || 'Khác');
      var extra = '\n\nTrang đang đọc: ' + location.pathname;
      if (TELEGRAM_COMMUNITY_URL) extra += '\nCho phép dùng (giấu tên) trong nhóm: ' + (data.get('share') ? 'Có' : 'Không');
      var payload = { type: 'Câu hỏi cho Yến · ' + topic, name: name, phone: phone, email: '', message: message + extra, website: String(data.get('website') || '') };
      // Hiện màn hình cảm ơn ngay; máy chủ gửi Telegram chạy nền (mất vài giây).
      // Nếu gửi lỗi thì mở lại form, giữ nguyên nội dung và báo lỗi.
      send.disabled = true;
      lastSent = Date.now();
      form.hidden = true;
      done.hidden = false;
      done.focus();
      fetch(QUESTION_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), keepalive: true })
        .then(function (res) { return res.json().catch(function () { return {}; }).then(function (r) { if (!res.ok || !r.ok) throw new Error(r.error || ''); }); })
        .then(function () {
          trackAnalyticsEvent('ask_question_success', { topic: topic });
          form.reset();
        })
        .catch(function (err) {
          lastSent = 0;
          trackAnalyticsEvent('ask_question_error');
          if (wrap.hidden) openAsk();
          form.hidden = false;
          done.hidden = true;
          status.innerHTML = (err && err.message ? err.message + ' ' : 'Chưa gửi được câu hỏi. ') + 'Bạn bấm gửi lại, hoặc <a href="' + ZALO_URL + '" target="_blank" rel="noopener noreferrer">nhắn Zalo cho Yến</a> nha.';
          send.focus();
        })
        .then(function () { send.disabled = false; });
    });
    return wrap;
  }

  function openAsk(trigger) {
    var wrap = buildAskSheet();
    wrap._returnFocus = trigger || document.activeElement;
    wrap.querySelector('.yt-ask-form').hidden = false;
    wrap.querySelector('.yt-ask-done').hidden = true;
    wrap.hidden = false;
    document.documentElement.classList.add('yt-ask-open');
    requestAnimationFrame(function () { wrap.classList.add('is-open'); });
    trackAnalyticsEvent('ask_question_open');
    setTimeout(function () { var ta = wrap.querySelector('textarea'); if (ta) ta.focus(); }, 60);
  }

  function closeAsk() {
    var wrap = document.querySelector('.yt-ask');
    if (!wrap || wrap.hidden) return;
    wrap.classList.remove('is-open');
    document.documentElement.classList.remove('yt-ask-open');
    wrap.hidden = true;
    if (wrap._returnFocus && typeof wrap._returnFocus.focus === 'function') wrap._returnFocus.focus();
  }

  function improveContent() {
    document.querySelectorAll('a[target="_blank"]').forEach(function (a) {
      var rel = new Set((a.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
      rel.add('noopener'); rel.add('noreferrer'); a.setAttribute('rel', Array.from(rel).join(' '));
    });
  }

  document.body.classList.add('yt-unified');
  hideLegacyShell();
  var siteHeader = buildHeader();
  buildGroupReturn(siteHeader);
  applyDesignSystem();
  improveContent();
  buildJourney();
  buildContactDock();
})();
