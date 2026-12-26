(() => {
  'use strict';
  const API = 'https://us-central1-procurou-achou-f5536.cloudfunctions.net/professionalPage';
  const id = new URLSearchParams(location.search).get('id') || '';
  const main = document.getElementById('main');
  const app = `../app/?${new URLSearchParams({profissional: id})}`;

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children.filter(Boolean));
    return node;
  };
  const message = (title, text, action) =>
    main.replaceChildren(el('div', {className: 'wait'}, el('h1', {textContent: title}), text, action));

  function show(person) {
    document.title = `${person.name} | ProcurouAchou`;
    const letter = () => el('div', {className: 'avatar', textContent: ([...person.name.trim()][0] || '?').toUpperCase()});
    let photo = letter();
    if (person.photo) {
      photo = el('img', {className: 'avatar', src: person.photo, alt: ''});
      photo.addEventListener('error', () => photo.replaceWith(letter()), {once: true});
    }
    const facts = el('div', {className: 'facts'});
    if (person.reviews) {
      const count = person.reviews === 1 ? '1 avaliação' : `${person.reviews} avaliações`;
      facts.append(el('span', {textContent: `★ ${person.rating.toLocaleString('pt-BR', {maximumFractionDigits: 1})} (${count})`}));
    }
    if (person.verified) facts.append(el('span', {className: 'open', textContent: '✓ Identidade verificada'}));
    if (person.founder) facts.append(el('span', {textContent: 'Profissional fundador'}));
    const services = person.services.filter((name) => name !== person.profession);
    main.replaceChildren(
      el('section', {className: 'person'},
        el('header', {}, photo, el('h1', {textContent: person.name}),
          el('p', {textContent: [person.profession, person.city].filter(Boolean).join(' · ')})),
        facts.childElementCount ? facts : null),
      ...[
        services.length && el('section', {className: 'block'}, el('h2', {textContent: 'Serviços'}),
          el('ul', {className: 'services'}, ...services.map((textContent) => el('li', {textContent})))),
        person.about && el('section', {className: 'block'}, el('h2', {textContent: 'Sobre'}), el('p', {textContent: person.about})),
      ].filter(Boolean),
      el('section', {className: 'block'}, el('h2', {textContent: 'Peça pelo aplicativo'}),
        el('p', {textContent: 'Pedir orçamento é grátis. A conversa e a avaliação ficam registradas.'}),
        el('div', {className: 'apps'},
          el('a', {href: 'https://play.google.com/store/apps/details?id=br.com.procurouachou.app', textContent: 'Android'}),
          el('a', {href: 'https://apps.apple.com/br/app/procurouachou/id6824695427', textContent: 'iPhone'}))),
      el('div', {className: 'buy'}, el('a', {className: 'btn', href: app, textContent: 'Pedir orçamento'})));
  }

  if (!/^[\w-]{1,128}$/.test(id)) {
    message('Link incompleto', 'Peça o link de novo ao profissional.');
    return;
  }
  document.getElementById('enter').href = app;
  const start = async () => {
    try {
      const response = await fetch(`${API}?${new URLSearchParams({id})}`);
      const data = await response.json().catch(() => ({}));
      if (response.ok) show(data);
      else message(data.error || 'Não foi possível abrir', 'O profissional pode ter tirado a página do ar.');
    } catch {
      message('Sem conexão', 'Confira a internet e tente de novo.',
        el('button', {className: 'btn more', type: 'button', textContent: 'Tentar de novo', onclick: start}));
    }
  };
  start();
})();
