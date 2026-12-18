/* VISION HAIR INSIGHT 글 상세 페이지 — "← 전 단계로 돌아가기" 링크를 들어온 곳에 맞춥니다.
   - 홈페이지 메인(인사이트 섹션)에서 들어온 경우: 메인 페이지의 인사이트 섹션(/#insight)으로
   - 월간 목록에서 들어온 경우(또는 직접 들어온 경우): 월간 목록의 해당 글 위치(#vhi-...)로 */
(function () {
  var backLinks = document.querySelectorAll('a.vhi-back');
  if (!backLinks.length) return;

  var listUrl = null;
  for (var i = 0; i < backLinks.length; i++) {
    var href = backLinks[i].getAttribute('href');
    if (!href) continue;
    var abs = new URL(href, location.href);
    if (abs.hash.indexOf('#vhi-') === 0) { listUrl = abs; break; }
  }
  if (!listUrl) return;

  var match = listUrl.pathname.match(/^(.*\/)insight\/[^/]+\/$/);
  if (!match) return;
  var siteRoot = match[1];

  var origin = null;
  var KEY = 'vhi-back-origin';
  var ref = document.referrer ? new URL(document.referrer) : null;
  if (ref && ref.origin === location.origin) {
    var p = ref.pathname;
    if (p === siteRoot || p === siteRoot + 'index.html') {
      origin = 'home';
    } else if (
      p === listUrl.pathname || p === listUrl.pathname + 'index.html' ||
      p === siteRoot + 'insight/' || p === siteRoot + 'insight/index.html'
    ) {
      origin = 'issue';
    } else {
      /* 같은 호의 이전 글/다음 글로 이어서 들어온 경우: 처음 들어온 곳을 유지 */
      try { origin = sessionStorage.getItem(KEY); } catch (e) {}
    }
  }
  if (origin) {
    try { sessionStorage.setItem(KEY, origin); } catch (e) {}
  }

  if (origin === 'home') {
    var homeUrl = location.origin + siteRoot + '#insight';
    for (var j = 0; j < backLinks.length; j++) backLinks[j].setAttribute('href', homeUrl);
  }
})();
