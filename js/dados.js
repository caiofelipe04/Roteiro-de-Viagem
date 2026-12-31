// =========================================================
// Dados da viagem.
// Para montar o seu próprio roteiro, edite este arquivo.
// =========================================================

const VIAGEM = {
  titulo: 'Final de semana em Florianópolis',
  cidade: 'Florianópolis, SC',
  inicio: '2025-03-14',     // primeiro dia (ano-mês-dia)
  fim: '2025-03-16',        // último dia
  diaInicial: '2025-03-15', // dia que abre selecionado
  capa: '',                 // foto da capa, ex.: 'img/capa.jpg' (vazio = fundo verde)
};

const CATEGORIAS = {
  passeio:    { nome: 'Passeio',    cor: '#7DD3FC' },
  comida:     { nome: 'Comida',     cor: '#F5A35C' },
  praia:      { nome: 'Praia',      cor: '#5EEAD4' },
  transporte: { nome: 'Transporte', cor: '#C4B5FD' },
  hospedagem: { nome: 'Hospedagem', cor: '#F0ABFC' },
};

// Atividades de exemplo, usadas na primeira visita
const ATIVIDADES_EXEMPLO = [
  { id: 'ex01', dia: '2025-03-14', hora: '14:00', categoria: 'transporte', nome: 'Chegada no aeroporto', local: 'Aeroporto Hercílio Luz', concluida: true },
  { id: 'ex02', dia: '2025-03-14', hora: '16:00', categoria: 'hospedagem', nome: 'Check-in na pousada', local: 'Pousada Vista Mar', concluida: true },
  { id: 'ex03', dia: '2025-03-14', hora: '18:00', categoria: 'passeio', nome: 'Pôr do sol à beira-mar', local: 'Santo Antônio de Lisboa', concluida: false },
  { id: 'ex04', dia: '2025-03-14', hora: '20:30', categoria: 'comida', nome: 'Jantar na Lagoa', local: 'Lagoa da Conceição', concluida: false },

  { id: 'ex05', dia: '2025-03-15', hora: '08:00', categoria: 'comida', nome: 'Café da manhã na pousada', local: 'Pousada Vista Mar', concluida: true },
  { id: 'ex06', dia: '2025-03-15', hora: '09:30', categoria: 'passeio', nome: 'Trilha até a Lagoinha do Leste', local: 'Levar protetor solar e água', concluida: true },
  { id: 'ex07', dia: '2025-03-15', hora: '13:00', categoria: 'comida', nome: 'Almoço na Barraca do Pirata', local: 'Praia Mole', concluida: false },
  { id: 'ex08', dia: '2025-03-15', hora: '16:00', categoria: 'praia', nome: 'Aula de stand-up paddle', local: 'Lagoa da Conceição', concluida: false },
  { id: 'ex09', dia: '2025-03-15', hora: '20:00', categoria: 'comida', nome: 'Jantar com show ao vivo', local: 'Centro histórico', concluida: false },

  { id: 'ex10', dia: '2025-03-16', hora: '09:00', categoria: 'praia', nome: 'Manhã na Praia da Joaquina', local: 'Dunas da Joaquina', concluida: false },
  { id: 'ex11', dia: '2025-03-16', hora: '12:30', categoria: 'comida', nome: 'Almoço na Costa da Lagoa', local: 'Ir de barco pela lagoa', concluida: false },
  { id: 'ex12', dia: '2025-03-16', hora: '17:00', categoria: 'transporte', nome: 'Voo de volta', local: 'Aeroporto Hercílio Luz', concluida: false },
];
