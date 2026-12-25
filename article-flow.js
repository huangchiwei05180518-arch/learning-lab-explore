/* Retain older article bookmarks while all sections stay in the document. */
(() => {
  const main = document.querySelector('main.article-flow');
  if (!main) return;
  const sections = main.id==='diagram'&&!main.querySelector('.article-toc')
    ? [...main.querySelectorAll(':scope > :is(div,section)[id]:not(#sources)')]
    : [...main.querySelectorAll('section.book-spread, section.story-section, section.page, section.slide')];
  const toc = main.querySelector('.article-toc');
  const hasSidebar = toc && main.querySelector('[data-article-toc-sidebar]');
  const wideToc = hasSidebar && matchMedia('screen and (min-width: 80rem)');
  const tocList = toc?.querySelector('nav ol');
  const tocReturn = main.querySelector('.article-toc-return a');
  if (tocList && sections[0]?.id) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + encodeURIComponent(sections[0].id);
    link.textContent = main.id === 'diagram' ? '圖解開頭' : '文章開頭';
    item.append(link);
    tocList.prepend(item);
  }
  const quickToc = wideToc && tocList && typeof HTMLDialogElement !== 'undefined' &&
    HTMLDialogElement.prototype.showModal ? createQuickToc(tocList) : null;
  const progress = typeof labReadingProgress !== 'undefined' ?
    labReadingProgress?.attach(main, sections) : null;
  let nonReadingLanding;

  function createQuickToc(list) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'article-toc-quick';
    button.textContent = '目錄';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', 'article-toc-dialog');
    button.hidden = true;

    const dialog = document.createElement('dialog');
    dialog.id = 'article-toc-dialog';
    dialog.className = 'article-toc-dialog';
    dialog.setAttribute('aria-labelledby', 'article-toc-dialog-title');
    dialog.innerHTML = '<div><strong id="article-toc-dialog-title">文章目錄</strong><button type="button" autofocus>關閉</button></div>';
    if (main.id === 'diagram') dialog.querySelector('strong').textContent = '圖解目錄';
    const menu = list.cloneNode(true);
    dialog.append(menu);
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    button.addEventListener('click', () => {
      dialog.showModal();
      const current = menu.querySelector('[aria-current="location"]');
      if (current && menu.scrollHeight > menu.clientHeight) {
        const offset = current.getBoundingClientRect().top - menu.getBoundingClientRect().top;
        menu.scrollTop += offset - (menu.clientHeight - current.offsetHeight) / 2;
      }
    });
    main.append(button, dialog);
    return {button, dialog, links:[...menu.querySelectorAll('a')]};
  }

  if (wideToc) {
    function setTocLayout() {
      main.toggleAttribute('data-toc-sidebar-ready', wideToc.matches);
      toc.open = wideToc.matches || location.hash === '#article-toc';
      if (wideToc.matches && quickToc?.dialog.open) quickToc.dialog.close();
    }
    wideToc.addEventListener('change', setTocLayout);
    setTocLayout();
  }

  function targetFor(hash) {
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return null; }
    if (!id) return null;

    const direct = document.getElementById(id);
    if (direct && main.contains(direct)) return direct;
    if (id.startsWith('recommend-')) return main.querySelector('#article-more');

    const match = /^page=([a-z\d-]+)(?:\.(\d+))?$/.exec(id);
    if (!match) return sections.find(section => section.dataset.spread === id);
    const [, key, rawBlock] = match;
    const block = Number(rawBlock || 0);

    if (/^\d+$/.test(key)) {
      const index = Number(key) - 1;
      return sections.find(section => section.dataset.sectionIndex === String(index)) ||
        sections[Math.max(0, Math.min(index, sections.length - 1))];
    }

    const relatedCards = main.querySelector('#alpine-related-cards, [data-related-cards-summary]');
    if (key === 'cards' && relatedCards) return relatedCards;
    const rootsComparison = document.getElementById('page=roots-comparison');
    if (key === 'concept-2' && block > 0 && rootsComparison) return rootsComparison;

    const section = sections.find(section => section.dataset.spread === key || section.id === 'story-' + key);
    if (!section || block === 0) return section;
    const blocks = [...section.children].slice(1).filter(node => !node.matches('.field-jump, .article-chapter-switch'));
    return blocks[Math.min(block, blocks.length - 1)] || section;
  }

  function restoreAlias() {
    const target = targetFor(location.hash);
    if (toc && target === toc) toc.open = true;
    const sources = openSources(target);
    nonReadingLanding = target?.closest?.('footer.article-footer') || (sources ? target : null);
    if (target && target.id !== location.hash.slice(1)) target.scrollIntoView({block:'start', behavior:'instant'});
  }

  function openSources(target) {
    const sources = target?.querySelector?.(':scope > details[data-article-sources]:first-child');
    if (sources) sources.open = true;
    return sources;
  }

  main.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = targetFor(link.hash);
    if (!target) return;
    openSources(target);
    if (!toc?.contains(link) && !quickToc?.dialog.contains(link) && !link.hasAttribute('data-article-continue')) return;
    if (quickToc?.dialog.open) quickToc.dialog.close();
    if (!wideToc?.matches) toc.open = false;
    // Position the section after any open menu has closed.
    requestAnimationFrame(() => {
      target.tabIndex = -1;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'start', behavior:'instant'});
    });
  });
  toc?.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !toc.open || wideToc?.matches) return;
    toc.open = false;
    toc.querySelector('summary').focus();
  });

  function openToc(event) {
    if (!toc || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    toc.open = true;
    requestAnimationFrame(() => toc.querySelector('summary')?.focus({preventScroll:true}));
  }
  tocReturn?.addEventListener('click', openToc);
  if (hasSidebar) document.querySelector('[data-article-toc-jump]')?.addEventListener('click', openToc);

  const position = toc?.querySelector('.toc-position');
  if (position || hasSidebar) {
    const initialLabel = position?.textContent;
    const entries = [...toc.querySelectorAll('nav a')].map((link, index) => ({
      link, quickLink:quickToc?.links[index], section:targetFor(link.hash)
    })).filter(entry => entry.section);
    let activeIndex = -1;
    let lastSavedIndex = -1;
    let frame = 0;

    function updatePosition() {
      frame = 0;
      if (quickToc) {
        quickToc.button.hidden = wideToc.matches || toc.getBoundingClientRect().bottom > 0 ||
          tocReturn?.getBoundingClientRect().top < window.innerHeight - 24;
      }
      const readingLine = Math.min(96, window.innerHeight * .15);
      const index = entries.findLastIndex(entry => entry.section.getBoundingClientRect().top <= readingLine);
      const entry = entries[index];
      if (progress && entry && index !== lastSavedIndex && entry.section.getBoundingClientRect().bottom > 0) {
        const landing = nonReadingLanding?.getBoundingClientRect();
        if (!landing || landing.top >= window.innerHeight || landing.bottom <= 0) {
          progress.visit(entry.section);
          lastSavedIndex = index;
        }
      }
      if (index === activeIndex) return;
      entries[activeIndex]?.link.removeAttribute('aria-current');
      entries[activeIndex]?.quickLink?.removeAttribute('aria-current');
      const current = entry?.link;
      current?.setAttribute('aria-current', 'location');
      entries[index]?.quickLink?.setAttribute('aria-current', 'location');
      if (current && wideToc?.matches && toc.scrollHeight > toc.clientHeight) {
        const top = current.offsetTop;
        if (top < toc.scrollTop) toc.scrollTop = top;
        else if (top + current.offsetHeight > toc.scrollTop + toc.clientHeight) {
          toc.scrollTop = top + current.offsetHeight - toc.clientHeight;
        }
      }
      if (position) position.textContent = index <= 0 ? initialLabel : `第 ${index}／${entries.length - 1} 節`;
      activeIndex = index;
    }

    function schedulePosition() {
      if (!frame) frame = requestAnimationFrame(updatePosition);
    }

    addEventListener('scroll', schedulePosition, { passive: true });
    addEventListener('resize', schedulePosition);
    addEventListener('pageshow', schedulePosition);
    addEventListener('hashchange', schedulePosition);
    toc.addEventListener('toggle', schedulePosition);
    schedulePosition();
  }

  addEventListener('hashchange', restoreAlias);
  // Search supplements open before this script. The card return controller may
  // then refine the section landing to the exact line the reader left from.
  restoreAlias();
})();
