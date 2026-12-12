/* Shared local reading state. Each article has its own storage key. */
const labReadingProgress = (() => {
  const legacyKey = 'lab-reading-progress-v1';
  const articlePrefix = 'lab-reading-progress-v2:';
  let storage;
  try {
    storage = window.localStorage;
    storage.getItem(legacyKey);
  } catch {
    return null;
  }

  function stored(key) {
    try {
      return JSON.parse(storage.getItem(key));
    } catch {
      return null;
    }
  }

  function valid(record) {
    return record && typeof record.section === 'string' && typeof record.finished === 'boolean';
  }

  function legacy() {
    const records = stored(legacyKey);
    return Array.isArray(records) ?
      records.filter(record => valid(record) && typeof record.id === 'string') : [];
  }

  function latest(id) {
    const record = stored(articlePrefix + id);
    if (record?.removed) return null;
    return valid(record) ? record : legacy().find(item => item.id === id);
  }

  function read() {
    const records = new Map();
    legacy().forEach((record, index) => {
      if (!records.has(record.id)) records.set(record.id, {...record, time:-index});
    });
    for (let index = 0; index < storage.length; index++) {
      const key = storage.key(index);
      if (!key?.startsWith(articlePrefix)) continue;
      const id = key.slice(articlePrefix.length);
      const record = stored(key);
      if (record?.removed) records.delete(id);
      else if (valid(record) && Number.isFinite(record.time)) records.set(id, {...record, id});
    }
    return [...records.values()].sort((a,b) => b.time - a.time)
      .map(({id,section,finished}) => ({id,section,finished}));
  }

  function write(id, record) {
    try {
      storage.setItem(articlePrefix + id, JSON.stringify(record));
      return true;
    } catch {
      return false;
    }
  }

  function onStorage(render) {
    addEventListener('storage', event => {
      if (event.key === legacyKey || event.key?.startsWith(articlePrefix) || event.key === null) render();
    });
  }

  function updateOnReturn(render) {
    addEventListener('pageshow', render);
    onStorage(render);
    render();
  }

  function continuation(record) {
    if (!record || record.finished || typeof labArticleResumeIndex === 'undefined') return null;
    const {id, section} = record;
    const index = labArticleResumeIndex;
    if (!Object.hasOwn(index, id) || !Object.hasOwn(index[id].chapters, section)) return null;
    const article = index[id];
    return {name:article.name, chapter:article.chapters[section], href:article.href + '#' + encodeURIComponent(section)};
  }

  function showLatest(panel) {
    const link = panel.querySelector('[data-reading-link]');
    const title = panel.querySelector('[data-reading-title]');
    const chapter = panel.querySelector('[data-reading-chapter]');
    const remove = panel.querySelector('[data-reading-remove]');
    let current;

    function render() {
      current = read().find(continuation);
      const article = continuation(current);
      panel.hidden = !article;
      if (!article) return;
      link.href = article.href;
      title.textContent = article.name;
      chapter.textContent = article.chapter;
    }

    remove.addEventListener('click', () => {
      // Retain a marker so an older saved position for the same article stays removed.
      if (!current || !write(current.id, {removed:true})) return;
      render();
      (panel.hidden ? document.querySelector('.home-primary') : link)?.focus();
    });
    updateOnReturn(render);
  }

  function showArticleCards(panel) {
    const summary = panel.querySelector('[data-series-progress]');
    const cards = [...panel.querySelectorAll('.reading-progress-card')].map(card => ({
      id:card.dataset.seriesArticle ?? card.dataset.recommendationArticle,
      start:card.querySelector('.article-recommendation-link'),
      starter:card.querySelector('.series-starter-label'),
      done:card.querySelector('[data-reading-finished]'),
      resume:card.querySelector('[data-reading-resume]')
    }));
    if (!cards.length) return;

    updateOnReturn(() => {
      const records = new Map(read().map(record => [record.id, record]));
      let completed = 0;
      for (const card of cards) {
        const record = records.get(card.id);
        const resume = continuation(record);
        if (record?.finished) completed++;
        if (card.starter) card.starter.hidden = Boolean(record?.finished || resume);
        card.done.hidden = !record?.finished;
        card.resume.hidden = !resume;
        if (resume) {
          const target = new URL(card.start.href);
          target.hash = new URL(resume.href, location.href).hash;
          card.resume.href = target.href;
          card.resume.textContent = '續讀 · ' + resume.chapter;
          card.resume.setAttribute('aria-label', '續讀「' + resume.name + '」的' + resume.chapter);
        }
      }
      if (summary) {
        summary.hidden = !completed;
        if (completed) summary.textContent = `已讀完 ${completed}／${cards.length} 篇`;
      }
    });
  }

  function attach(main, sections) {
    const classification = main.querySelector('[data-reading-article]');
    const footer = main.querySelector('.article-footer');
    const id = classification?.dataset.readingArticle;
    if (!id || !footer) return;
    const chapters = new Map(sections.slice(1)
      .filter(section => !section.firstElementChild?.matches('details[data-article-sources]'))
      .map(section => [section.id, section]));
    const get = () => latest(id);
    const remember = (section, finished) => write(id, {section, finished, time:Date.now()});

    const prompt = document.createElement('a');
    prompt.className = 'article-continue';
    prompt.dataset.articleContinue = '';
    prompt.hidden = true;
    classification.after(prompt);

    const done = document.createElement('button');
    done.className = 'article-reading-done';
    done.type = 'button';
    footer.prepend(done);
    let currentSection = '';

    function render() {
      const previous = get();
      done.textContent = previous?.finished ? '取消讀完標記' : '標為讀完';
      done.toggleAttribute('data-finished', Boolean(previous?.finished));
      const anchor = chapters.get(previous?.section);
      prompt.hidden = !anchor || previous.finished || Boolean(location.hash) ||
        new URLSearchParams(location.search).get('resume') === '1';
      if (prompt.hidden) return;
      const heading = anchor.querySelector('h2,h3')?.textContent.trim();
      prompt.textContent = heading ? '續讀 · ' + heading : '回到上次讀到的章節';
      prompt.href = '#' + encodeURIComponent(anchor.id);
    }

    done.addEventListener('click', () => {
      const previous = get();
      if (remember(currentSection || previous?.section || '', !previous?.finished)) render();
    });
    addEventListener('hashchange', render);
    updateOnReturn(render);

    return {
      visit(section) {
        if (!chapters.has(section?.id)) return;
        currentSection = section.id;
        if (!get()?.finished) remember(currentSection, false);
      }
    };
  }

  const panel = document.querySelector('[data-reading-home]');
  if (panel) showLatest(panel);
  const cards = document.querySelector('[data-reading-series]') ?? document.querySelector('#article-more');
  if (cards) {
    // The deferred link controller adds return destinations to the title links.
    document.addEventListener('DOMContentLoaded', () => showArticleCards(cards), {once:true});
  }
  return {attach, read, continuation, onStorage};
})();
