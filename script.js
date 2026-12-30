/* JUSTECH Tistory Theme - 헤더 스크롤 상태, 모바일 메뉴 토글 */
(function () {
  var hd = document.getElementById('hd');
  var btn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav') || document.getElementById('gnav');

  function onScroll() {
    if (!hd) return;
    if (window.pageYOffset > 8) hd.classList.add('scrolled');
    else hd.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function closeMenu() {
    if (hd) hd.classList.remove('nav-open');
    document.body.classList.remove('menu-open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = hd ? !hd.classList.contains('nav-open') : false;
      if (open) {
        hd.classList.add('nav-open');
        document.body.classList.add('menu-open');
      } else {
        closeMenu();
      }
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target && e.target.tagName === 'A') closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }
})();

/* ===== 글 화면: 다음 글 자동 로드 (무한 스크롤) ===== */
(function () {
  var article = document.querySelector('article.post') || document.querySelector('.post');
  if (!article) return;
  var nextA = document.querySelector('.post-nav a.next') || document.querySelector('.post-nav a[href*="/"]');
  if (!nextA || !nextA.href) return;
  var container = article.parentNode;
  var sentinel = document.createElement('div');
  sentinel.className = 'auto-load-sentinel';
  sentinel.textContent = '';
  container.appendChild(sentinel);

  var isLoading = false;
  var nextUrl = nextA.href;

  function setCanonical(url) {
    var link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = url;
  }
  setCanonical(location.href);

  function strip(node) {
    if (!node) return;
    var nav = node.querySelector('.post-nav');
    if (nav) nav.remove();
    var comments = node.querySelector('.post-comments, #comments, .comments');
    if (comments) comments.remove();
    return node;
  }

  async function loadNext(url) {
    if (isLoading || !url) return;
    isLoading = true;
    sentinel.textContent = '다음 글 불러오는 중...';
    var pending = url;
    nextUrl = null;
    try {
      var res = await fetch(pending, { credentials: 'same-origin' });
      var text = await res.text();
      var doc = new DOMParser().parseFromString(text, 'text/html');
      var nextArticle = doc.querySelector('article.post') || doc.querySelector('.post');
      if (!nextArticle) {
        sentinel.textContent = '더 이상 글이 없습니다.';
        if (observer) observer.disconnect();
        return;
      }
      var clone = document.importNode(nextArticle, true);
      strip(clone);
      container.insertBefore(clone, sentinel);

      var newNext = doc.querySelector('.post-nav a.next');
      nextUrl = newNext ? newNext.href : null;

      var newTitleEl = clone.querySelector('.post-title, h1, h2');
      var newTitle = newTitleEl ? newTitleEl.textContent.trim() : document.title;
      document.title = newTitle;
      history.pushState({ url: pending }, newTitle, pending);
      setCanonical(pending);

      if (!nextUrl) {
        sentinel.textContent = '마지막 글입니다.';
        if (observer) observer.disconnect();
      } else {
        sentinel.textContent = '';
      }
    } catch (e) {
      sentinel.textContent = '불러오기 실패';
      nextUrl = pending;
    } finally {
      isLoading = false;
    }
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && nextUrl) {
        loadNext(nextUrl);
      }
    });
  }, { rootMargin: '300px' });
  observer.observe(sentinel);
})();

/* ===== 홈 유튜브: 호버 1초 후 재생 ===== */
(function () {
  var cards = document.querySelectorAll('.yt-card');
  if (!cards.length) return;
  cards.forEach(function (card) {
    var timer = null;
    card.addEventListener('mouseenter', function () {
      timer = setTimeout(function () {
        var iframe = card.querySelector('.yt-player');
        if (iframe && !iframe.src) {
          iframe.src = iframe.getAttribute('data-src');
        }
        card.classList.add('playing');
      }, 1000);
    });
    card.addEventListener('mouseleave', function () {
      if (timer) clearTimeout(timer);
      timer = null;
      card.classList.remove('playing');
      var iframe = card.querySelector('.yt-player');
      if (iframe) iframe.src = '';
    });
  });
})();

/* ===== 홈 블로그 새 소식: RSS로 실제 글 연결 ===== */
(function () {
  var list = document.getElementById('blogList');
  if (!list) return;
  fetch('/rss', { credentials: 'same-origin' })
    .then(function (r) { return r.text(); })
    .then(function (text) {
      var doc = new DOMParser().parseFromString(text, 'text/xml');
      var items = Array.from(doc.querySelectorAll('item')).slice(0, 8);
      if (!items.length) return;
      list.innerHTML = items.map(function (item, idx) {
        var title = (item.querySelector('title') ? item.querySelector('title').textContent : '').trim();
        var link = (item.querySelector('link') ? item.querySelector('link').textContent : '').trim();
        var cat = (item.querySelector('category') ? item.querySelector('category').textContent : '').trim();
        var pub = (item.querySelector('pubDate') ? item.querySelector('pubDate').textContent : '').trim();
        var desc = (item.querySelector('description') ? item.querySelector('description').textContent : '');
        var m = desc.match(/<img[^>]*?src=["\x27]([^"\x27]+)["\x27]/i);
        var img = m ? m[1] : '';
        var date = '';
        if (pub) {
          var d = new Date(pub);
          if (!isNaN(d)) {
            date = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
          }
        }
        var isNew = idx === 0 ? '<span class="bc-new">NEW</span>' : '';
        return '<a class="blog-card" href="' + link + '" target="_blank" rel="noopener">' +
          '<div class="bc-thumb">' + (img ? '<img src="' + img + '" alt="' + title.replace(/"/g, '&quot;') + '" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : '') + '</div>' +
          '<div class="bc-body">' +
          '<div class="bc-meta">' + isNew + (date ? '<span>' + date + '</span>' : '') + (cat ? '<span>' + cat + '</span>' : '') + '</div>' +
          '<b class="bc-title">' + title + '</b>' +
          '</div></a>';
      }).join('');
    })
    .catch(function () { /* keep empty on failure */ });
})();

/* ===== 유튜브 카루셀 좌우 이동 ===== */
(function () {
  var grid = document.getElementById('ytGrid');
  if (!grid) return;
  var prev = document.querySelector('.yt-prev');
  var next = document.querySelector('.yt-next');
  function step(dir) {
    var card = grid.querySelector('.yt-card');
    var w = card ? card.offsetWidth + 16 : 300;
    grid.scrollBy({ left: dir * w, behavior: 'smooth' });
  }
  if (prev) prev.addEventListener('click', function () { step(-1); });
  if (next) next.addEventListener('click', function () { step(1); });
})();
