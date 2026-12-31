# Roteiro de Viagem

Planejador de viagem com o roteiro separado por dia, linha do tempo e acompanhamento do progresso.
Feito apenas com **HTML, CSS e JavaScript**, sem frameworks, sem bibliotecas e sem etapa de build.

O projeto começou na NLW e depois ganhou um novo visual e um código reorganizado.

![Tela do Roteiro de Viagem](docs/tela.jpg)

## Sumário

- [Funcionalidades](#funcionalidades)
- [Como rodar](#como-rodar)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como o código funciona](#como-o-código-funciona)
- [Como personalizar](#como-personalizar)
- [Publicar na internet](#publicar-na-internet)
- [O que mudou em relação à primeira versão](#o-que-mudou-em-relação-à-primeira-versão)
- [Limitações e próximos passos](#limitações-e-próximos-passos)

## Funcionalidades

| Funcionalidade | Como usar |
| --- | --- |
| Roteiro por dia | Clique nas abas (ex.: Sex, Sáb, Dom) |
| Linha do tempo | As atividades aparecem em ordem de horário, com uma cor por categoria |
| Adicionar atividade | Preencha o formulário. Dois itens não podem ter o mesmo dia e horário |
| Concluir atividade | Clique no círculo ao lado do nome |
| Remover atividade | Clique no **X** do cartão (no computador, ele aparece ao passar o mouse). Há um botão **Desfazer** |
| Progresso | O anel da capa e as barras mostram quanto já foi feito |
| Compartilhar | Abre o menu de compartilhar do aparelho ou, se não houver, copia o roteiro em texto |
| Salvamento | As mudanças ficam guardadas no navegador e continuam lá depois de recarregar |
| Celular | O layout se ajusta a telas pequenas |

## Como rodar

Não é preciso instalar nada.

```bash
git clone https://github.com/caiofelipe04/Roteiro-de-Viagem.git
cd Roteiro-de-Viagem
```

Depois, abra o arquivo `index.html` no navegador.

Se preferir atualizar a página sozinha enquanto edita, use a extensão **Live Server** do VS Code.

## Estrutura do projeto

```
Roteiro-de-Viagem/
├── index.html      estrutura da página, ícones e o modelo de um item
├── css/
│   └── style.css   cores, layout e versão para celular
├── js/
│   ├── dados.js    informações da viagem, categorias e atividades de exemplo
│   └── app.js      comportamento: desenhar a tela, adicionar, concluir, remover, salvar
├── docs/
│   └── tela.jpg    imagem usada neste README
├── LICENSE
└── README.md
```

A separação segue uma regra: **HTML é a estrutura, CSS é a aparência, `dados.js` é o conteúdo e `app.js` é o comportamento.**

## Como o código funciona

### 1. A ideia principal

Todas as atividades ficam em uma lista (um *array* de objetos). A tela é só um retrato dessa lista.

```
ação da pessoa  →  muda a lista  →  salva no navegador  →  atualiza a tela
```

Cada atividade é um objeto assim:

```js
{
  id: 'ex05',              // identificador único
  dia: '2025-03-15',       // ano-mês-dia
  hora: '08:00',
  categoria: 'comida',     // chave do objeto CATEGORIAS
  nome: 'Café da manhã na pousada',
  local: 'Pousada Vista Mar',
  concluida: true
}
```

### 2. Funções principais (`js/app.js`)

| Função | O que faz |
| --- | --- |
| `carregar` / `salvar` | Lê e grava a lista no `localStorage` |
| `atividadesDoDia` | Filtra por dia e ordena por horário |
| `desenharAbas` | Cria um botão para cada dia da viagem |
| `desenharLista` / `criarItem` | Monta a linha do tempo |
| `desenharResumo` | Calcula o anel, as barras e os totais |
| `adicionar` | Valida o formulário e inclui a atividade |
| `alternarConclusao` | Marca ou desmarca como concluída |
| `remover` | Apaga e oferece o "Desfazer" |
| `compartilhar` | Gera o texto do roteiro e envia ou copia |

### 3. Conceitos usados

**`<template>`.** O HTML de um item é escrito uma vez, dentro de `<template id="modelo-atividade">`.
O JavaScript faz uma cópia para cada atividade com `cloneNode(true)`.

**`textContent` no lugar de `innerHTML`.** O que a pessoa digita é colocado como texto puro.
Assim, se alguém escrever `<img onerror=...>` no nome, isso aparece escrito na tela e não é executado.
Esse tipo de ataque se chama **XSS**. O `innerHTML` só é usado nas barras de progresso, que não contêm texto digitado.

**Delegação de eventos.** Em vez de um ouvinte em cada cartão, há um só na lista.
Com `evento.target.closest('.item')` o código descobre qual item foi clicado, inclusive nos criados depois.

**Datas e fuso horário.** `new Date('2025-03-15')` é entendido como meia-noite em UTC.
No Brasil (UTC-3), isso vira dia 14. Por isso a função `lerData` separa ano, mês e dia.

**`localStorage` com cuidado.** A leitura fica dentro de `try/catch` e cada item é conferido.
Um dado corrompido ou um navegador que bloqueia o armazenamento não quebram a página.

**Acessibilidade.** Botões e campos são elementos reais, têm nome para leitores de tela e funcionam pelo teclado
(`Tab` para navegar e `Espaço` para marcar uma atividade).

**Variáveis CSS.** As cores ficam em `:root`. No anel de progresso, o JavaScript muda apenas a variável
`--progresso` e o `conic-gradient` desenha o resto.

## Como personalizar

### Sua viagem (`js/dados.js`)

```js
const VIAGEM = {
  titulo: 'Final de semana em Florianópolis',
  cidade: 'Florianópolis, SC',
  inicio: '2025-03-14',
  fim: '2025-03-16',
  diaInicial: '2025-03-15',
  capa: '',
};
```

As abas, o período e os totais são calculados a partir de `inicio` e `fim`.
Se a viagem passar de um mês para outro, os rótulos continuam certos.

**Ao mudar as datas,** atualize também o campo `dia` das atividades em `ATIVIDADES_EXEMPLO`.
Para começar com o roteiro vazio, deixe a lista assim: `const ATIVIDADES_EXEMPLO = [];`

O ano das datas de exemplo é 2025 porque nele o dia 14 de março é uma sexta-feira.

### Foto na capa

Crie a pasta `img`, coloque sua foto nela e escreva o caminho em `capa`:

```js
capa: 'img/capa.jpg',
```

Use uma foto sua ou uma com licença livre.

### Categorias e cores

Para criar uma categoria, adicione uma linha em `CATEGORIAS`:

```js
compras: { nome: 'Compras', cor: '#FDE047' },
```

Para mudar a cor principal do site, altere `--destaque` no início de `css/style.css`.

### Mudei os exemplos e nada aconteceu

Depois da primeira mudança feita na página, o navegador passa a usar a lista salva, e não a de `ATIVIDADES_EXEMPLO`.
Para voltar aos exemplos, abra o console (`F12`) e rode, trocando as datas pelas de `inicio` e `fim`:

```js
localStorage.removeItem('roteiro-viagem:2025-03-14:2025-03-16'); location.reload();
```

## Publicar na internet

Com o GitHub Pages, de graça (o repositório precisa ser público):

1. No repositório, abra **Settings > Pages**.
2. Em **Source**, escolha **Deploy from a branch**.
3. Selecione **main** e **/ (root)** e clique em **Save**.

Em alguns minutos o site deve abrir em `https://caiofelipe04.github.io/Roteiro-de-Viagem/`.

## O que mudou em relação à primeira versão

**Visual**

- Capa com título, período e anel de progresso.
- Abas por dia no lugar de uma lista solta.
- Linha do tempo com categorias coloridas.
- Formulário na lateral, que desce para baixo da lista no celular.

**Correções**

- A marcação de "concluída" se perdia ao adicionar outra atividade.
- A data aparecia duas vezes em telas grandes.
- A fonte Inter não era aplicada por um erro no `font-family`.
- A lista de dias tinha datas repetidas e fora de ordem.
- O aviso de horário ocupado usava `alert`; agora aparece dentro do formulário.

**Código**

- Arquivos organizados em `css/` e `js/`.
- A biblioteca Day.js foi removida; as datas usam só JavaScript.
- As atividades agora são salvas no navegador.

A primeira versão continua disponível no histórico do Git (commit `de5f2a7`).

## Limitações e próximos passos

**Limitações atuais**

- Os dados ficam só no navegador; não passam de um aparelho para outro.
- É uma viagem por vez, e título e datas são alterados no código.
- O compartilhamento envia o texto do roteiro, não um link.

**Ideias para evoluir** (do mais fácil ao mais difícil)

- [ ] Editar uma atividade já criada
- [ ] Filtrar por categoria
- [ ] Mudar título e datas pela própria tela
- [ ] Exportar e importar o roteiro em um arquivo `.json`
- [ ] Ter mais de uma viagem
- [ ] Funcionar sem internet (PWA)

## Licença

[MIT](LICENSE) © Caio Felipe Freitas Silva
