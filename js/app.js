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

// Nome usado para salvar no navegador. Muda se as datas da viagem mudarem.
const CHAVE = `roteiro-viagem:${VIAGEM.inicio}:${VIAGEM.fim}`;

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
  const a = lerData(VIAGEM.inicio);
  const b = lerData(VIAGEM.fim);
  const fim = `${b.getDate()} de ${MESES[b.getMonth()]}`;
  if (VIAGEM.inicio === VIAGEM.fim) return fim;
  if (a.getMonth() === b.getMonth()) return `${a.getDate()} a ${fim}`;
  return `${a.getDate()} de ${MESES[a.getMonth()]} a ${fim}`;
}

const DIAS = listarDias(VIAGEM.inicio, VIAGEM.fim);

// ---------- Estado ----------

let atividades = carregar();
let diaSelecionado = escolherDiaInicial();

// Confere se um item salvo tem o formato esperado
function ehValida(item) {
  return item
    && ['id', 'dia', 'hora', 'categoria', 'nome', 'local'].every((campo) => typeof item[campo] === 'string')
    && Object.hasOwn(CATEGORIAS, item.categoria);
}

function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (Array.isArray(salvo)) return salvo.filter(ehValida);
  } catch (erro) {
    // Sem acesso ao armazenamento ou dado corrompido: segue com os exemplos
  }
  return ATIVIDADES_EXEMPLO.map((item) => ({ ...item }));
}

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(atividades));
  } catch (erro) {
    avisar('Não foi possível salvar neste navegador.');
  }
}

// Abre no dia de hoje (se a viagem estiver acontecendo) ou no dia configurado
function escolherDiaInicial() {
  const hoje = paraTexto(new Date());
  if (DIAS.includes(hoje)) return hoje;
  if (DIAS.includes(VIAGEM.diaInicial)) return VIAGEM.diaInicial;
  return DIAS[0];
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
  el('abas').replaceChildren(...DIAS.map((dia) => {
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
  const viagem = contar(atividades.filter((item) => DIAS.includes(item.dia)));
  const percentual = viagem.total ? Math.round((viagem.feitas / viagem.total) * 100) : 0;
  const hoje = contar(atividadesDoDia(diaSelecionado));

  el('percentual').textContent = `${percentual}%`;
  el('anel').style.setProperty('--progresso', `${percentual}%`);
  el('resumo').textContent = `${viagem.total} ${viagem.total === 1 ? 'atividade' : 'atividades'} · ${DIAS.length} ${DIAS.length === 1 ? 'dia' : 'dias'}`;
  el('contagem-dia').textContent = `${hoje.feitas} de ${hoje.total} concluídas`;
  el('total').textContent = `${viagem.feitas} / ${viagem.total}`;

  el('progresso').replaceChildren(...DIAS.map((dia) => {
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
  const linhas = [`${VIAGEM.titulo} (${periodoDaViagem()})`, VIAGEM.cidade];

  for (const dia of DIAS) {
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
      await navigator.share({ title: VIAGEM.titulo, text: texto });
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
  preencherSelect(el('campo-dia'), DIAS.map((dia) => [dia, rotuloDoDia(dia)]), diaSelecionado);
  preencherSelect(el('campo-hora'), horas, '10:00');
}

function iniciar() {
  document.title = `${VIAGEM.titulo} · Roteiro de Viagem`;
  el('titulo').textContent = VIAGEM.titulo;
  el('cidade').textContent = VIAGEM.cidade;
  el('periodo').textContent = periodoDaViagem();

  if (VIAGEM.capa) {
    el('capa').style.backgroundImage =
      `linear-gradient(to top, rgba(6,8,6,.88), rgba(6,8,6,.2) 60%, transparent 85%), url("${VIAGEM.capa}")`;
  }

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
