<div align="center">

# Roteiro de Viagem

**Planejador de viagens pelo Brasil, com o roteiro dia a dia e acompanhamento do progresso.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Sem frameworks](https://img.shields.io/badge/sem-frameworks-BEF264)
![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)

<img src="docs/demo.gif" alt="Demonstração: concluir, trocar de dia, adicionar uma atividade e mudar a cidade" width="100%">

</div>

## Sobre o projeto

O Roteiro de Viagem reúne em uma única tela tudo o que se pretende fazer em uma viagem: o que, quando e onde.
O usuário escolhe a cidade e as datas, monta a programação de cada dia e marca o que já foi feito.

O projeto nasceu na **NLW** e foi depois redesenhado e ampliado, com nova interface, correção de falhas e
código reorganizado. Usa apenas HTML, CSS e JavaScript, sem frameworks, bibliotecas ou etapa de build.

## Telas

### Visão geral

![Tela principal com a capa da viagem, a linha do tempo, o formulário e o progresso](docs/tela.jpg)

### Foto do destino

![Capa com a foto de Santos, no litoral de São Paulo](docs/foto-da-cidade.jpg)

<sub>Foto de Santos carregada pela aplicação a partir da Wikipédia (Wikimedia Commons).</sub>

### Cidade e datas

Busca entre os 5.571 municípios brasileiros, com sugestões durante a digitação.

![Janela Editar viagem com sugestões de cidades](docs/editar-viagem.jpg)

### No celular

<p align="center">
  <img src="docs/celular-roteiro.jpg" alt="Roteiro no celular" width="270">
  &nbsp;&nbsp;
  <img src="docs/celular-formulario.jpg" alt="Formulário no celular" width="270">
</p>

## Funcionalidades

- **Viagem personalizável:** nome, cidade e período de 1 a 30 dias.
- **Foto do destino:** obtida da Wikipédia conforme a cidade escolhida. Quando não há imagem adequada, a capa usa o fundo padrão.
- **Roteiro por dia:** linha do tempo em ordem de horário, com categorias identificadas por cor.
- **Gestão das atividades:** adicionar, concluir e remover, com opção de desfazer e aviso de horário ocupado.
- **Progresso:** percentual da viagem e de cada dia.
- **Compartilhamento:** menu nativo do aparelho ou cópia do roteiro em texto.
- **Dados persistentes:** o roteiro continua salvo no navegador.
- **Layout responsivo:** adaptado a computador e celular.

## Tecnologias

| Tecnologia | Uso no projeto |
| --- | --- |
| HTML5 | Estrutura semântica, `<template>`, `<dialog>` e ícones em SVG |
| CSS3 | Variáveis, Flexbox, `conic-gradient` e media queries |
| JavaScript | Manipulação do DOM, `fetch`, `async`/`await` e `localStorage` |
| API da Wikipédia | Foto da cidade |

## Destaques técnicos

| Desafio | Solução |
| --- | --- |
| Evitar execução de código digitado pelo usuário (XSS) | O texto é inserido com `textContent` |
| Datas voltando um dia por causa do fuso horário | A data é montada com ano, mês e dia separados |
| Cidades com o mesmo nome de outras coisas | A página da Wikipédia só é aceita se for do município no estado certo |
| Imagem principal que é bandeira ou mapa | Busca outra foto entre as imagens da página |
| Trocas rápidas de cidade mostrando a foto errada | Respostas antigas são descartadas |
| Mudar as datas sem perder o planejamento | As atividades acompanham a nova data de início |
| Eventos em itens criados depois do carregamento | Delegação de eventos na lista |
| Dados salvos corrompidos | Leitura protegida e validação de cada registro |
| Busca de cidade sem depender de acentos | Texto normalizado antes da comparação |

## Como executar

Não há dependências para instalar.

```bash
git clone https://github.com/caiofreitas-lab/Roteiro-de-Viagem.git
cd Roteiro-de-Viagem
```

Abra o arquivo `index.html` no navegador.

## Estrutura

```
├── index.html       estrutura da página
├── css/style.css    estilos e responsividade
├── js/
│   ├── app.js       regras e interface
│   ├── foto.js      foto da cidade
│   ├── dados.js     viagem inicial e categorias
│   └── cidades.js   municípios do Brasil
└── docs/            imagens deste README
```

## Próximos passos

- [ ] Editar uma atividade já criada
- [ ] Filtrar por categoria
- [ ] Exportar e importar o roteiro
- [ ] Gerenciar várias viagens
- [ ] Funcionar sem internet (PWA)

## Créditos

- Lista de municípios: [brazilian-utils](https://github.com/brazilian-utils/javascript) (MIT).
- Fotos das cidades: Wikipédia e Wikimedia Commons, com link para autor e licença na própria capa.
- Redesenho desenvolvido com apoio de IA (Claude).

## Autor

**Caio Felipe Freitas Silva**

[LinkedIn](https://www.linkedin.com/in/caiofreitas-lab) · [GitHub](https://github.com/caiofreitas-lab)

Distribuído sob a licença [MIT](LICENSE).
