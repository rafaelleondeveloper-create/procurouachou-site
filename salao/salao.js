(() => {
  'use strict';
  const API = 'https://us-central1-procurou-achou-f5536.cloudfunctions.net/salonPage';
  const id = new URLSearchParams(location.search).get('id') || '';
  const main = document.getElementById('main');
  const app = (service) => `../app/?${new URLSearchParams({salao: id, ...(service ? {servico: service} : {})})}`;
  const DAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

  const el = (tag, props = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key.startsWith('aria-')) node.setAttribute(key, value);
      else node[key] = value;
    }
    node.append(...children.filter(Boolean));
    return node;
  };
  const message = (title, text, action) =>
    main.replaceChildren(el('div', {className: 'wait'}, el('h1', {textContent: title}), text, action));
  const money = (value) => value.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
  const clock = (minutes) => `${Math.floor(minutes / 60)}h${minutes % 60 ? String(minutes % 60).padStart(2, '0') : ''}`;
  const length = (minutes) => minutes < 60 ? `${minutes} min` : clock(minutes);
  const price = ({mode, price: value}) => mode === 'quote' ? 'Sob avaliação' :
    value === null ? '' : `${mode === 'from' ? 'A partir de ' : ''}${money(value)}`;

  function hours(day) {
    if (day.mode === 'closed' || day.startMinutes === undefined) return 'Fechado';
    const periods = day.breakStartMinutes === undefined ? [[day.startMinutes, day.endMinutes]] :
      [[day.startMinutes, day.breakStartMinutes], [day.breakEndMinutes, day.endMinutes]];
    return `${periods.map(([from, to]) => `${clock(from)} às ${clock(to)}`).join(' e ')}${
      day.mode === 'walkIn' ? ' (ordem de chegada)' : ''}`;
  }

  function show(salon) {
    document.title = `${salon.name} | Agende seu horário`;
    const letter = () => el('div', {className: 'avatar', textContent: ([...salon.name.trim()][0] || '?').toUpperCase()});
    let photo = letter();
    if (salon.photo) {
      photo = el('img', {className: 'avatar', src: salon.photo, alt: ''});
      photo.addEventListener('error', () => photo.replaceWith(letter()), {once: true});
    }
    const person = el('section', {className: `person${salon.cover ? ' with-cover' : ''}`});
    if (salon.cover) {
      const cover = el('img', {className: 'cover', src: salon.cover, alt: ''});
      cover.addEventListener('error', () => {
        cover.remove();
        person.classList.remove('with-cover');
      }, {once: true});
      person.append(cover);
    }
    person.append(el('header', {}, photo, el('h1', {textContent: salon.name}),
      el('p', {textContent: [salon.type, salon.city].filter(Boolean).join(' · ')})));
    const facts = el('div', {className: 'facts'});
    if (salon.reviews) {
      const count = salon.reviews === 1 ? '1 avaliação' : `${salon.reviews} avaliações`;
      facts.append(el('span', {textContent: `★ ${salon.rating.toLocaleString('pt-BR', {maximumFractionDigits: 1})} (${count})`}));
    }
    if (salon.autoConfirm) facts.append(el('span', {className: 'open', textContent: '✓ Confirmação na hora'}));
    if (facts.childElementCount) person.append(facts);

    const block = (title, ...content) => el('section', {className: 'block'}, el('h2', {textContent: title}), ...content);
    main.replaceChildren(...[
      person,
      salon.services.length && block('Serviços', el('ul', {className: 'menu'}, ...salon.services.map((service) =>
        el('li', {}, el('div', {}, el('strong', {textContent: service.name}),
          el('small', {textContent: [price(service), service.minutes && length(service.minutes)].filter(Boolean).join(' · ')})),
        el('a', {href: app(service.id), textContent: 'Agendar', 'aria-label': `Agendar ${service.name}`}))))),
      salon.gallery.length && block('Fotos', el('div', {className: 'photos'}, ...salon.gallery.map((src, index) =>
        el('a', {href: src, target: '_blank', rel: 'noopener', 'aria-label': `Ampliar foto ${index + 1}`},
          el('img', {src, alt: '', loading: 'lazy'}))))),
      salon.hours.some((day) => day.mode !== 'closed') && block('Dias de atendimento', el('dl', {className: 'week'},
        ...salon.hours.flatMap((day, index) => [el('dt', {textContent: DAYS[index]}), el('dd', {textContent: hours(day)})]))),
      salon.about && block('Sobre', el('p', {textContent: salon.about})),
      block('Como funciona', el('p', {textContent: 'Escolha o serviço, o dia e a hora. É grátis e funciona aqui mesmo, no navegador: basta entrar ou criar sua conta. ' +
        'O endereço aparece na hora de agendar.'}),
      el('div', {className: 'apps'},
        el('a', {href: 'https://play.google.com/store/apps/details?id=br.com.procurouachou.app', textContent: 'Baixar no Android'}),
        el('a', {href: 'https://apps.apple.com/br/app/procurouachou/id6824695427', textContent: 'Baixar no iPhone'}))),
      el('div', {className: 'buy'}, el('a', {className: 'btn', href: app(), textContent: 'Agendar horário'})),
    ].filter(Boolean));
  }

  if (!/^[\w-]{1,128}$/.test(id)) {
    message('Link incompleto', 'Peça o link de novo ao salão.');
    return;
  }
  document.getElementById('enter').href = app();
  const start = async () => {
    try {
      const response = await fetch(`${API}?${new URLSearchParams({id})}`);
      const data = await response.json().catch(() => ({}));
      if (response.ok) show(data);
      else message(data.error || 'Não foi possível abrir', 'O salão pode ter tirado a página do ar.');
    } catch {
      message('Sem conexão', 'Confira a internet e tente de novo.',
        el('button', {className: 'btn more', type: 'button', textContent: 'Tentar de novo', onclick: start}));
    }
  };
  start();
})();
