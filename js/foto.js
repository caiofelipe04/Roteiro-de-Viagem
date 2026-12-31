'use strict';

// =========================================================
// Foto da capa: procura na Wikipédia a imagem da cidade.
// Se não achar (ou sem internet), a capa fica verde.
// =========================================================

const CHAVE_FOTOS = 'roteiro-viagem:fotos';

// Imagens que não são fotos da cidade
const NAO_E_FOTO = /bandeira|flag|bras[aã]o|coat.of|mapa|[_ ]map[_ .]|locator|localiza|logo|\.svg$/i;

function lerFotosSalvas() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_FOTOS)) || {};
  } catch (erro) {
    return {};
  }
}

// Confere se a página encontrada é mesmo a da cidade, e não outra coisa com o mesmo nome
function ehPaginaDaCidade(pagina, uf) {
  if (!pagina || pagina.missing || pagina.pageprops?.disambiguation !== undefined) return false;
  const inicio = (pagina.extract || '').slice(0, 400);
  const falaDeCidade = /é um município|é uma cidade|município brasileiro|cidade brasileira|é a capital/i.test(inicio);
  const falaDoEstado = uf === 'DF' || `${pagina.title} ${pagina.extract}`.includes(ESTADOS[uf]);
  return falaDeCidade && falaDoEstado;
}

// Devolve { url, credito } ou null
async function buscarFoto(cidade, uf) {
  const chave = `${cidade}-${uf}`;
  const salvas = lerFotosSalvas();
  if (salvas[chave]) return salvas[chave];

  // Cidades com nome repetido costumam ter o estado entre parênteses
  const titulos = [`${cidade} (${ESTADOS[uf]})`, cidade, `${cidade} (cidade)`];
  const parametros = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', origin: '*', redirects: '1',
    titles: titulos.join('|'),
    prop: 'pageimages|extracts|pageprops',
    piprop: 'thumbnail|name', pithumbsize: '1280',
    exintro: '1', explaintext: '1', exlimit: 'max',
  });

  const resposta = await fetch(`https://pt.wikipedia.org/w/api.php?${parametros}`);
  if (!resposta.ok) throw new Error(`Wikipédia respondeu ${resposta.status}`);
  const { query } = await resposta.json();

  // A API pode trocar o título (normalização ou redirecionamento); segue a troca
  const trocas = new Map([...(query.normalized || []), ...(query.redirects || [])].map((t) => [t.from, t.to]));
  const paginas = new Map(query.pages.map((p) => [p.title, p]));

  for (let titulo of titulos) {
    while (trocas.has(titulo)) titulo = trocas.get(titulo);
    const pagina = paginas.get(titulo);
    if (!ehPaginaDaCidade(pagina, uf)) continue;
    if (!pagina.thumbnail || NAO_E_FOTO.test(pagina.pageimage)) continue;

    const foto = {
      url: pagina.thumbnail.source,
      credito: `https://pt.wikipedia.org/wiki/Ficheiro:${encodeURIComponent(pagina.pageimage)}`,
    };
    try {
      localStorage.setItem(CHAVE_FOTOS, JSON.stringify({ ...salvas, [chave]: foto }));
    } catch (erro) {
      // sem armazenamento: busca de novo na próxima visita
    }
    return foto;
  }
  return null;
}

// Evita que a foto de uma cidade antiga apareça depois de trocar rápido
let pedidoAtual = 0;

async function mostrarFoto(cidade, uf) {
  const pedido = ++pedidoAtual;
  const capa = document.getElementById('capa');
  const credito = document.getElementById('credito');

  capa.style.backgroundImage = '';
  credito.hidden = true;

  try {
    const foto = await buscarFoto(cidade, uf);
    if (!foto || pedido !== pedidoAtual) return;

    // Só troca o fundo depois que a imagem carregar
    const imagem = new Image();
    imagem.onload = () => {
      if (pedido !== pedidoAtual) return;
      capa.style.backgroundImage =
        `linear-gradient(to top, rgba(6,8,6,.9), rgba(6,8,6,.35) 60%, rgba(6,8,6,.1)), url("${encodeURI(decodeURI(foto.url))}")`;
      credito.href = foto.credito;
      credito.hidden = false;
    };
    imagem.src = foto.url;
  } catch (erro) {
    // sem internet ou bloqueado: fica o fundo verde
  }
}
