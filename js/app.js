'use strict';

// =========================================================
// Roteiro de Viagem
// A ideia do código é simples:
//   1. os dados ficam na lista `atividades`
//   2. quando algo muda, a lista é alterada e salva
//   3. a tela é desenhada de novo a partir da lista
// =========================================================

const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const DIAS_LONGOS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

// Nomes usados para salvar no navegador
const CHAVE = 'roteiro-viagem';
const CHAVE_ANTIGA = 'roteiro-viagem:2025-03-14:2025-03-16'; // versão anterior do site
const MAXIMO_DE_DIAS = 30;

// Atalho para pegar um elemento pelo id
const el = (id) => document.getElementById(id);
const formulario = el('formulario');

// ---------- Datas ----------

// new Date('2025-03-15') usa o fuso de Londres e, no Brasil, volta um dia.
// Por isso a data é montada com ano, mês e dia separados.
function lerData(texto) {
  const [ano, mes, dia] = texto.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

function paraTexto(data) {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

function listarDias(inicio, fim) {
  const dias = [];
  for (const data = lerData(inicio); data <= lerData(fim); data.setDate(data.getDate() + 1)) {
    dias.push(paraTexto(data));
  }
  return dias;
}

// Ex.: "Sáb, 15"
function rotuloDoDia(texto) {
  const data = lerData(texto);
  return `${DIAS_CURTOS[data.getDay()]}, ${data.getDate()}`;
}

// Ex.: "14 a 16 de março"
function periodoDaViagem() {
  const a = lerData(viagem.inicio);
  const b = lerData(viagem.fim);
  const fim = `${b.getDate()} de ${MESES[b.getMonth()]}`;
  if (viagem.inicio === viagem.fim) return fim;
  if (a.getMonth() === b.getMonth()) return `${a.getDate()} a ${fim}`;
  return `${a.getDate()} de ${MESES[a.getMonth()]} a ${fim}`;
}

// Quantos dias há entre duas datas (negativo se a segunda for antes)
function diferencaEmDias(de, ate) {
  return Math.round((lerData(ate) - lerData(de)) / 86400000);
}

function somarDias(texto, quantos) {
  const data = lerData(texto);
  data.setDate(data.getDate() + quantos);
  return paraTexto(data);
}

function ehData(texto) {
  return /^(20\d\d|2100)-\d\d-\d\d$/.test(texto) && paraTexto(lerData(texto)) === texto;
}

// ---------- Cidades ----------

// Lista única com todas as cidades: { nome, uf, rotulo, busca }
const semAcento = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const TODAS_AS_CIDADES = Object.entries(CIDADES).flatMap(([uf, nomes]) =>
  nomes.split('|').map((nome) => ({ nome, uf, rotulo: `${nome}, ${uf}`, busca: semAcento(`${nome}, ${uf}`) })));

// Aceita "Recife, PE" ou "recife pe"; devolve null se não existir
function acharCidade(texto) {
  const limpo = semAcento(texto.trim()).replace(/\s*[,-]?\s+([a-z]{2})$/, ', $1');
  return TODAS_AS_CIDADES.find((c) => c.busca === limpo) || null;
}

// ---------- Estado ----------

let { viagem, atividades } = carregar();
let dias = listarDias(viagem.inicio, viagem.fim);
let diaSelecionado = escolherDiaInicial();

// Confere se um item salvo tem o formato esperado
function ehValida(item) {
  return item
    && ['id', 'dia', 'hora', 'categoria', 'nome', 'local'].every((campo) => typeof item[campo] === 'string')
    && Object.hasOwn(CATEGORIAS, item.categoria);
}

function viagemValida(v) {
  return v
    && typeof v.titulo === 'string'
    && Boolean(acharCidade(`${v.cidade}, ${v.uf}`))
    && ehData(v.inicio) && ehData(v.fim)
    && diferencaEmDias(v.inicio, v.fim) >= 0
    && diferencaEmDias(v.inicio, v.fim) < MAXIMO_DE_DIAS;
}

function lerSalvo(chave) {
  try {
    return JSON.parse(localStorage.getItem(chave));
  } catch (erro) {
    return null; // sem acesso ao armazenamento ou dado corrompido
  }
}

function carregar() {
  const salvo = lerSalvo(CHAVE);
  // A versão anterior salvava só a lista de atividades
  const lista = Array.isArray(salvo?.atividades) ? salvo.atividades : lerSalvo(CHAVE_ANTIGA);

  return {
    viagem: viagemValida(salvo?.viagem) ? salvo.viagem : { ...VIAGEM_PADRAO },
    atividades: Array.isArray(lista)
      ? lista.filter(ehValida)
      : ATIVIDADES_EXEMPLO.map((item) => ({ ...item })),
  };
}

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ viagem, atividades }));
  } catch (erro) {
    avisar('Não foi possível salvar neste navegador.');
  }
}

// Abre no dia de hoje (se a viagem estiver acontecendo), no segundo dia do exemplo ou no primeiro
function escolherDiaInicial() {
  const hoje = paraTexto(new Date());
  if (dias.includes(hoje)) return hoje;
  if (dias.includes('2027-03-13') && viagem.inicio === VIAGEM_PADRAO.inicio) return '2027-03-13';
  return dias[0];
}

// Atividades de um dia, em ordem de horário
function atividadesDoDia(dia) {
  return atividades
    .filter((item) => item.dia === dia)
    .sort((a, b) => a.hora.localeCompare(b.hora));
}

function contar(lista) {
  return { total: lista.length, feitas: lista.filter((item) => item.concluida).length };
}

// ---------- Desenho da tela ----------

function desenharAbas() {
  el('abas').replaceChildren(...dias.map((dia) => {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'aba';
    botao.textContent = rotuloDoDia(dia);
    botao.dataset.dia = dia;
    botao.setAttribute('aria-pressed', String(dia === diaSelecionado));
    return botao;
  }));
}

// Copia o <template> do HTML e preenche com os dados.
// Usar textContent (e não innerHTML) impede que um texto digitado vire código.
function criarItem(atividade) {
  const item = el('modelo-atividade').content.firstElementChild.cloneNode(true);
  const categoria = CATEGORIAS[atividade.categoria];

  item.dataset.id = atividade.id;
  item.style.setProperty('--cor', categoria.cor);
  item.classList.toggle('concluida', Boolean(atividade.concluida));

  item.querySelector('.hora').textContent = atividade.hora;
  item.querySelector('.categoria').textContent = categoria.nome;
  item.querySelector('.nome').textContent = atividade.nome;
  item.querySelector('.local').textContent = atividade.local;
  item.querySelector('.local').hidden = !atividade.local;

  const caixa = item.querySelector('input');
  caixa.checked = Boolean(atividade.concluida);
  caixa.setAttribute('aria-label', `Concluir "${atividade.nome}"`);
  item.querySelector('.remover').setAttribute('aria-label', `Remover "${atividade.nome}"`);

  return item;
}

function desenharLista(idNova) {
  const lista = atividadesDoDia(diaSelecionado);

  el('titulo-dia').textContent = `Itinerário de ${DIAS_LONGOS[lerData(diaSelecionado).getDay()]}`;
  el('lista').replaceChildren(...lista.map((atividade) => {
    const item = criarItem(atividade);
    if (atividade.id === idNova) item.classList.add('nova');
    return item;
  }));
  el('vazio').hidden = lista.length > 0;
}

// Atualiza todos os números: anel, selos, contagem do dia e barras
function desenharResumo() {
  const geral = contar(atividades.filter((item) => dias.includes(item.dia)));
  const percentual = geral.total ? Math.round((geral.feitas / geral.total) * 100) : 0;
  const hoje = contar(atividadesDoDia(diaSelecionado));

  el('percentual').textContent = `${percentual}%`;
  el('anel').style.setProperty('--progresso', `${percentual}%`);
  el('resumo').textContent = `${geral.total} ${geral.total === 1 ? 'atividade' : 'atividades'} · ${dias.length} ${dias.length === 1 ? 'dia' : 'dias'}`;
  el('contagem-dia').textContent = `${hoje.feitas} de ${hoje.total} concluídas`;
  el('total').textContent = `${geral.feitas} / ${geral.total}`;

  el('progresso').replaceChildren(...dias.map((dia) => {
    const { total, feitas } = contar(atividadesDoDia(dia));
    const linha = document.createElement('li');
    linha.classList.toggle('atual', dia === diaSelecionado);
    linha.innerHTML = `
      <div class="rotulo"><span>${rotuloDoDia(dia)}</span><span>${feitas}/${total}</span></div>
      <div class="trilho"><div class="preenchido" style="width: ${total ? (feitas / total) * 100 : 0}%"></div></div>`;
    return linha;
  }));
}

function desenharTudo(idNova) {
  desenharAbas();
  desenharLista(idNova);
  desenharResumo();
}

// ---------- Ações ----------

function selecionarDia(dia) {
  diaSelecionado = dia;
  el('campo-dia').value = dia;
  el('erro').hidden = true;
  desenharTudo();
}

function adicionar(evento) {
  evento.preventDefault(); // impede a página de recarregar

  const dados = new FormData(formulario);
  const nova = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    dia: dados.get('dia'),
    hora: dados.get('hora'),
    categoria: dados.get('categoria'),
    nome: dados.get('nome').trim(),
    local: dados.get('local').trim(),
    concluida: false,
  };

  if (!nova.nome) return mostrarErro('Escreva o nome da atividade.');

  const ocupado = atividades.some((item) => item.dia === nova.dia && item.hora === nova.hora);
  if (ocupado) return mostrarErro(`Já existe uma atividade às ${nova.hora} nesse dia. Escolha outro horário.`);

  atividades.push(nova);
  salvar();

  diaSelecionado = nova.dia;
  el('erro').hidden = true;
  formulario.elements.nome.value = '';
  formulario.elements.local.value = '';
  desenharTudo(nova.id);
}

function mostrarErro(texto) {
  el('erro').textContent = texto;
  el('erro').hidden = false;
}

function alternarConclusao(id, marcada) {
  const atividade = atividades.find((item) => item.id === id);
  if (!atividade) return;

  atividade.concluida = marcada;
  salvar();
  // Muda só a aparência do item, para o foco do teclado não se perder
  el('lista').querySelector(`[data-id="${CSS.escape(id)}"]`).classList.toggle('concluida', marcada);
  desenharResumo();
}

function remover(id) {
  const posicao = atividades.findIndex((item) => item.id === id);
  if (posicao === -1) return;

  const [removida] = atividades.splice(posicao, 1);
  salvar();
  desenharTudo();

  avisar('Atividade removida.', () => {
    atividades.splice(posicao, 0, removida);
    salvar();
    selecionarDia(removida.dia);
  });
}

// Monta o roteiro em texto, para enviar por mensagem
function textoDoRoteiro() {
  const linhas = [`${viagem.titulo} (${periodoDaViagem()})`, `${viagem.cidade}, ${viagem.uf}`];

  for (const dia of dias) {
    linhas.push('', rotuloDoDia(dia));
    const lista = atividadesDoDia(dia);
    if (!lista.length) linhas.push('- Dia livre');
    for (const item of lista) {
      const local = item.local ? ` (${item.local})` : '';
      linhas.push(`- ${item.hora} ${item.nome}${local}${item.concluida ? ' ✓' : ''}`);
    }
  }
  return linhas.join('\n');
}

// Se o navegador tiver menu de compartilhar, abre o menu; senão, copia o texto
async function compartilhar() {
  const texto = textoDoRoteiro();
  try {
    if (navigator.share) {
      await navigator.share({ title: viagem.titulo, text: texto });
      return;
    }
    await navigator.clipboard.writeText(texto);
    avisar('Roteiro copiado. Cole onde quiser enviar.');
  } catch (erro) {
    // AbortError = a pessoa só fechou o menu de compartilhar
    if (erro.name !== 'AbortError') avisar('Não foi possível compartilhar neste navegador.');
  }
}

// Mostra um aviso no rodapé. Se receber `aoDesfazer`, mostra o botão.
let temporizador;
let acaoDesfazer = null;

function avisar(texto, aoDesfazer = null) {
  acaoDesfazer = aoDesfazer;
  el('aviso-texto').textContent = texto;
  el('desfazer').hidden = !aoDesfazer;
  el('aviso').hidden = false;
  clearTimeout(temporizador);
  temporizador = setTimeout(fecharAviso, 6000);
}

function fecharAviso() {
  el('aviso').hidden = true;
  acaoDesfazer = null;
}

// ---------- Editar a viagem ----------

const janela = el('janela');
const formViagem = el('form-viagem');
const campos = formViagem.elements;

function abrirEdicao(foco) {
  campos.titulo.value = viagem.titulo;
  campos.cidade.value = `${viagem.cidade}, ${viagem.uf}`;
  campos.inicio.value = viagem.inicio;
  campos.fim.value = viagem.fim;
  campos.apagar.checked = false;
  el('opcao-apagar').hidden = true;
  el('erro-viagem').hidden = true;
  fecharSugestoes();
  janela.showModal();
  campos[foco || 'titulo'].focus();
  if (foco === 'cidade') campos.cidade.select();
}

// Sugestões de cidade enquanto a pessoa digita
let sugestoes = [];
let marcada = 0;

function mostrarSugestoes() {
  const termo = semAcento(campos.cidade.value.trim());
  // Primeiro as que começam com o texto digitado
  const comeca = TODAS_AS_CIDADES.filter((c) => c.busca.startsWith(termo));
  const contem = TODAS_AS_CIDADES.filter((c) => !c.busca.startsWith(termo) && c.busca.includes(termo));
  // Nome exato na frente ("Santos" antes de "Santos Dumont")
  comeca.sort((a, b) => Number(b.busca.startsWith(`${termo},`)) - Number(a.busca.startsWith(`${termo},`)));
  sugestoes = termo.length < 2 ? [] : [...comeca, ...contem].slice(0, 6);
  marcada = 0;
  desenharSugestoes();
}

function desenharSugestoes() {
  const lista = el('sugestoes');
  lista.replaceChildren(...sugestoes.map((cidade, i) => {
    const li = document.createElement('li');
    li.id = `sugestao-${i}`;
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', String(i === marcada));
    li.textContent = cidade.rotulo;
    return li;
  }));
  lista.hidden = sugestoes.length === 0;
  campos.cidade.setAttribute('aria-expanded', String(!lista.hidden));
  if (lista.hidden) campos.cidade.removeAttribute('aria-activedescendant');
  else campos.cidade.setAttribute('aria-activedescendant', `sugestao-${marcada}`);
}

function fecharSugestoes() {
  sugestoes = [];
  desenharSugestoes();
}

function escolherCidade(cidade) {
  campos.cidade.value = cidade.rotulo;
  fecharSugestoes();
  aoMudarCidade();
}

// Atualiza o nome automático e oferece apagar as atividades da cidade antiga
function aoMudarCidade() {
  const cidade = acharCidade(campos.cidade.value);
  const mudou = Boolean(cidade) && (cidade.nome !== viagem.cidade || cidade.uf !== viagem.uf);

  const nomesAutomaticos = [`Viagem para ${viagem.cidade}`, `Final de semana em ${viagem.cidade}`];
  if (mudou && nomesAutomaticos.includes(campos.titulo.value)) {
    campos.titulo.value = `Viagem para ${cidade.nome}`;
  }

  const estavaEscondida = el('opcao-apagar').hidden;
  el('opcao-apagar').hidden = !mudou || atividades.length === 0;
  // Já vem marcado quando só há os exemplos
  if (mudou && estavaEscondida) campos.apagar.checked = atividades.every((a) => a.id.startsWith('ex'));
}

function salvarViagem(evento) {
  evento.preventDefault();

  const cidade = acharCidade(campos.cidade.value);
  const inicio = campos.inicio.value;
  const fim = campos.fim.value;

  let erro = '';
  if (!cidade) erro = 'Escolha uma cidade da lista.';
  else if (!ehData(inicio) || !ehData(fim)) erro = 'Preencha as datas de ida e de volta.';
  else if (diferencaEmDias(inicio, fim) < 0) erro = 'A volta não pode ser antes da ida.';
  else if (diferencaEmDias(inicio, fim) >= MAXIMO_DE_DIAS) erro = `A viagem pode ter no máximo ${MAXIMO_DE_DIAS} dias.`;

  el('erro-viagem').textContent = erro;
  el('erro-viagem').hidden = !erro;
  if (erro) return;

  // Guarda como estava, para o "Desfazer"
  const antes = { viagem, atividades };
  const mudouCidade = cidade.nome !== viagem.cidade || cidade.uf !== viagem.uf;
  const posicaoDoDia = dias.indexOf(diaSelecionado);
  const apagou = !el('opcao-apagar').hidden && campos.apagar.checked;

  // Se a data de ida mudou, as atividades andam junto: o 1º dia continua sendo o 1º
  const deslocamento = diferencaEmDias(viagem.inicio, inicio);
  atividades = apagou ? [] : atividades.map((a) => ({ ...a, dia: somarDias(a.dia, deslocamento) }));
  viagem = {
    titulo: campos.titulo.value.trim() || `Viagem para ${cidade.nome}`,
    cidade: cidade.nome,
    uf: cidade.uf,
    inicio,
    fim,
  };

  aplicarViagem(Math.min(posicaoDoDia, diferencaEmDias(inicio, fim)), mudouCidade);
  salvar();
  janela.close();

  const fora = atividades.filter((a) => !dias.includes(a.dia)).length;
  if (apagou) {
    avisar('Viagem atualizada e roteiro limpo.', () => {
      ({ viagem, atividades } = antes);
      aplicarViagem(0, true);
      salvar();
    });
  } else if (fora) {
    avisar(`${fora} atividade(s) fora das novas datas. Elas voltam se você aumentar a viagem.`);
  } else {
    avisar('Viagem atualizada.');
  }
}

// Redesenha tudo depois de mudar a viagem
function aplicarViagem(posicaoDoDia, mudouCidade) {
  dias = listarDias(viagem.inicio, viagem.fim);
  diaSelecionado = dias[Math.max(0, posicaoDoDia)];
  desenharViagem();
  preencherSelect(el('campo-dia'), dias.map((dia) => [dia, rotuloDoDia(dia)]), diaSelecionado);
  el('erro').hidden = true;
  desenharTudo();
  if (mudouCidade) mostrarFoto(viagem.cidade, viagem.uf);
}

function prepararEdicaoDaViagem() {
  document.querySelectorAll('.editar-viagem').forEach((botao) =>
    botao.addEventListener('click', () => abrirEdicao(botao.dataset.campo)));

  formViagem.addEventListener('submit', salvarViagem);
  el('cancelar').addEventListener('click', () => janela.close());

  campos.cidade.addEventListener('input', () => { mostrarSugestoes(); aoMudarCidade(); });
  campos.cidade.addEventListener('blur', fecharSugestoes);
  campos.cidade.addEventListener('keydown', (evento) => {
    if (!sugestoes.length) return;
    if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
      evento.preventDefault();
      const passo = evento.key === 'ArrowDown' ? 1 : -1;
      marcada = (marcada + passo + sugestoes.length) % sugestoes.length;
      desenharSugestoes();
    } else if (evento.key === 'Enter') {
      evento.preventDefault();
      escolherCidade(sugestoes[marcada]);
    } else if (evento.key === 'Escape') {
      evento.preventDefault(); // fecha só a lista, não a janela
      fecharSugestoes();
    }
  });

  // mousedown acontece antes do blur, então o clique na sugestão não se perde
  el('sugestoes').addEventListener('mousedown', (evento) => {
    const li = evento.target.closest('li');
    if (!li) return;
    evento.preventDefault();
    escolherCidade(sugestoes[Number(li.id.split('-')[1])]);
  });
}

// ---------- Início ----------

function preencherSelect(select, opcoes, selecionada) {
  select.replaceChildren(...opcoes.map(([valor, texto]) =>
    new Option(texto, valor, valor === selecionada, valor === selecionada)));
}

function prepararFormulario() {
  const horas = [];
  for (let h = 6; h <= 23; h++) {
    const hh = String(h).padStart(2, '0');
    horas.push([`${hh}:00`, `${hh}:00`], [`${hh}:30`, `${hh}:30`]);
  }

  preencherSelect(el('campo-categoria'), Object.entries(CATEGORIAS).map(([chave, c]) => [chave, c.nome]), 'passeio');
  preencherSelect(el('campo-dia'), dias.map((dia) => [dia, rotuloDoDia(dia)]), diaSelecionado);
  preencherSelect(el('campo-hora'), horas, '10:00');
}

// Título, selos e foto da capa
function desenharViagem() {
  document.title = `${viagem.titulo} · Roteiro de Viagem`;
  el('titulo').textContent = viagem.titulo;
  el('cidade').textContent = `${viagem.cidade}, ${viagem.uf}`;
  el('periodo').textContent = periodoDaViagem();
}

function iniciar() {
  desenharViagem();
  mostrarFoto(viagem.cidade, viagem.uf);
  prepararEdicaoDaViagem();

  prepararFormulario();
  desenharTudo();

  // Eventos
  formulario.addEventListener('submit', adicionar);
  el('compartilhar').addEventListener('click', compartilhar);

  el('abas').addEventListener('click', (evento) => {
    const aba = evento.target.closest('.aba');
    if (!aba) return;
    selecionarDia(aba.dataset.dia);
    el('abas').querySelector('[aria-pressed="true"]').focus();
  });

  // Um único "ouvinte" na lista atende todos os itens, inclusive os novos
  el('lista').addEventListener('change', (evento) => {
    const item = evento.target.closest('.item');
    alternarConclusao(item.dataset.id, evento.target.checked);
  });

  el('lista').addEventListener('click', (evento) => {
    const botao = evento.target.closest('.remover');
    if (botao) remover(botao.closest('.item').dataset.id);
  });

  el('desfazer').addEventListener('click', () => {
    const acao = acaoDesfazer;
    fecharAviso();
    if (acao) acao();
  });
}

iniciar();
