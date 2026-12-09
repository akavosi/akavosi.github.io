/* Scoped, keyboard-accessible research bridge. Does not listen to theme keys. */
(() => {
  'use strict';
  const bridge = document.querySelector('.ak-research-bridge');
  if (!bridge || bridge.dataset.enhanced === 'true') return;
  const nodes = [...bridge.querySelectorAll('button[data-topic]')];
  const paths = [...bridge.querySelectorAll('path[data-topic]')];
  const title = bridge.querySelector('.ak-bridge-detail-title');
  const description = bridge.querySelector('.ak-bridge-description');
  const links = bridge.querySelector('.ak-bridge-links');
  const reset = bridge.querySelector('.ak-bridge-reset');
  if (!nodes.length || !title || !description || !links || !reset) return;

  const relations = {
    stochastic: ['supply', 'revenue', 'allocation', 'human'],
    combinatorial: ['supply', 'allocation'],
    sequential: ['supply', 'revenue', 'human', 'allocation'],
    programming: ['supply', 'revenue', 'allocation']
  };
  const initial = {title: title.textContent, description: description.textContent};
  const getRelated = topic => {
    const node = nodes.find(n => n.dataset.topic === topic);
    if (!node) return new Set();
    return new Set([topic, ...(node.dataset.side === 'method' ? (relations[topic] || []) : Object.keys(relations).filter(key => relations[key].includes(topic)))]);
  };
  function highlight(topic) {
    const related = getRelated(topic);
    bridge.classList.toggle('has-selection', related.size > 0);
    nodes.forEach(n => n.classList.toggle('is-related', related.has(n.dataset.topic) && n.dataset.topic !== selected));
    paths.forEach(p => p.classList.toggle('is-related', related.has(p.dataset.topic)));
  }
  let selected = null;

  function select(topic, moveFocus = false) {
    const node = nodes.find(n => n.dataset.topic === topic);
    selected = node ? topic : null;
    nodes.forEach(n => n.setAttribute('aria-pressed', String(n === node)));
    highlight(selected);
    title.textContent = node ? node.textContent.trim() : initial.title;
    description.textContent = node ? node.dataset.description : initial.description;
    links.replaceChildren();
    const ids = node ? (node.dataset.links || '').split(' ').filter(Boolean) : [];
    for (const id of new Set(ids)) {
      const target = document.getElementById(id);
      if (!target) continue;
      const label = target.dataset.akLinkLabel || target.querySelector('h2, h3, h4')?.textContent?.trim();
      if (!label) continue;
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '#' + encodeURIComponent(id);
      a.textContent = label + ' ↗';
      li.append(a);
      links.append(li);
    }
    links.hidden = links.childElementCount === 0;
    reset.hidden = !node;
    if (moveFocus) nodes[0].focus();
  }
  for (const node of nodes) {
    node.addEventListener('click', () => select(selected === node.dataset.topic ? null : node.dataset.topic));
    node.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') highlight(node.dataset.topic); });
    node.addEventListener('pointerleave', () => highlight(selected));
  }
  reset.addEventListener('click', () => select(null, true));
  bridge.addEventListener('keydown', e => { if (e.key === 'Escape' && selected) { select(null, true); } });
  bridge.dataset.enhanced = 'true';
})();
