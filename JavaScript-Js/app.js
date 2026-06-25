const atividade = {
  nome: "Almoco",
  data: new Date("2024-08-07 10:00"),
  finalizada: true,
}

//const atividades = [
  //atividade,
 // {
   // nome: "Academia em grupo",
    //data: new Date("2024-09-09 12:00"),
    //finalizada: true,
  //},
  //{
    nome: "Sessão de Games",
    data: new Date("2024-09-06 13:00"),
    finalizada: true,
  },
]

const CriarItemDeAtividade = function (atividade) {
  let input = '<input type="checkbox"'

  if (atividade.finalizada) {
    input += "checked"
  } else {
    input += ">"
  }

  return `
    <div>
    ${input}
    <span>${atividade.nome}</span>
    <time>${atividade.data}</time>
    </div>`
}

atividades=[]

const AtualizarListaDeAtividades= function(){
  const section = document.querySelector("section")

  if(atividades.length == 0){
    section.innerHTML= `<p>Nenhuma atividade cadastrada</p>`
    
  }

  for (let atividade of atividades) 
  {
    section.innerHTML += CriarItemDeAtividade(atividade)
  }
}
CriarItemDeAtividade()