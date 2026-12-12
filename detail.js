(() => {
  'use strict';

  const ui = () => window.AveUI;
  const esc = value => ui().esc(String(value ?? ''));
  const lang = (zh, en) => ui().label(zh, en);
  const text = value => esc(ui().t(value));
  const route = (name, id) => esc(ui().link(name, id));
  const arrow = '<span aria-hidden="true">→</span>';
  const openIcon = '<span aria-hidden="true">↗</span>';
  const copyIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"></rect><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"></path></svg>';
  const clock = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="8.5"></circle><path d="M12 7v5l3 2"></path></svg>';

  const knownChains = new Set(['solana', 'bsc', 'ethereum', 'base']);

  function publicUrl(value) {
    try {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol) ? esc(url.href) : '';
    } catch { return ''; }
  }

  function external(url, label, className = 'nd-source') {
    const href = publicUrl(url);
    return href ? `<a class="${className}" href="${href}" target="_blank" rel="noopener noreferrer">${label} ${openIcon}</a>` : '';
  }

  function sourceList(sources) {
    const items = [...new Map((sources || []).filter(s => publicUrl(s?.url)).map(s => [s.url, s])).values()];
    if (!items.length) return '';
    return `<div class="nd-sources">${items.map(s => external(s.url, text(s.label || new URL(s.url).hostname))).join('')}</div>`;
  }

  function sourceDisclosure(sources) {
    const items = (sources || []).filter(source => publicUrl(source?.url));
    if (!items.length) return '';
    const remainder = items.length > 1
      ? `<details class="nd-evidence"><summary>${lang('更多依据', 'More evidence')} (${items.length - 1}) <span aria-hidden="true">⌄</span></summary>${sourceList(items.slice(1))}</details>`
      : '';
    return `<div class="nd-source-context"><span>${lang('关联依据', 'Evidence')}</span>${sourceList(items.slice(0, 1))}${remainder}</div>`;
  }

  function timestamp(value) {
    if (!value) return '';
    const formatted = ui().date(value);
    return `<time datetime="${esc(value)}">${esc(formatted)}${String(value).includes('T') ? ' UTC+8' : ''}</time>`;
  }

  function chain(value) {
    const slug = String(value || '').toLowerCase();
    const image = knownChains.has(slug) ? `<img alt="" src="assets/chain-${esc(slug)}.png" width="15" height="15">` : '';
    return `<span class="nd-chain">${image}${esc(value)}</span>`;
  }

  function avatar(token) {
    const path = ui().assetIcon?.(token);
    const letters = Array.from(token.symbol || '?').slice(0, 2).join('');
    return path
      ? `<span class="nd-avatar"><img alt="" src="${esc(path)}" width="48" height="48"></span>`
      : `<span class="nd-avatar nd-initials" aria-hidden="true">${esc(letters)}</span>`;
  }

  function identity(token) {
    const name = ui().t(token.name) || token.symbol;
    const ticker = name !== token.symbol ? `<span class="nd-symbol">${esc(token.symbol)}</span>` : '';
    return `<div class="nd-identity">${avatar(token)}<div><div class="nd-asset-name">${esc(name)}</div><div class="nd-asset-role">${ticker}<span>${text(token.role)}</span></div></div></div>`;
  }

  function tradeDestination(token) {
    const slug = String(token.chain || '').toLowerCase();
    const address = token.address;
    if (!knownChains.has(slug) || typeof address !== 'string') return '';
    const solana = slug === 'solana';
    if (!(solana ? /^[1-9A-HJ-NP-Za-km-z]{32,44}$/ : /^0x[0-9a-f]{40}$/i).test(address)) return '';
    const expected = 'https://ave.ai/token/' + address + '-' + slug;
    const matches = solana ? token.url === expected : String(token.url).toLowerCase() === expected.toLowerCase();
    return matches ? expected : '';
  }

  function cardLink(href, label) {
    return href ? `<a class="asset-hit" aria-label="${label}" href="${href}" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true"></a>` : '';
  }

  function compactCard(token) {
    const name = esc(ui().t(token.name) || token.symbol);
    const href = tradeDestination(token);
    const trade = lang('去交易', 'Trade');
    const owner = name + ' · ' + esc(token.chain);
    const tradeLabel = `${lang('去交易', 'Trade on Ave')} · ${owner}`;
    const symbol = ui().t(token.name) === token.symbol ? '' : esc(token.symbol) + ' · ';
    const address = token.address || '';
    const short = esc(address.length > 17 ? address.slice(0, 6) + '…' + address.slice(-5) : address);
    const addressLabel = 'CA ' + short + ' · ' + tradeLabel;
    const ca = href ? `<a class="mini-ca nd-ca-link" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${addressLabel}">CA <code dir="ltr">${short}</code></a>`
      : (short ? `<span class="mini-ca">CA <code dir="ltr">${short}</code></span>` : '');
    const cta = href ? `<a class="mini-trade nd-trade-link" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${tradeLabel}">${trade} ${ui().ico('external',14)}</a>` : '';
    const copyLabel = lang('复制完整合约', 'Copy full contract') + ' · ' + owner;
    return `<div class="asset-mini trade-card">${cardLink(href,tradeLabel)}
      <div class="mini-identity">${avatar(token)}<span><b>${name}</b><small>${symbol}${esc(token.chain)}</small></span></div>${cta}
      <div class="mini-contract">${ca}${address ? `<button type="button" data-copy="${esc(address)}" aria-label="${copyLabel}" title="${copyLabel}">${copyIcon}</button>` : ''}</div></div>`;
  }

  function contract(token, href, tradeLabel) {
    const address = token.address;
    if (!address) return `<small class="nd-missing">${lang('本期未收录合约', 'Contract unavailable')}</small>`;
    const short = address.length > 17 ? address.slice(0, 6) + '…' + address.slice(-5) : address;
    const owner = esc((ui().t(token.name) || token.symbol) + ' · ' + token.chain);
    const copy = lang('复制完整合约地址', 'Copy full contract address');
    const expand = lang('展开或收起完整合约地址', 'Show or hide full contract address');
    const caText = `<span>CA</span><code dir="ltr">${esc(short)}</code>`;
    const linkAttrs = `href="${href}" target="_blank" rel="noopener noreferrer"`;
    return `<div class="nd-contract"><div class="nd-ca-row">
      ${href ? `<a class="nd-ca-link" ${linkAttrs} aria-label="CA ${esc(short)} · ${tradeLabel}" title="${tradeLabel}">${caText}${openIcon}</a>` : `<span class="nd-ca-plain">${caText}</span>`}
      <button type="button" data-copy="${esc(address)}" aria-label="${copy} · ${owner}" title="${copy}">${copyIcon}</button></div>
      <details><summary aria-label="${expand} · ${owner}" title="${expand}">${ui().ico('down',16)}</summary>
      <code class="nd-full-ca" dir="ltr">${href ? `<a ${linkAttrs}>${esc(address)}</a>` : esc(address)}</code></details></div>`;
  }

  function change(token) {
    if (!Number.isFinite(token.change24h)) return missing();
    const value = token.change24h;
    const cls = value < 0 ? 'nd-down' : value > 0 ? 'nd-up' : '';
    return `<span class="${cls}">${value > 0 ? '+' : ''}${esc(new Intl.NumberFormat('en-US', {maximumFractionDigits: 2}).format(value))}%</span>`;
  }

  function metric(value) {
    return Number.isFinite(value) ? esc(ui().money(value)) : missing();
  }

  function missing() {
    const label = lang('本期未确认', 'Unconfirmed in this snapshot');
    return `<span class="nd-missing" title="${label}" aria-label="${label}">—</span>`;
  }

  function marketValue(token, field) {
    const dispute = ui().t(token.conflicts?.[field]);
    if (dispute) return `<span class="nd-dispute" title="${esc(dispute)}">${lang('来源有分歧', 'Sources differ')}</span>`;
    return field === 'change24h' ? change(token) : metric(token[field]);
  }

  function volumeName(token) { return text(token.volumePeriod) || lang('主池成交', 'Main pool volume'); }

  function conflicts(token) {
    const messages = Object.values(token.conflicts || {}).filter(v => ui().t(v));
    return messages.length ? `<div class="nd-conflicts">${messages.map(v => `<p>${text(v)}</p>`).join('')}</div>` : '';
  }

  function tradeActions(token, historical = false) {
    const href = tradeDestination(token);
    const name = esc(ui().t(token.name) || token.symbol);
    const tradeLabel = `${lang('去交易', 'Trade on Ave')} · ${name} · ${esc(token.chain)}`;
    const cta = href && !historical
      ? `<a class="nd-trade-link" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${tradeLabel}">${lang('去交易', 'Trade on Ave')} ${ui().ico('external',16)}</a>` : '';
    const pool = external(token.marketUrl, lang('查看主池', 'Main pool'), 'nd-pool-link');
    return `<div class="nd-trade-actions">${cardLink(href, tradeLabel)}${contract(token, href, tradeLabel)}<div class="nd-asset-links">${cta}${pool}</div></div>`;
  }

  function focusCard(token) {
    const values = [
      [lang('市值', 'Market cap'), marketValue(token, 'marketCap')],
      [lang('24h 涨跌', '24h change'), marketValue(token, 'change24h')],
      [volumeName(token), metric(token.volume)]
    ];
    return `<aside class="nd-focus trade-card" aria-label="${lang('资产交易卡', 'Asset trading card')}"><div class="nd-focus-top">${identity(token)}${chain(token.chain)}</div>
      <div class="nd-focus-relation"><p>${text(token.relation)}</p>${sourceList(token.sources?.slice(0,1))}</div>
      <dl class="nd-focus-metrics">${values.map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>
      ${token.asOf ? `<div class="nd-sample">${clock}${lang('行情采样', 'Sampled')} ${timestamp(token.asOf)}</div>` : ''}
      ${conflicts(token)}${tradeActions(token)}</aside>`;
  }

  function breadcrumb(topic, comparing) {
    const current = comparing ? (topic.tokens.length > 1 ? lang('资产对比', 'Asset comparison') : lang('资产快照', 'Asset snapshot')) : lang('主线详情', 'Narrative');
    return `<nav class="nd-crumb" aria-label="${lang('面包屑', 'Breadcrumb')}"><a href="index.html${route('home')}">${lang('主线广场', 'Narrative plaza')}</a><span aria-hidden="true">/</span><span aria-current="page">${current}</span></nav>`;
  }

  function headline(value) {
    const title = ui().t(value);
    if (lang('zh', 'en') !== 'zh' || typeof Intl.Segmenter !== 'function') return esc(title);
    const words = new Intl.Segmenter('zh-CN', {granularity:'word'}).segment(title);
    return Array.from(words, ({segment}) => /[\p{Script=Han}]{2,}/u.test(segment)
      ? `<span class="nd-word">${esc(segment)}</span>` : esc(segment)).join('');
  }

  function hero(topic, comparing) {
    const token = topic.tokens[0];
    const title = comparing ? (topic.shortName || topic.title) : topic.title;
    const compareLabel = topic.tokens.length > 1 ? lang('对比相关资产', 'Compare assets') : lang('查看资产档案', 'View asset profile');
    return `<header class="nd-lead${token ? '' : ' nd-no-asset'}"><div class="nd-lead-copy"><div class="nd-meta"><strong>${text(topic.category)}</strong>${topic.chains.map(chain).join('')}</div>
      <h1>${headline(title)}</h1><p class="nd-summary">${text(topic.summary)}</p>
      <div class="nd-lead-actions"><span class="nd-updated">${clock}${lang('最近进展', 'Last update')} ${timestamp(topic.updated)}</span>${ui().eventHeat(ui().latestEvent(topic))}
      ${token ? `<a class="nd-inline" href="${route(comparing ? 'topic' : 'compare', topic.id)}">${comparing ? lang('事件与原帖', 'Story and sources') : compareLabel} ${arrow}</a>` : ''}</div></div>
      ${token ? focusCard(token) : ''}</header>`;
  }

  function issues(topic) {
    if (!topic.issues?.length) return '';
    return `<section class="nd-issues"><h2>${lang('相关简报', 'Related briefs')}</h2><div class="nd-issue-list">${topic.issues.map(issue => {
      const edition = issue.slot === 'pm' ? lang('晚报', 'Evening') : issue.slot === 'weekly' ? lang('周报', 'Weekly') : lang('早报', 'Morning');
      return `<a href="${esc(ui().brief(issue.date, issue.slot))}"><span>${esc(ui().date(issue.date))}</span><b>${edition}</b>${arrow}</a>`;
    }).join('')}</div></section>`;
  }

  function related(topic, comparing) {
    const others = window.AVE_DEMO_DATA.topics.filter(t => t.id !== topic.id && (!comparing || t.tokens.length));
    const score = t => Number(topic.category?.en === t.category?.en) * 2 + Number(t.chains.some(c => topic.chains.includes(c)));
    others.sort((a,b) => score(b) - score(a) || b.updated.localeCompare(a.updated));
    return others.length ? `<section class="nd-related"><div class="nd-section-head"><h2>${lang('继续阅读', 'Keep reading')}</h2><a href="index.html${route('home')}">${lang('全部主线', 'All narratives')} ${arrow}</a></div>
      <div class="nd-related-grid">${others.slice(0,3).map(item => `<a href="${route(comparing ? 'compare' : 'topic',item.id)}"><small>${text(item.category)}</small><strong>${text(item.title)}</strong>${arrow}</a>`).join('')}</div></section>` : '';
  }

  function eventPanels(topic) {
    const panels = topic.panels || [];
    return `<section class="nd-background"><h2>${lang('事件背景', 'Background')}</h2><p>${text(topic.background)}</p></section>
      ${panels.length ? `<section class="nd-panels"><h2>${lang('关键事实', 'What matters')}</h2><div>${panels.map(panel =>
        `<article><h3>${text(panel.title)}</h3><p>${text(panel.body)}</p>${sourceList(panel.sources || (panel.source ? [panel.source] : []))}</article>`
      ).join('')}</div></section>` : ''}`;
  }

  function timeline(topic) {
    const sorted = [...topic.timeline].sort((a, b) => ui().newestFirst(a.time,b.time));
    if (!sorted.length) return '';
    return `<section class="nd-timeline"><h2>${lang('事件进展', 'Timeline')}</h2><ol>${sorted.map(event =>
      `<li><div class="nd-event-time">${timestamp(event.time)}</div><div class="nd-event-body"><div class="nd-event-heading"><h3>${text(event.title)}</h3>${ui().eventHeat(event)}</div><p>${text(event.body)}</p>${sourceList(event.sources)}</div></li>`
    ).join('')}</ol></section>`;
  }

  function relationship(token) {
    return `<li class="trade-card"><div class="nd-focus-top">${identity(token)}${chain(token.chain)}</div><p>${text(token.relation)}</p>${sourceList(token.sources)}${tradeActions(token)}</li>`;
  }

  function evidencePanel(topic) {
    const all = [
      ...topic.tokens.flatMap(token => token.sources || []),
      ...(topic.panels || []).flatMap(panel => panel.sources || (panel.source ? [panel.source] : [])),
      ...topic.timeline.flatMap(event => event.sources || [])
    ];
    const items = [...new Map(all.filter(source => publicUrl(source?.url)).map(source => [source.url, source])).values()];
    if (!items.length) return '';
    const render = list => list.map(s => `<li><small>${esc(new URL(s.url).hostname.replace(/^www\./,''))}</small>${external(s.url,text(s.label))}</li>`).join('');
    const more = items.length > 4 ? `<details class="nd-evidence"><summary>${lang('其余来源', 'More sources')} (${items.length - 4}) <span aria-hidden="true">⌄</span></summary><ul>${render(items.slice(4))}</ul></details>` : '';
    return `<aside class="nd-side nd-primary-sources"><h2>${lang('原始来源', 'Original sources')}</h2><ul>${render(items.slice(0,4))}</ul>${more}</aside>`;
  }

  function topicView(topic) {
    const assets = topic.tokens.length > 1
      ? `<aside class="nd-side nd-relations"><h2>${lang('资产和事件的关系', 'Assets behind the story')}</h2><ul>${topic.tokens.map(relationship).join('')}</ul></aside>`
      : evidencePanel(topic);
    return `<div class="nd-view nd-topic">${breadcrumb(topic,false)}${hero(topic,false)}
      <div class="nd-reading">${eventPanels(topic)}${assets}${timeline(topic)}${issues(topic)}</div>${related(topic,false)}</div>`;
  }

  function snapshotTable(tokens, heading, historical) {
    if (!tokens.length) return '';
    const cap = lang('市值','Market cap'), vol = lang('主池成交','Main pool volume'), delta = lang('24h 涨跌','24h change');
    return `<section class="nd-table-section"><h2>${heading}</h2>
      ${historical ? `<p class="nd-table-note">${lang('同一时间采样', 'Sampled at the same time')} · ${timestamp(historical)}</p>` : ''}
      <table class="nd-table"><caption class="nd-sr">${heading}</caption><thead><tr><th scope="col">${lang('资产与身份','Asset and role')}</th><th scope="col">${cap}</th><th scope="col">${delta}</th><th scope="col">${vol}</th></tr></thead>
      ${tokens.map(token => `<tbody class="trade-card"><tr class="nd-financial"><th scope="row">${identity(token)}${chain(token.chain)}</th><td data-label="${cap}">${marketValue(token, 'marketCap')}</td><td data-label="${delta}">${marketValue(token, 'change24h')}</td><td data-label="${vol}">${metric(token.volume)}<small>${volumeName(token)}</small></td></tr>
        <tr><td colspan="4" class="nd-table-more">${token.asOf && !historical ? `<small class="nd-sample">${clock}${lang('行情采样', 'Sampled')} ${timestamp(token.asOf)}</small>` : ''}
        ${conflicts(token)}${!historical ? `<p>${text(token.relation)}</p>` : ''}
        ${tradeActions(token, Boolean(historical))}${!historical ? sourceDisclosure(token.sources) : ''}</td></tr></tbody>`).join('')}</table></section>`;
  }

  function compareView(topic) {
    const reward = t => t.type === 'reward' || t.role?.en === 'Reward asset';
    const subjects = topic.tokens.filter(t => !reward(t));
    const rewards = topic.tokens.filter(reward);
    const history = topic.comparisonSnapshot;
    const solo = subjects.length === 1 && !rewards.length;
    const main = solo
      ? `<section class="nd-single"><h2>${lang('这枚资产与事件的关系', 'How this asset fits the story')}</h2><p>${text(subjects[0].relation)}</p>${sourceDisclosure(subjects[0].sources)}</section>`
      : snapshotTable(subjects,subjects.length > 1 ? lang('同题资产对照','Related assets') : lang('关联资产','Related asset'));
    return `<div class="nd-view nd-compare">${breadcrumb(topic,true)}${hero(topic,true)}<div class="nd-compare-content">
      ${main}
      ${snapshotTable(rewards,lang('发放的奖励资产','Reward assets'))}
      ${history?.tokens?.length ? snapshotTable(history.tokens,lang('同一时点的历史对照','Like-for-like historical comparison'),history.asOf) : ''}
      ${issues(topic)}</div>${related(topic,true)}</div>`;
  }

  window.AveDetail = { topic: topicView, compare: compareView, tradeActions, compactCard };
})();
