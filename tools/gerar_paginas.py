#!/usr/bin/env python3
"""Gera servicos/, sitemap.xml e robots.txt. Uso: python3 tools/gerar_paginas.py"""
import datetime, html, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://procurouachouapp.com.br'
PLAY = 'https://play.google.com/store/apps/details?id=br.com.procurouachou.app'
APPLE = 'https://apps.apple.com/br/app/procurouachou/id6824695427'

# slug: (nome, ícone, resumo, serviços comuns, o que contar no pedido, dica, relacionados)
S = {
 'eletricista': ('Eletricista', '⚡', 'Tomada sem energia, disjuntor caindo, chuveiro que não esquenta ou instalação nova.',
  ['Troca de tomadas, interruptores e disjuntores', 'Instalação de chuveiro, luminárias e ventiladores', 'Revisão de quadro de energia', 'Fiação nova em reforma ou ampliação'],
  ['O que parou e em quais cômodos', 'Se o disjuntor desarma e quando', 'Se é casa, apartamento ou comércio'],
  'Se houver cheiro de queimado, faísca ou choque, desligue o disjuntor geral e não mexa na instalação.', ['ar-condicionado', 'marido-de-aluguel', 'encanador']),
 'encanador': ('Encanador', '💧', 'Vazamento, torneira pingando, pia entupida ou falta de água em um ponto da casa.',
  ['Conserto de vazamentos', 'Desentupimento de pia, ralo e vaso', 'Troca de torneiras, registros e sifões', 'Instalação de caixa d’água e tubulação'],
  ['Onde está o vazamento ou entupimento', 'Se a água para ao fechar o registro', 'Há quanto tempo acontece'],
  'Feche o registro do cômodo ou o geral antes da visita para evitar desperdício e danos.', ['eletricista', 'pedreiro', 'marido-de-aluguel']),
 'pedreiro': ('Pedreiro', '🧱', 'Pequenos reparos, reforma de cômodo, muro, piso ou construção.',
  ['Reboco, alvenaria e contrapiso', 'Assentamento de piso e revestimento', 'Reforma de banheiro e cozinha', 'Muros e calçadas'],
  ['Medidas aproximadas do local', 'Se o material já foi comprado', 'Quando pretende começar'],
  'Peça que o orçamento separe mão de obra e material e informe o prazo de cada etapa.', ['pintor', 'gesseiro', 'encanador']),
 'pintor': ('Pintor', '🎨', 'Pintura de quartos, fachada, portão ou renovação da casa inteira.',
  ['Pintura interna e externa', 'Massa corrida e correção de parede', 'Pintura de portões, grades e portas', 'Textura e efeitos decorativos'],
  ['Quantos cômodos e o tamanho deles', 'Se há mofo, rachadura ou descascado', 'Se a tinta será por sua conta'],
  'Combine quem protege móveis e piso e quantas demãos estão incluídas no valor.', ['pedreiro', 'gesseiro', 'marido-de-aluguel']),
 'diarista': ('Diarista', '🧹', 'Limpeza da casa, faxina pesada ou ajuda em dias certos da semana.',
  ['Limpeza residencial', 'Faxina pós-obra ou mudança', 'Limpeza de escritório', 'Organização de cômodos'],
  ['Número de cômodos e banheiros', 'Dia e horário de preferência', 'Se os produtos ficam por sua conta'],
  'Liste o que é prioridade, como janelas ou geladeira, para o valor sair certo.', ['limpeza-de-estofados', 'jardineiro', 'cuidador-de-idosos']),
 'ar-condicionado': ('Técnico de ar-condicionado', '❄️', 'Aparelho que não gela, pinga dentro de casa ou precisa de limpeza e instalação.',
  ['Instalação de split', 'Limpeza e higienização', 'Conserto de aparelho que não gela', 'Correção de vazamento de água'],
  ['Marca e capacidade em BTUs', 'O que o aparelho faz ou deixou de fazer', 'Se a instalação elétrica já está pronta'],
  'A limpeza regular ajuda o aparelho a gastar menos energia e a durar mais.', ['eletricista', 'geladeira-e-maquina-de-lavar', 'marido-de-aluguel']),
 'geladeira-e-maquina-de-lavar': ('Conserto de geladeira e máquina de lavar', '🧊', 'Geladeira que não gela, máquina que não centrifuga, fogão ou micro-ondas com defeito.',
  ['Conserto de geladeira e freezer', 'Conserto de máquina de lavar', 'Conserto de fogão e forno', 'Conserto de micro-ondas'],
  ['Marca e modelo do aparelho', 'O defeito e quando começou', 'Se aparece algum código no painel'],
  'Pergunte se a visita é cobrada e se o valor é abatido quando o conserto é aprovado.', ['ar-condicionado', 'videogames-e-eletronicos', 'eletricista']),
 'videogames-e-eletronicos': ('Conserto de videogames e eletrônicos', '🎮', 'PlayStation ou Xbox que não liga, controle com defeito, caixa de som ou fone sem funcionar.',
  ['Conserto de PlayStation, Xbox e Nintendo', 'Reparo de controles', 'Conserto de caixas de som e fones', 'Limpeza interna de consoles'],
  ['Qual é o aparelho e o modelo', 'Se liga, apita ou acende alguma luz', 'Se caiu, molhou ou já foi aberto'],
  'Salve seus jogos na nuvem, se conseguir, antes de entregar o console.', ['celular-e-computador', 'geladeira-e-maquina-de-lavar', 'eletricista']),
 'celular-e-computador': ('Conserto de celular e computador', '📱', 'Tela quebrada, bateria que não dura, computador lento ou que não liga.',
  ['Troca de tela e bateria', 'Formatação e instalação de programas', 'Limpeza e troca de peças', 'Configuração de rede e impressora'],
  ['Marca e modelo do aparelho', 'O que aconteceu antes do defeito', 'Se há arquivos importantes nele'],
  'Faça uma cópia dos seus arquivos e nunca envie senhas pelo chat.', ['videogames-e-eletronicos', 'cameras-de-seguranca', 'eletricista']),
 'marido-de-aluguel': ('Marido de aluguel', '🛠️', 'Pequenos reparos que não exigem uma obra: prateleira, cortina, porta, fechadura e montagem.',
  ['Instalação de prateleiras, TV e cortinas', 'Ajuste de portas e gavetas', 'Troca de fechaduras e acessórios', 'Pequenos consertos em geral'],
  ['A lista de tudo o que precisa ser feito', 'O tipo da parede: alvenaria ou gesso', 'Se já tem as peças e os suportes'],
  'Junte vários reparos em um só pedido: costuma compensar mais que várias visitas.', ['montador-de-moveis', 'eletricista', 'encanador']),
 'montador-de-moveis': ('Montador de móveis', '🪛', 'Guarda-roupa novo, cama, estante ou desmontagem para mudança.',
  ['Montagem de guarda-roupa e cama', 'Montagem de painel e estante', 'Desmontagem para mudança', 'Ajuste de portas e corrediças'],
  ['Marca e modelo do móvel', 'Se está na caixa ou será desmontado', 'O andar e se há elevador'],
  'Confira se todas as peças e parafusos vieram na caixa antes da visita.', ['marceneiro', 'marido-de-aluguel', 'pintor']),
 'marceneiro': ('Marceneiro', '🪚', 'Móvel sob medida, armário de cozinha ou restauração de uma peça antiga.',
  ['Armários e cozinhas planejadas', 'Móveis sob medida', 'Reparo e restauração', 'Portas e painéis de madeira'],
  ['Medidas do espaço', 'Uma referência do que você gostou', 'Material e cor desejados'],
  'Peça o desenho com medidas e o prazo de entrega antes de pagar o sinal.', ['montador-de-moveis', 'gesseiro', 'pintor']),
 'gesseiro': ('Gesseiro', '📐', 'Forro, sanca, parede de drywall ou reparo no gesso.',
  ['Forro de gesso', 'Sancas e molduras', 'Paredes de drywall', 'Reparo de trincas e furos'],
  ['Medidas do ambiente', 'Se haverá iluminação embutida', 'Se o local está ocupado ou em obra'],
  'Defina os pontos de luz antes do forro: mudar depois custa mais.', ['pintor', 'eletricista', 'pedreiro']),
 'jardineiro': ('Jardineiro', '🌿', 'Corte de grama, poda, limpeza de terreno ou um jardim novo.',
  ['Corte de grama e limpeza de terreno', 'Poda de plantas', 'Plantio e adubação', 'Montagem de jardim'],
  ['Tamanho aproximado da área', 'Se o entulho deve ser levado', 'Se é uma vez ou todo mês'],
  'Para podar árvore em calçada, confirme antes a regra da prefeitura.', ['diarista', 'pedreiro', 'dedetizacao']),
 'dedetizacao': ('Dedetização', '🐜', 'Baratas, formigas, cupins, escorpiões ou ratos em casa ou no comércio.',
  ['Controle de baratas e formigas', 'Tratamento contra cupins', 'Controle de ratos', 'Dedetização de comércio'],
  ['Qual praga e onde aparece', 'Tamanho do imóvel', 'Se há crianças, idosos ou animais'],
  'Pergunte por quanto tempo é preciso ficar fora e se há garantia do serviço.', ['diarista', 'jardineiro', 'limpeza-de-estofados']),
 'limpeza-de-estofados': ('Limpeza de estofados', '🛋️', 'Sofá, colchão, cadeira ou banco de carro com mancha, poeira ou mau cheiro.',
  ['Higienização de sofá', 'Limpeza de colchão', 'Impermeabilização', 'Limpeza de cadeiras e bancos'],
  ['Quantos lugares tem o sofá', 'O tipo de tecido, se souber', 'Se há manchas ou xixi de animal'],
  'Pergunte o tempo de secagem para se organizar no dia.', ['diarista', 'dedetizacao', 'montador-de-moveis']),
 'cameras-de-seguranca': ('Instalação de câmeras de segurança', '📹', 'Câmeras para casa ou comércio, com acesso pelo celular.',
  ['Instalação de câmeras', 'Configuração do acesso pelo celular', 'Manutenção de gravador', 'Cerca elétrica e alarme'],
  ['Quantos pontos quer cobrir', 'Se já tem as câmeras', 'Se há internet no local'],
  'Troque a senha padrão das câmeras logo depois da instalação.', ['eletricista', 'celular-e-computador', 'marido-de-aluguel']),
 'mecanico': ('Mecânico', '🚗', 'Carro que não pega, barulho estranho, freio, suspensão ou revisão.',
  ['Revisão e troca de óleo', 'Freios e suspensão', 'Diagnóstico de motor', 'Bateria e parte elétrica'],
  ['Marca, modelo e ano do carro', 'O sintoma e quando acontece', 'Se o carro está andando'],
  'Peça para ver as peças trocadas e guarde a nota do serviço.', ['eletricista', 'videogames-e-eletronicos', 'celular-e-computador']),
 'cuidador-de-idosos': ('Cuidador de idosos', '🤝', 'Companhia e apoio nas tarefas do dia a dia, por algumas horas ou em turnos.',
  ['Acompanhamento em casa', 'Apoio em banho e alimentação', 'Companhia em consultas', 'Cuidados noturnos'],
  ['Dias e horários necessários', 'Se a pessoa anda sozinha', 'Os cuidados principais do dia'],
  'Converse pessoalmente, peça referências e faça um primeiro dia com a família por perto.', ['diarista', 'marido-de-aluguel', 'jardineiro']),
}

e = html.escape

def stores():
    return (f'<div class="store-links"><a class="store-button" href="{PLAY}" rel="noopener"><small>Disponível no</small><b>Google Play</b></a>'
            f'<a class="store-button" href="{APPLE}" rel="noopener"><small>Baixar na</small><b>App Store</b></a></div>')

def page(title, desc, path, body, data):
    ld = json.dumps(data, ensure_ascii=False).replace('<', '\\u003c')
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#ffffff">
<title>{e(title)}</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{SITE}{path}">
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{SITE}{path}"><meta property="og:image" content="{SITE}/assets/procurouachou-symbol-only.png">
<meta name="apple-itunes-app" content="app-id=6824695427"><link rel="icon" href="/assets/procurouachou-symbol-only.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet"><link rel="stylesheet" href="/style.css?v=3"><script defer src="/script.js?v=3"></script>
<script type="application/ld+json">{ld}</script>
</head>
<body>
<a class="skip" href="#conteudo">Pular para conteúdo</a>
<header class="site-header"><div class="container nav-wrap"><a class="logo" href="/" aria-label="ProcurouAchou, início"><img src="/assets/procurouachou-symbol-only.png" alt="" width="42" height="42"><span>Procurou<span class="logo-green">Achou</span></span></a><nav class="nav" id="main-nav" aria-label="Navegação principal"><a href="/#areas">O que tem no app</a><a href="/servicos/">Serviços</a><a href="/#parceiros">Para parceiros</a><a href="/#duvidas">Dúvidas</a><a href="/#contato">Contato</a></nav><a class="btn btn-primary nav-login" href="/app/" data-conta="Minha conta">Entrar</a><button class="menu-toggle" type="button" aria-label="Abrir menu" aria-controls="main-nav" aria-expanded="false"><span></span><span></span></button></div></header>
<main id="conteudo">{body}</main>
<footer class="footer"><div class="container footer-bottom"><span>© <span id="year">2026</span> ProcurouAchou · Sousa, Paraíba</span><span class="footer-links"><a href="/servicos/">Serviços</a> <a href="/privacidade/">Privacidade</a> <a href="/terms/">Termos</a> <a href="/excluir-conta/">Excluir conta</a></span></div></footer>
</body></html>
'''

def crumbs(items):
    return {'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i, 'name': n, 'item': SITE + p} for i, (n, p) in enumerate(items, 1)]}

def ul(items): return '<ul>' + ''.join(f'<li>{e(i)}</li>' for i in items) + '</ul>'

def card(slug): return f'<a class="category" href="/servicos/{slug}/"><span aria-hidden="true">{S[slug][1]}</span><b>{e(S[slug][0])}</b></a>'

for slug, (name, icon, intro, common, tell, tip, related) in S.items():
    path = f'/servicos/{slug}/'
    body = f'''
<section class="page-hero"><div class="container"><nav class="crumbs" aria-label="Caminho"><a href="/">Início</a> › <a href="/servicos/">Serviços</a></nav><h1>{e(name)} em Sousa e região</h1><p>{e(intro)} Conte o problema no ProcurouAchou, receba propostas e escolha com calma.</p><a class="btn btn-primary btn-big" href="/app/" data-conta="Abrir minha conta">Entrar e pedir orçamento</a>{stores()}<p class="page-note">Grátis para pedir orçamento e sem compromisso de contratar.</p></div></section>
<section class="section page-body"><div class="container page-grid"><div><h2>Serviços mais comuns</h2>{ul(common)}</div><div><h2>O que contar no pedido</h2>{ul(tell)}</div><div class="page-tip"><h2>Antes de contratar</h2><p>{e(tip)}</p></div></div></section>
<section class="section categories"><div class="container"><div class="section-heading"><h2>Veja também</h2></div><div class="category-grid">{''.join(map(card, related))}</div><p class="category-hint">A disponibilidade de profissionais varia conforme a cidade. <a href="/servicos/">Ver todos os serviços</a></p></div></section>'''
    data = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'Service', 'name': name, 'serviceType': name, 'description': intro, 'url': SITE + path,
         'areaServed': {'@type': 'City', 'name': 'Sousa', 'containedInPlace': {'@type': 'State', 'name': 'Paraíba'}},
         'provider': {'@type': 'Organization', 'name': 'ProcurouAchou', 'url': SITE + '/'}},
        crumbs([('Início', '/'), ('Serviços', '/servicos/'), (name, path)])]}
    out = ROOT / 'servicos' / slug / 'index.html'; out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page(f'{name} em Sousa e região | ProcurouAchou', f'{intro} Peça orçamento grátis no ProcurouAchou, em Sousa e região.', path, body, data))

body = f'''
<section class="page-hero"><div class="container"><nav class="crumbs" aria-label="Caminho"><a href="/">Início</a></nav><h1>Serviços em Sousa e região</h1><p>Escolha o que você precisa resolver ou conte o problema direto no aplicativo.</p>{stores()}</div></section>
<section class="section categories"><div class="container"><div class="category-grid">{''.join(map(card, S))}</div><p class="category-hint">Não achou? No aplicativo há muitas outras profissões.</p></div></section>'''
(ROOT / 'servicos' / 'index.html').write_text(page('Serviços em Sousa e região | ProcurouAchou', 'Eletricista, encanador, diarista, conserto de eletrodomésticos e outros serviços em Sousa e região. Peça orçamento grátis.', '/servicos/', body,
    {'@context': 'https://schema.org', '@graph': [crumbs([('Início', '/'), ('Serviços', '/servicos/')])]}))

today = datetime.date.today().isoformat()
paths = ['/', '/servicos/'] + [f'/servicos/{s}/' for s in S] + ['/privacidade/', '/terms/', '/excluir-conta/']
(ROOT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{SITE}{p}</loc><lastmod>{today}</lastmod></url>\n' for p in paths) + '</urlset>\n')
(ROOT / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n')
print(len(S), 'serviços')
