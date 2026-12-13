(() => {
  'use strict';

  const main = document.getElementById('main');
  const top = document.getElementById('top');
  const foot = document.getElementById('foot');
  const notice = document.getElementById('notice');
  const catalog = window.AVE_DEMO_DATA;
  const editionsElement = document.getElementById('portal-editions');
  const publication = editionsElement ? JSON.parse(editionsElement.textContent) : null;
  // Pages serves .html views at clean URLs. A trailing slash would make
  // relative token images and detail links resolve inside a fictitious folder.
  if (publication && /^\/(headlines|market)\/$/.test(location.pathname)) {
    history.replaceState(history.state, '', location.pathname.slice(0, -1) + location.search + location.hash);
  }
  const paths = publication
    ? { plaza: '/', headlines: '/headlines.html', market: '/market.html' }
    : { plaza: 'index.html', headlines: 'headlines.html', market: 'market.html' };
  const pageName = location.pathname.split('/').pop().replace(/\.html$/, '');
  const view = ['headlines', 'market'].includes(pageName) ? pageName : 'plaza';
  const state = { lang: 'zh', route: 'home', id: '', chain: 'all', search: '' };
  const localIssues = ['2026-11-17-am', '2026-11-18-am', '2026-11-18-pm', '2026-11-19-am'];
  const latestIssue = localIssues[localIssues.length - 1];
  const coverStory = catalog.featured || {id: catalog.topics[0].id, image: assetIcon(catalog.topics[0].tokens[0]), alt: catalog.topics[0].title};
  const viewNames = {
    plaza: ['主线广场', 'Plaza'],
    headlines: ['AI 头条', 'Headlines'],
    market: ['叙事行情表', 'Market table']
  };

  function label(zh, en) {
    return state.lang === 'en' ? en : zh;
  }
  function t(value) {
    if (typeof value === 'string') return value;
    return value?.[state.lang] || value?.zh || '';
  }
  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }
  function link(route = 'home', id = '', lang = state.lang) {
    const address = id ? route + '/' + encodeURIComponent(id) : route;
    return '#' + address + (lang === 'en' ? '?lang=en' : '');
  }
  function brief(date, slot) {
    if (publication) {
      if (!date || !slot) return publication.latest[state.lang];
      const edition = publication.editions[date + '-' + slot];
      return edition?.[state.lang] || edition?.zh || '/archive/';
    }
    const entry = date && slot ? date + '-' + slot : latestIssue;
    const mirrored = localIssues.includes(entry);
    const hasEnglish = mirrored || catalog.topics.some(topic =>
      topic.issues.some(issue => issue.date === date && issue.slot === slot && issue.en));
    const dir = entry + (state.lang === 'en' && hasEnglish ? '/en/' : '/');
    return mirrored ? 'briefs/' + dir + 'index.html' : 'https://daily.aveai.trade/' + dir;
  }
  function money(value) {
    if (!Number.isFinite(value)) return label('未披露', 'Unavailable');
    const units = [[1e9,'B'],[1e6,'M'],[1e3,'K']];
    const unit = units.find(([limit]) => Math.abs(value) >= limit);
    return '$' + (unit ? (value / unit[0]).toLocaleString('en-US',{maximumFractionDigits:2}) + unit[1]
      : value.toLocaleString('en-US',{maximumFractionDigits:2}));
  }
  function date(value) {
    if (!value) return '—';
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value.slice(5).replace('-', '/');
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23' }).formatToParts(new Date(value));
    const get = key => parts.find(part => part.type === key)?.value;
    return get('month') + '/' + get('day') + ' ' + get('hour') + ':' + get('minute');
  }
  const calendar = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' });
  function editionDay(value) {
    return value.includes('T') ? calendar.format(new Date(value)) : value;
  }
  function newestFirst(left, right) {
    const days = editionDay(right).localeCompare(editionDay(left));
    if (days) return days;
    if (left.includes('T') && right.includes('T')) return Date.parse(right) - Date.parse(left);
    return Number(right.includes('T')) - Number(left.includes('T'));
  }
  const snapshotDay = editionDay(catalog.asOf);

  const icons = {
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    external:'<path d="M7 17 17 7M7 7h10v10"/>',
    compare:'<path d="M4 6h7M4 12h11M4 18h7m3-12h5m-2.5-2.5V8.5M15 18h5"/>',
    grid:'<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.5"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.5"/><rect x="14" y="14" width="6.5" height="6.5" rx="1.5"/>',
    news:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h4v4H7zm7 0h3m-3 4h3M7 16h10"/>',
    table:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M10 4v16"/>',
    clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
    activity:'<path d="M2 12h4l3-7 5 14 3-7h5"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/>',
    layers:'<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
    time:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>'
  };
  function ico(name,size=18) {
    return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+(icons[name] || icons.arrow)+'</svg>';
  }
  function assetIcon(token) {
    if (!token?.address) return '';
    const address = token.address.startsWith('0x') ? token.address.toLowerCase() : token.address;
    return window.AVE_ASSET_ICONS?.[token.chain.toLowerCase() + ':' + address] || '';
  }
  function latestEvent(topic) {
    return [...topic.timeline].sort((a,b)=>newestFirst(a.time,b.time))[0];
  }

  function heatStamp(value) {
    return value ? `<time datetime="${esc(value)}">${esc(date(value))} UTC+8</time>` : '';
  }

  function eventHeat(event) {
    if (!event || !event.sources?.some(s => /^https:\/\/(?:www\.)?(?:x|twitter)\.com\//.test(s.url))) return '';
    const batch = window.AVE_EVENT_HEAT;
    const reading = batch?.events?.[event.id];
    const post = reading?.post;
    const cited = event.sources
      .map(source => source.url)
      .filter(url => /^https:\/\/(?:www\.)?(?:x|twitter)\.com\/[^?#]+\/status\/\d+/.test(url));
    const source = post ? cited.find(url => url.match(/\/status\/(\d+)/)?.[1] === String(post.id)) : cited[0];
    const status = reading?.status || (source ? 'sampling' : 'no-post');
    const value = status === 'ranked' ? esc(reading.score) + '/100'
      : status === 'measured' ? '+' + reading.delta.toLocaleString(state.lang) + label(' 互动',' interactions')
      : status === 'no-post' ? label('暂无 X 原帖','No cited X post') : label('数据不足','Unavailable');
    const cohort = batch?.cohortSize ?? 0;
    const reasons = {
      'missing-baseline': label('已记录当前读数，等待可对比的 24 小时样本。','The current count is recorded. A comparable 24-hour baseline is needed.'),
      'counter-decrease': label('原帖计数出现回落，等待可比读数。','The post count fell between samples. A comparable reading is needed.'),
      'invalid-time': label('原帖的采样时刻无法核对。','The observation time could not be verified.'),
      'incomplete-sample': label('部分引用原帖的读数尚不完整。','Some cited posts still lack comparable readings.')
    };
    let note;
    if (status === 'no-post') note = label('这个事件的现有来源未引用 X 原帖。','This event has no cited X post.');
    else if (status === 'sampling') note = reasons[reading?.reason] || label('等待可核验的原帖互动读数。','Waiting for verifiable interaction counts on the cited posts.');
    else if (status === 'measured') note = label('本批可比事件不足 5 个，仅显示新增互动。','Fewer than five events qualify in this batch. The figure is the interaction gain.');
    else note = label('分数是新增互动在本批事件中的百分位，同增量同分。','The score is the percentile of the gain in this batch. Equal gains receive equal scores.');
    const numbers = [];
    if (Number.isFinite(reading?.delta)) numbers.push([label('新增互动','Interactions gained'), '+' + reading.delta.toLocaleString(state.lang)]);
    if (post?.baselineAt && post?.sampledAt)
      numbers.push([post.windowKind === 'since-publication' ? label('发布至采样','Published to sample') : label('实测窗口','Observed window'), heatStamp(post.baselineAt) + ' → ' + heatStamp(post.sampledAt)]);
    else if (post?.sampledAt) numbers.push([label('原帖采样','Post sampled'),heatStamp(post.sampledAt)]);
    else if (batch?.asOf && status !== 'no-post') numbers.push([label('本批更新','Batch updated'),heatStamp(batch.asOf)]);
    if (status !== 'no-post' && batch) numbers.push([label('同批可比事件','Comparable events'),String(cohort)]);
    const method = status === 'ranked' || status === 'measured'
      ? `<p>${label('按点赞、回复和转发的合计净增量，取本事件引用原帖中的最高值。','Uses the largest gain in likes, replies and reposts among this event’s cited posts.')}</p>` : '';
    const title = status === 'measured' ? label('X 互动','X interactions') : label('X 关注指数','X attention');
    return `<details class="event-heat" data-event-id="${esc(event.id)}" data-status="${esc(status)}">
      <summary><span>${title} · ${label('采样窗口','Sample window')}</span><strong class="heat-value">${value}</strong>${ico('down',12)}</summary>
      <div class="heat-panel"><p class="heat-event-title">${esc(t(event.title))}</p><p>${note}</p>${method}${numbers.length ? `<dl>${numbers.map(([name,amount])=>`<div><dt>${name}</dt><dd>${amount}</dd></div>`).join('')}</dl>` : ''}
      ${source ? `<a class="heat-source" href="${esc(source)}" target="_blank" rel="noopener noreferrer">${post && status !== 'sampling' ? label('查看计分原帖','View measured post') : label('查看引用原帖','View cited post')} ${ico('external',13)}</a>` : ''}</div></details>`;
  }

  window.AveUI = { t,label,esc,money,date,link,ico,brief,assetIcon,eventHeat,latestEvent,newestFirst };
  const tx = value => esc(t(value));
  const iconView = { plaza:'grid', headlines:'news', market:'table' };
  function brand() {
    return `<a class="brand" href="${link('home')}" aria-label="${label('Ave.ai 叙事站首页','Ave.ai Narratives home')}"><img alt="" src="assets/ave.png"><b>Ave.ai</b><span>${label('叙事站','Narratives')}</span></a>`;
  }
  function renderFrame() {
    const active = state.route === 'compare' ? 'compare' : 'home';
    const otherLang = state.lang === 'zh' ? 'en' : 'zh';
    top.innerHTML = `<div class="container top-inner">${brand()}
      <nav class="primary-nav" aria-label="${label('主导航','Main navigation')}">
        <a ${active==='home'?'aria-current="page"':''} href="${link('home')}">${label('当下主线','Narratives')}</a>
        <a ${active==='compare'?'aria-current="page"':''} href="${link('compare',getTopic(state.id)?.tokens.length > 1 ? state.id : coverStory.id)}">${label('同题币对比','Compare tokens')}</a>
        <a href="${brief()}">${label('最新简报','Latest brief')}</a>
      </nav>
      <div class="top-end"><a class="lang" href="${link(state.route,state.id,otherLang)}" lang="${otherLang}" aria-label="${label('Switch to English','切换到中文')}">${ico('globe',16)} ${label('EN','中文')}</a><a class="trade" href="https://ave.ai/" target="_blank" rel="noopener">${label('打开 Ave','Open Ave')} ${ico('external',15)}</a></div>
      </div>`;
    foot.innerHTML = `<div class="container footer-inner">${brand()}<span>${label('行情为采样时快照','Market data as of each snapshot')}</span><a href="${brief()}">${label('阅读最新简报','Read the latest brief')} ${ico('arrow',14)}</a></div>`;
    document.getElementById('skip').textContent=label('跳到正文','Skip to content');
    document.documentElement.lang = label('zh-CN','en');
  }
  function getTopic(id) {
    return catalog.topics.find(topic => topic.id === id);
  }
  function sortedTopics() {
    return [...catalog.topics].sort((a,b)=>newestFirst(a.updated,b.updated));
  }
  function avatar(topic, size='') {
    const token = topic.tokens[0];
    const src = assetIcon(token);
    return src ? `<img class="topic-avatar ${size}" src="${esc(src)}" alt="" loading="lazy">`
      : `<span class="topic-avatar initials ${size}" aria-hidden="true">${esc((token?.symbol || topic.id).slice(0,2))}</span>`;
  }
  function chainName(chain) {
    return `<span class="chain"><img alt="" src="assets/chain-${esc(chain.toLowerCase())}.png">${esc(chain)}</span>`;
  }
  function chains(topic) {
    return topic.chains.map(chainName).join('');
  }
  function tabs() {
    return `<nav class="view-tabs" aria-label="${label('首页视图','Homepage view')}">${Object.entries(paths).map(([key,path])=>{
      const name=label(...viewNames[key]);
      return `<a href="${path}${link('home')}" ${key===view?'aria-current="page"':''}>${ico(iconView[key],15)}<span>${name}</span></a>`;
    }).join('')}</nav>`;
  }
  function heading() {
    return `<div class="page-heading"><div><h1>${label('当下主线','Meme narratives')}</h1><p class="snapshot">${ico('clock',15)}<span>${label('主线更新','Updated')} <b>${esc(snapshotDay.replaceAll('-','.'))} ${esc(date(catalog.asOf).slice(-5))}</b> <span class="zone">UTC+8</span></span></p></div>${tabs()}</div>`;
  }
  function hero(topic) {
    return `<article class="cover" data-topic="${esc(topic.id)}"><img class="cover-art" src="${esc(coverStory.image)}" fetchpriority="high" alt="${tx(coverStory.alt)}"><div class="cover-shade"></div>
      <div class="cover-content"><div class="cover-meta"><span>${tx(topic.category)}</span>${chains(topic)}</div>
        <h2><a href="${link('topic',topic.id)}">${tx(topic.shortName || topic.title)}</a></h2>
        <p>${tx(topic.summary)}</p><div class="event-meta cover-event"><time datetime="${esc(topic.updated)}">${esc(date(topic.updated))}</time>${eventHeat(latestEvent(topic))}</div>
        <div class="cover-actions"><a class="cover-action" href="${link('topic',topic.id)}">${label('查看主线','Explore narrative')} ${ico('arrow',17)}</a><a class="cover-compare" href="${link('compare',topic.id)}">${label('对比相关资产','Compare assets')} ${ico('chevron',13)}</a></div>
      </div>${assetList(topic, true)}</article>`;
  }
  function latestUpdates() {
    const active = getTopic(coverStory.id);
    const feed = [...active.timeline].sort((a,b) => newestFirst(a.time,b.time)).slice(0,3)
      .map(event => ({topic: active, event}));
    return `<aside class="updates"><div class="updates-title"><span class="feed-icon">${ico('activity',20)}</span><h2>${label('主线进展','Story timeline')}</h2></div><ol>${feed.map(({topic,event})=>{
      const source=event.sources?.[0];
      const anchor=source ? `<a class="feed-source" href="${esc(source.url)}" target="_blank" rel="noopener noreferrer" aria-label="${tx(source.label)}" title="${tx(source.label)}">${label('查看来源','Source')} ${ico('external',11)}</a>` : '';
      return `<li><div class="feed-meta"><time datetime="${esc(event.time)}">${esc(date(event.time))}</time>${anchor}</div><a href="${link('topic',topic.id)}">${tx(event.title)}</a>${eventHeat(event)}</li>`;
    }).join('')}</ol></aside>`;
  }
  function recentReading() {
    const {daily, weekly} = publication?.reading || {};
    if (!daily && !weekly) return '';
    const open = item => esc(publication.editions[item.id][state.lang] || publication.editions[item.id].zh);
    const titles = daily?.stories?.map(story => story[state.lang]).filter(Boolean) || [];
    const issueDate = item => esc(item.id.slice(5,10).replace('-', '/'));
    const dailyName = daily?.id.endsWith('-am') ? label('早报','Morning') : label('晚报','Evening');
    return `<section class="edition-bar" aria-label="${label('最近出刊','Recent editions')}">
      ${daily ? `<a class="recent-brief" href="${open(daily)}"><b>${issueDate(daily)} ${dailyName}</b><span>${esc(titles.join(' · ') || label('阅读最新简报','Read the latest brief'))}</span>${ico('arrow',16)}</a>` : ''}
      ${weekly ? `<a class="recent-week" href="${open(weekly)}">${issueDate(weekly)} ${label('投研周报','Weekly review')} ${ico('arrow',16)}</a>` : ''}
      </section>`;
  }
  function filters() {
    const enabled=[...new Set(catalog.topics.flatMap(topic=>topic.chains))];
    return `<div class="filters" role="group" aria-label="${label('按链筛选','Filter by chain')}">${['all',...enabled].map(chain=>`<button type="button" data-chain="${esc(chain)}" aria-pressed="${state.chain===chain}">${chain==='all'?label('全部','All'):esc(chain)}</button>`).join('')}</div>`;
  }
  function matchesFilters(topic) {
    if (state.chain !== 'all' && !topic.chains.includes(state.chain)) return false;
    const query = state.search.trim();
    if (!query) return true;
    return [topic.id, ...Object.values(topic.title), ...Object.values(topic.shortName || {}), ...Object.values(topic.category), ...Object.values(topic.summary),
      ...topic.tokens.flatMap(token => [token.symbol,...Object.values(token.name)])]
      .some(value => String(value).toLowerCase().includes(query.toLowerCase())) ||
      topic.tokens.some(token => token.address.startsWith('0x') ? token.address.toLowerCase().includes(query.toLowerCase()) : token.address.includes(query));
  }
  function libraryControls() {
    return `<div class="library-controls">${filters()}<label class="library-search"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input type="search" id="topic-search" autocomplete="off" aria-label="${label('搜索主线、币名或合约','Search narratives, tokens or contracts')}" placeholder="${label('搜索主线、币名或合约','Search topic, token or address')}" value="${esc(state.search)}"></label></div>`;
  }
  function assetList(topic, rail = false) {
    if (!topic.tokens.length) return '';
    const scrollable = topic.tokens.length > 1;
    const title = label('相关资产','Related assets');
    const controls = scrollable ? `<div class="rail-tools"><span>${title} · ${topic.tokens.length}</span>
      <button type="button" data-asset-step="-1" aria-label="${label('上一个资产','Previous asset')}">${ico('chevron',14)}</button>
      <button type="button" data-asset-step="1" aria-label="${label('下一个资产','Next asset')}">${ico('chevron',14)}</button></div>` : '';
    const layout = !scrollable ? '' : rail ? ' asset-rail' : ' asset-mobile-rail';
    return `<div class="asset-shelf${layout}" role="group" aria-label="${title} · ${tx(topic.shortName || topic.title)}">${controls}<div class="asset-list">${topic.tokens.map(window.AveDetail.compactCard).join('')}</div></div>`;
  }
  function tile(topic) {
    const size = topic.tokens.length >= 3 ? 'all' : topic.tokens.length === 2 ? 'wide' : 'single';
    return `<article class="topic-card" data-size="${size}"><div class="tile-body"><div class="tile-story"><div class="card-top">${avatar(topic)}<div class="card-labels">${chains(topic)}</div><a class="read-story" href="${link('topic',topic.id)}">${label('查看主线','Read story')} ${ico('arrow',14)}</a></div>
      <h4 class="tile-title"><a href="${link('topic',topic.id)}">${tx(topic.title)}</a></h4><p>${tx(topic.summary)}</p>
      <div class="event-meta"><time datetime="${esc(topic.updated)}">${esc(date(topic.updated))}</time>${eventHeat(latestEvent(topic))}</div></div>${assetList(topic)}</div></article>`;
  }
  function noMatches() {
    return `<p class="library-empty">${label('没有匹配的主线。','No matching narratives.')} <button type="button" data-reset-filters>${label('清除筛选','Clear filters')}</button></p>`;
  }
  function plazaResults() {
    const items = sortedTopics().filter(matchesFilters);
    const group = (title, members) => members.length ? `<section class="story-group"><div class="group-heading"><h3>${title}</h3><span>${members.length}</span></div><div class="topic-grid">${members.map(tile).join('')}</div></section>` : '';
    return group(label('本期主线','In focus'),items.filter(topic=>topic.id===coverStory.id)) +
      group(label('历史专题','Past narratives'),items.filter(topic=>topic.id!==coverStory.id)) || noMatches();
  }
  function plaza() {
    const featured=getTopic(coverStory.id);
    return heading()+`<div class="lead-grid">${hero(featured)}${latestUpdates()}</div>${recentReading()}<section class="library"><div class="section-head library-head"><h2>${label('主线广场','Narrative plaza')}</h2>${libraryControls()}</div><div id="story-results">${plazaResults()}</div></section>`;
  }
  function headlines() {
    const lead=getTopic(coverStory.id);
    const bullets=[...lead.timeline].sort((a,b)=>newestFirst(a.time,b.time)).slice(0,2);
    return heading()+`<article class="headline"><div class="headline-text"><div class="metadata">${tx(lead.category)} <span>·</span> ${chains(lead)}</div>
      <h2><a href="${link('topic',lead.id)}">${tx(lead.title)}</a></h2>
      <p>${tx(lead.summary)}</p><div class="event-meta"><time datetime="${esc(lead.updated)}">${esc(date(lead.updated))}</time>${eventHeat(latestEvent(lead))}</div>
      <div class="headline-actions"><a class="solid-link" href="${link('topic',lead.id)}">${label('读懂主线','Read the story')} ${ico('arrow',16)}</a><a class="plain-link" href="${link('compare',lead.id)}">${label('对比同题币','Compare tokens')}</a></div></div><img class="headline-art" src="${esc(coverStory.image)}" alt="${tx(coverStory.alt)}">${assetList(lead, true)}</article>
      ${recentReading()}<div class="lead-facts">${bullets.map(e=>`<article><div class="event-meta"><time datetime="${esc(e.time)}">${esc(date(e.time))}</time>${eventHeat(e)}</div><a href="${link('topic',lead.id)}">${tx(e.title)} ${ico('chevron',15)}</a></article>`).join('')}</div>
      <section class="library"><div class="section-head"><h2>${label('历史专题','Past narratives')}</h2></div><div class="digest">${sortedTopics().filter(topic=>topic.id!==lead.id).map(topic=>`<article>${avatar(topic)}<div><div class="metadata">${tx(topic.category)}</div><h3><a href="${link('topic',topic.id)}">${tx(topic.title)}</a></h3><p>${tx(topic.summary)}</p><div class="event-meta"><time datetime="${esc(topic.updated)}">${esc(date(topic.updated))}</time>${eventHeat(latestEvent(topic))}</div></div><a class="round-link" aria-label="${tx(topic.title)}" href="${link('topic',topic.id)}">${ico('arrow',17)}</a>${assetList(topic)}</article>`).join('')}</div></section>`;
  }
  function marketRow(topic) {
    return `<article class="market-entry"><div class="market-intro"><div class="market-topic">${avatar(topic)}<div><small>${tx(topic.category)}</small><h3><a href="${link('topic',topic.id)}">${tx(topic.title)}</a></h3></div></div>
      <p class="market-summary">${tx(topic.summary)}</p><div class="event-meta"><time datetime="${esc(topic.updated)}">${esc(date(topic.updated))}</time>${eventHeat(latestEvent(topic))}</div></div>${assetList(topic)}
      <details class="market-row"><summary>${label('查看行情快照','Market snapshot')} ${ico('down',16)}</summary>
      <div class="market-expanded"><div class="market-cards">${topic.tokens.map(marketCard).join('')}</div><div class="market-links"><a href="${link('topic',topic.id)}">${label('查看主线','Read narrative')} ${ico('arrow',15)}</a><a href="${link('compare',topic.id)}">${label('查看币种和合约','Tokens and contracts')} ${ico('arrow',15)}</a></div></div></details></article>`;
  }
  function marketCard(token) {
    const disputed = label('来源有分歧','Sources differ');
    const cap = token.conflicts?.marketCap ? disputed : money(token.marketCap);
    const change = token.conflicts?.change24h ? disputed : Number.isFinite(token.change24h) ? token.change24h.toLocaleString(state.lang, {signDisplay:'exceptZero',maximumFractionDigits:2})+'%' : '';
    return `<div class="trade-card"><b>${tx(token.name)}</b><span>${esc(token.symbol)} · ${esc(token.chain)} · ${tx(token.role)}</span>
        <small>${label('市值','Market cap')} <strong>${esc(cap)}</strong></small>
        <small>${tx(token.volumePeriod)} <strong>${esc(money(token.volume))}</strong></small>
        ${change ? `<small>${label('24h 涨跌','24h change')} <strong>${esc(change)}</strong></small>` : ''}
        <time>${label('行情快照','Snapshot')} ${esc(date(token.asOf))}</time>${window.AveDetail.tradeActions(token)}</div>`;
  }
  function market() {
    return heading()+recentReading()+`<section class="market-board"><div class="section-head"><h2>${label('叙事行情表','Narrative market table')}</h2>${filters()}</div>
      ${sortedTopics().filter(matchesFilters).map(marketRow).join('')}</section>`;
  }

  function render() {
    const [path,query=''] = location.hash.slice(1).split('?');
    const [route='home',id=''] = path.split('/');
    state.lang = new URLSearchParams(query).get('lang') === 'en' ? 'en' : 'zh';
    state.route = ['topic','compare'].includes(route) && getTopic(id) ? route : 'home';
    state.id = state.route==='home' ? '' : id;
    renderFrame();
    const topic = getTopic(state.id);
    document.title = (topic ? (state.route==='compare'?(topic.tokens.length>1 ? label('同题币对比','Token comparison') : label('资产快照','Asset snapshot'))+' · ':'')+t(topic.title) : label('当下主线','Meme narratives')+' · '+label(...viewNames[view]))+' | Ave.ai';
    main.innerHTML = state.route==='topic' ? window.AveDetail.topic(topic)
      : state.route==='compare' ? window.AveDetail.compare(topic)
      : view==='headlines' ? headlines() : view==='market' ? market() : plaza();
  }
  let timer;
  async function copyCA(value) {
    try {
      if (navigator.clipboard?.writeText) {
        try { await navigator.clipboard.writeText(value); }
        catch { copyPlain(value); }
      } else copyPlain(value);
      notice.textContent = label('合约地址已复制','Contract address copied');
    } catch {
      notice.textContent = label('请选中完整合约地址复制','Select the full contract address to copy it');
    }
    notice.classList.add('visible');
    clearTimeout(timer); timer=setTimeout(()=>notice.classList.remove('visible'),2200);
  }
  function copyPlain(value) {
    const selection=document.activeElement;
    const box=document.createElement('textarea');
    box.value=value; box.className='copy-buffer';document.body.append(box);box.select();
    const success=document.execCommand('copy');
    box.remove();selection?.focus({preventScroll:true});
    if(!success) throw new Error('Clipboard unavailable');
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-chain],[data-copy],[data-asset-step],[data-reset-filters],#skip');
    if(!button)return;
    if(button.id==='skip'){event.preventDefault();main.focus();main.scrollIntoView();return;}
    if(button.hasAttribute('data-copy')){copyCA(button.dataset.copy);return;}
    if(button.hasAttribute('data-asset-step')){
      const rail = button.closest('.asset-shelf').querySelector('.asset-list');
      const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
      rail.scrollBy({left: Number(button.dataset.assetStep) * step});
      return;
    }
    if(button.hasAttribute('data-reset-filters')){state.chain='all';state.search='';render();document.getElementById('topic-search')?.focus();return;}
    state.chain=button.dataset.chain;render();
    [...document.querySelectorAll('[data-chain]')].find(el=>el.dataset.chain===state.chain)?.focus({preventScroll:true});
  });
  document.addEventListener('input',event=>{
    if(event.target.id!=='topic-search') return;
    state.search=event.target.value;
    document.getElementById('story-results').innerHTML=plazaResults();
  });
  window.addEventListener('hashchange',()=>{
    state.chain='all';state.search='';render();window.scrollTo(0,0);main.focus({preventScroll:true});
  });
  render();
})();
