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
  const falaDeCidade = /munic[ií]pio|é uma cidade|cidade brasileira|é a capital/i.test(inicio)
    && !/unidades? federativas?/i.test(inicio.slice(0, 160));
  const falaDoEstado = uf === 'DF' || `${pagina.title} ${pagina.extract}`.includes(ESTADOS[uf]);
  return falaDeCidade && falaDoEstado;
}

async function consultarWikipedia(opcoes) {
  const parametros = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', ...opcoes });
  const resposta = await fetch(`https://pt.wikipedia.org/w/api.php?${parametros}`);
  if (!resposta.ok) throw new Error(`Wikipédia respondeu ${resposta.status}`);
  return (await resposta.json()).query || {};
}

function paginaDoArquivo(nome) {
  return `https://pt.wikipedia.org/wiki/Ficheiro:${encodeURIComponent(nome)}`;
}

// Plano B: procura uma foto deitada entre as outras imagens da página
async function buscarOutraImagem(titulo, cidade) {
  const { pages = [] } = await consultarWikipedia({
    titles: titulo, generator: 'images', gimlimit: 'max',
    prop: 'imageinfo', iiprop: 'url|size|mime', iiurlwidth: '1280',
  });

  const fotos = pages
    .map((p) => ({ nome: p.title.replace(/^[^:]+:/, ''), info: p.imageinfo?.[0] }))
    .filter(({ nome, info }) => info
      && info.mime === 'image/jpeg'
      && info.width >= 800
      && info.width > info.height
      && !NAO_E_FOTO.test(nome));

  // Prefere as que têm o nome da cidade no arquivo
  const temNome = ({ nome }) => Number(nome.replaceAll('_', ' ').toLowerCase().includes(cidade.toLowerCase()));
  fotos.sort((a, b) => temNome(b) - temNome(a) || b.info.width - a.info.width);

  const melhor = fotos[0];
  return melhor ? { url: melhor.info.thumburl || melhor.info.url, credito: paginaDoArquivo(melhor.nome) } : null;
}

// Devolve { url, credito } ou null
async function buscarFoto(cidade, uf) {
  const chave = `${cidade}-${uf}`;
  const salvas = lerFotosSalvas();
  if (salvas[chave]) return salvas[chave];

  // Cidades com nome repetido costumam ter o estado entre parênteses
  const titulos = [`${cidade} (${ESTADOS[uf]})`, cidade, `${cidade} (cidade)`];
  const query = await consultarWikipedia({
    redirects: '1',
    titles: titulos.join('|'),
    prop: 'pageimages|extracts|pageprops',
    piprop: 'thumbnail|name', pithumbsize: '1280', pilimit: 'max',
    exintro: '1', explaintext: '1', exlimit: 'max',
  });

  // A API pode trocar o título (normalização ou redirecionamento); segue a troca
  const trocas = new Map([...(query.normalized || []), ...(query.redirects || [])].map((t) => [t.from, t.to]));
  const paginas = new Map((query.pages || []).map((p) => [p.title, p]));

  for (let titulo of titulos) {
    while (trocas.has(titulo)) titulo = trocas.get(titulo);
    const pagina = paginas.get(titulo);
    if (!ehPaginaDaCidade(pagina, uf)) continue;

    const principal = pagina.thumbnail && !NAO_E_FOTO.test(pagina.pageimage)
      ? { url: pagina.thumbnail.source, credito: paginaDoArquivo(pagina.pageimage) }
      : null;
    const foto = principal || await buscarOutraImagem(pagina.title, cidade);
    if (!foto) continue;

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
        `linear-gradient(to top, rgba(6,8,6,.9), rgba(6,8,6,.35) 60%, rgba(6,8,6,.1)), url("${foto.url.replaceAll('"', '%22')}")`;
      credito.href = foto.credito;
      credito.hidden = false;
    };
    imagem.src = foto.url;
  } catch (erro) {
    // sem internet ou bloqueado: fica o fundo verde
  }
}
