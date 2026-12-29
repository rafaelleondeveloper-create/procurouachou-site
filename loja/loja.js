(() => {
  'use strict';
  const API = 'https://us-central1-procurou-achou-f5536.cloudfunctions.net/cityStorefront';
  const query = new URLSearchParams(location.search);
  const shopId = query.get('loja') || '';
  const productId = query.get('produto') || '';
  const main = document.getElementById('main');

  const el = (tag, props = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key.startsWith('aria-') || key === 'role') node.setAttribute(key, value);
      else node[key] = value;
    }
    node.append(...children.filter((child) => child !== null && child !== ''));
    return node;
  };
  const money = (value) => value.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
  const page = (product) => `?${new URLSearchParams({loja: shopId, ...(product ? {produto: product} : {})})}`;
  const app = (product) => `../app/${page(product)}`;
  const message = (title, text, action) =>
    main.replaceChildren(el('div', {className: 'wait'}, el('h1', {textContent: title}), text, action || ''));

  async function load(params) {
    const response = await fetch(`${API}?${new URLSearchParams({loja: shopId, ...params})}`);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw Object.assign(new Error(data.error || ''), {known: Boolean(data.error)});
    return data;
  }

  const clock = (minutes) => `${Math.floor(minutes / 60) % 24}h${minutes % 60 ? String(minutes % 60).padStart(2, '0') : ''}`;
  function status(hours) {
    if (!hours) return null;
    const now = new Date();
    const minute = now.getHours() * 60 + now.getMinutes();
    const day = now.getDay() || 7;
    const today = hours[day];
    const before = hours[day === 1 ? 7 : day - 1];
    if (before && before.end < before.start && minute < before.end) return ['open', `Aberto até ${clock(before.end)}`];
    if (today && minute >= today.breakStart && minute < today.breakEnd) {
      const lunch = today.breakStart >= 660 && today.breakStart <= 840;
      return ['', `${lunch ? 'Fechado para almoço' : 'Em intervalo'}, volta às ${clock(today.breakEnd)}`];
    }
    if (today && minute >= today.start && (today.end < today.start || minute < today.end)) {
      return ['open', today.start === 0 && today.end === 1440 ? 'Aberto o dia todo' : `Aberto até ${clock(minute < today.breakStart ? today.breakStart : today.end)}`];
    }
    return ['', today && minute < today.start ? `Abre às ${clock(today.start)}` : 'Fechado agora'];
  }

  function prices(item) {
    const box = el('div');
    if (item.price === null) box.append(el('div', {className: 'price ask', textContent: 'Consulte a loja'}));
    else {
      if (item.oldPrice) box.append(el('div', {className: 'old', textContent: money(item.oldPrice)}));
      box.append(el('div', {className: 'price', textContent: money(item.price)}));
    }
    return box;
  }

  function card(item, index = 99) {
    const pic = el('div', {className: 'pic'});
    if (item.thumb) pic.append(el('img', {src: item.thumb, alt: '', loading: index < 10 ? 'eager' : 'lazy', decoding: 'async'}));
    if (item.soldOut) pic.append(el('span', {className: 'tag out', textContent: 'Esgotado'}));
    else if (item.oldPrice) pic.append(el('span', {className: 'tag', textContent: `${Math.round((1 - item.price / item.oldPrice) * 100)}% OFF`}));
    return el('a', {className: `card${item.soldOut ? ' sold' : ''}`, href: page(item.id)}, pic,
      el('div', {className: 'txt'}, el('h2', {textContent: item.title}),
        el('div', {className: 'bottom'}, prices(item), el('span', {className: 'btn', textContent: 'Ver produto'}))));
  }

  function shopHeader(shop, small) {
    const logo = shop.logo ? el('img', {src: shop.logo, alt: '', width: 76, height: 76}) : el('div', {className: 'noimg'});
    const facts = el('div', {className: 'facts'});
    const now = status(shop.hours);
    if (now) facts.append(el('span', {className: now[0], textContent: now[1]}));
    facts.append(el('span', {textContent: shop.delivers ? 'Entrega e retirada' : 'Retirada na loja'}));
    if (shop.reviews) facts.append(el('span', {textContent: `★ ${shop.rating.toLocaleString('pt-BR')} (${shop.reviews})`}));
    return el('section', {className: 'shop'}, logo, el('div', {}, el(small ? 'h2' : 'h1', {textContent: shop.name}),
      el('p', {textContent: [shop.category, shop.neighborhood, shop.city].filter(Boolean).join(' · ')}), facts));
  }

  function showStore(first) {
    const shop = first.shop;
    document.title = `${shop.name} | ProcurouAchou`;
    const grid = el('div', {className: 'grid'});
    const more = el('button', {className: 'btn line more', type: 'button', textContent: 'Ver mais produtos'});
    const empty = el('p', {className: 'wait', hidden: true, role: 'status'});
    const input = el('input', {type: 'search', placeholder: 'Buscar nesta loja', 'aria-label': 'Buscar nesta loja', maxLength: 40});
    const chips = el('div', {className: 'chips'});
    let section = '';
    let next = null;
    let turn = 0;

    const fill = (data, reset) => {
      if (reset) grid.replaceChildren();
      grid.append(...data.items.map((item, index) => card(item, reset ? index : 99)));
      next = data.next;
      more.hidden = !next;
      empty.hidden = grid.childElementCount > 0;
      empty.textContent = input.value.trim() ? 'Nenhum produto com esse nome.' : 'Esta loja ainda não tem produtos aqui.';
    };
    const update = async (reset) => {
      const mine = ++turn;
      grid.classList.toggle('busy', reset);
      more.disabled = true;
      try {
        const word = input.value.trim();
        const data = await load(word ? {busca: word} : {...(section ? {categoria: section} : {}), ...(reset || !next ? {} : {depois: next})});
        if (mine === turn) fill(data, reset);
      } catch {
        if (mine === turn) {
          empty.hidden = false;
          empty.textContent = 'Sem conexão. Tente de novo.';
        }
      }
      if (mine === turn) {
        grid.classList.remove('busy');
        more.disabled = false;
      }
    };
    const mark = () => [...chips.children].forEach((chip) => chip.setAttribute('aria-pressed', String(chip.value === section)));
    for (const [value, label] of [['', 'Todos'], ...[...shop.sections].sort((a, b) => a.localeCompare(b, 'pt-BR')).map((name) => [name, name])]) {
      chips.append(el('button', {type: 'button', value, textContent: label, onclick: () => {
        section = value;
        input.value = '';
        mark();
        update(true);
      }}));
    }
    mark();
    let timer;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      section = '';
      mark();
      timer = setTimeout(() => update(true), 350);
    });
    more.addEventListener('click', () => update(false));
    main.replaceChildren(shopHeader(shop), el('div', {className: 'tools'}, input, shop.sections.length ? chips : ''), grid, empty, more);
    fill(first, true);
  }

  function showProduct({shop, product}) {
    document.title = `${product.title} | ${shop.name}`;
    const photos = [product.photo, ...product.photos].filter(Boolean);
    const gallery = el('div');
    if (photos.length) {
      const big = el('img', {src: photos[0], alt: product.title});
      gallery.append(el('div', {className: 'photo'}, big));
      if (photos.length > 1) {
        const thumbs = el('div', {className: 'thumbs'});
        photos.forEach((url, index) => thumbs.append(el('button', {type: 'button', 'aria-label': `Foto ${index + 1}`, 'aria-pressed': String(!index), onclick: (event) => {
          big.src = url;
          [...thumbs.children].forEach((item) => item.setAttribute('aria-pressed', String(item === event.currentTarget)));
        }}, el('img', {src: index ? url : product.thumb, alt: ''}))));
        gallery.append(thumbs);
      }
    }
    const info = el('div', {className: 'info'}, el('h1', {textContent: product.title}), prices(product));
    if (product.unit) info.append(el('p', {textContent: `Preço por ${product.unit}`}));
    for (const option of product.options) {
      info.append(el('h2', {textContent: option.name}), el('p', {textContent: option.values.join(', ')}));
    }
    if (product.description) info.append(el('h2', {textContent: 'Descrição'}), el('p', {textContent: product.description}));
    if (shop.delivers && shop.zones.length) {
      const list = el('dl');
      for (const zone of shop.zones) {
        list.append(el('dt', {textContent: zone.name}), el('dd', {textContent: zone.fee ? money(zone.fee) : 'Grátis'}));
      }
      info.append(el('h2', {textContent: 'Entrega por bairro'}), list);
      if (shop.minimum) info.append(el('p', {textContent: `Pedido mínimo para entrega: ${money(shop.minimum)}`}));
    }
    const sells = !product.soldOut && product.price !== null && ['product', 'offer'].includes(product.type);
    info.append(el('div', {className: 'buy'}, el('a', {className: 'btn', href: app(product.id),
      textContent: product.soldOut ? 'Esgotado. Falar com a loja' : sells ? 'Comprar' : 'Falar com a loja'})));
    main.replaceChildren(el('a', {className: 'back', href: page(), textContent: '‹ Ver todos os produtos da loja'}),
      el('div', {className: 'product'}, gallery, info), el('div', {style: 'margin-top:16px'}, shopHeader(shop, true)));
  }

  if (!/^[\w-]{1,128}$/.test(shopId)) {
    message('Link incompleto', 'Peça o link de novo para a loja.');
    return;
  }
  document.getElementById('enter').href = app(productId);
  const start = async () => {
    try {
      const data = await load(productId ? {produto: productId} : {});
      if (data.product) showProduct(data);
      else showStore(data);
    } catch (error) {
      message(error.known ? error.message : 'Sem conexão', error.known ? '' : 'Confira a internet e tente de novo.',
        el('button', {className: 'btn more', type: 'button', textContent: 'Tentar de novo', onclick: start}));
    }
  };
  start();
})();
