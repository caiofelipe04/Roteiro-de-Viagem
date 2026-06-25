const formatador = function(data)
{
 return {
   dia: {
     numerico: dayjs(data).format("DD"),
     semana: {
       curto: dayjs(data).format("ddd"),
       longo: dayjs(data).format("dddd"),
     },
   },
   mes:  dayjs(data).format("MMMM"),
   hora: dayjs(data).format('HH:mm'),
 }
}

 const atividade = {
   nome: "Almoco",
   data: new Date("2024-09-09 12:00"),
   finalizada: false
 }
let atividades = [
  atividade,
  {
     nome: "Academia em grupo",
    data: new Date("2024-09-09 12:00"),
    finalizada: true,
  },
  {
    nome: "Sessão de Games",
    data: new Date("2024-09-06 13:00"),
    finalizada: true,
  },
]
 atividades=[]


const CriarItemDeAtividade = function (atividade) 
{
  let input = '<input onchange="concluirAtividade(event)" value="${atividade.data}" type="checkbox"'

  if (atividade.finalizada) {
    input += "checked"
  } else {
    input += ">"
  }

  const formatar = formatador(atividade.data);

  return `
    <div class="card-bg"> 
    ${input}
    <div>
     <svg class="active" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7.50008 9.99999L9.16675 11.6667L12.5001 8.33332M18.3334 9.99999C18.3334 14.6024 14.6025 18.3333 10.0001 18.3333C5.39771 18.3333 1.66675 14.6024 1.66675 9.99999C1.66675 5.39762 5.39771 1.66666 10.0001 1.66666C14.6025 1.66666 18.3334 5.39762 18.3334 9.99999Z" stroke="#BEF264" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>

    <svg  class="inactive" width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8.41664 1.81833C9.46249 1.61593 10.5374 1.61593 11.5833 1.81833M11.5833 18.1817C10.5374 18.3841 9.46249 18.3841 8.41664 18.1817M14.6741 3.10083C15.5587 3.70019 16.3197 4.46406 16.9158 5.35083M1.8183 11.5833C1.6159 10.5375 1.6159 9.46252 1.8183 8.41667M16.8991 14.6742C16.2998 15.5587 15.5359 16.3198 14.6491 16.9158M18.1816 8.41667C18.384 9.46252 18.384 10.5375 18.1816 11.5833M3.1008 5.32583C3.70016 4.44128 4.46403 3.68023 5.3508 3.08417M5.3258 16.8992C4.44124 16.2998 3.6802 15.5359 3.08414 14.6492" stroke="#A1A1AA" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
</svg>

<span>${atividade.nome}</span>
</div>

    <time class="full">${formatar.dia.semana.longo}, dia ${formatar.dia.numerico} de ${formatar.mes} às ${formatar.hora}h</time>
    <time class"short">${formatar.dia.semana.curto}. ${formatar.dia.numerico} <br> ${formatar.mes} ${formatar.hora}</time>
    </div>`
}


const AtualizarListaDeAtividades = function() {
  const section = document.querySelector('section')
  section.innerHTML= ''

  if (atividades.length == 0) {
    section.innerHTML = `<p>Nenhuma atividade cadastrada</p>`
    return
  }

  for (let atividade of atividades) {
    section.innerHTML += CriarItemDeAtividade(atividade)
  }
}
AtualizarListaDeAtividades()

const salvarAtividade = function(event){
  event.preventDefault()
  const dadosdoformulario= new FormData(event.target)

    const nome = dadosdoformulario.get(`atividades`)
    const dia  = dadosdoformulario.get(`dia`)
    const hora = dadosdoformulario.get(`hora`)
    const data = new Date(`${dia} ${hora}`)

  const novatividade = {
   nome,
   data,
   finalizada: false
  } 

  const atividadeExiste = atividades.find((atv) =>{
     return atv.data.getTime() == novatividade.data.getTime()
  } )
  if(atividadeExiste){
    return alert('Dia/Hora não disponivel')
  }

  atividades.push(novatividade);
  AtualizarListaDeAtividades();
}

const CriarDiasDeSelecao = function()
{
 const dias = [
 "2024-02-28",
 "2024-09-28",
 "2024-02-27",
 "2024-06-28",
 "2024-02-28",
 ]

 let diasSelecao = ''

 for(let dia of dias){
   const formatar= formatador(dia)
   const diaFormatado=`
   ${formatar.dia.numerico}
   de ${formatar.mes}`

   diasSelecao +=`<option value="${dia}">${diaFormatado}</option>`
 }

 document.querySelector('select[name="dia"]').innerHTML = diasSelecao
}
CriarDiasDeSelecao()

const CriarHoraDeSelecao = function () {
  let HorasDisponiveis = ""

  for (let i = 6; i < 23; i++) {
    const horaFormatada = i < 10 ? `0${i}` : `${i}`
    HorasDisponiveis += `<option value="${horaFormatada}:00">${horaFormatada}:00</option>`
    HorasDisponiveis += `<option value="${horaFormatada}:30">${horaFormatada}:30</option>`
  }

  document.querySelector('select[name="hora"]').innerHTML = HorasDisponiveis
}
CriarHoraDeSelecao()

const concluirAtividade = (event) =>{
  const input = event.target
  const dataDesteInput = input.value

  const atividade = atividades.find((atividade) => {
    return atividade.data == dataDesteInput
  })
  if(!atividade) {
    return
  }
  atividade.finalizada = !atividade.finalizada
}