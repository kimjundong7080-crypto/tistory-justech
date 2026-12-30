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
