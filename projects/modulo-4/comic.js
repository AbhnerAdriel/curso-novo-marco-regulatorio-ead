import {deepFreeze} from '../../assets/js/core/freeze.js';

export const comic = deepFreeze({
  type: 'comicStory',
  eyebrow: 'HQ · MÓDULO 4 · A TUTORIA NA PRÁTICA',
  heading: 'Quem corrige a prova?',
  originalImage: 'assets/images/modulo-4/imagem-pagina-11.png',
  originalAlt: 'HQ do Módulo 4: Marina aplica o decreto no polo ao receber um pedido de revisão de nota.',
  attribution: 'Personagens ilustrativos criados para o curso · UFPE/SPREAD.',
  panels: [
    {caption: 'No polo, uma mensagem chega à tutora.', characters: ['marina', 'davi'], messages: [
      {character: 'marina', text: 'Uma estudante pediu nova correção de uma questão discursiva. Posso corrigir?'},
      {character: 'davi', text: 'Boa pergunta. Vamos conferir o decreto.'}
    ]},
    {caption: 'Cada função no seu lugar.', characters: ['helena', 'marina'], messages: [
      {character: 'helena', text: 'Art. 21: tutor tem atribuições administrativas. Avaliar é com o professor regente.'},
      {character: 'marina', text: 'Então eu registro e encaminho!'}
    ], sign: ['Tutor: apoio', 'Mediador: mediação', 'Regente: avaliação']},
    {caption: 'Acompanhamento contínuo.', characters: ['marina', 'davi'], messages: [
      {character: 'marina', text: 'Também quero chamar a estudante que sumiu das atividades.'},
      {character: 'davi', text: 'Acompanhar é com você: contate cedo e oriente.'}
    ]},
    {caption: 'Frequência e turmas síncronas.', characters: ['helena', 'davi'], messages: [
      {character: 'helena', text: 'Nos encontros ao vivo: até 70 por docente ou mediador, com frequência individual.'},
      {character: 'davi', text: 'Já testamos o registro no AVA.'}
    ], sign: ['Até 70', '+ frequência', '+ tempo real']},
    {caption: 'Apoio às avaliações presenciais.', characters: ['marina', 'helena', 'davi'], messages: [
      {character: 'marina', text: 'Na prova presencial confiro sala, lista e identificação.'},
      {character: 'helena', text: 'E comunica ocorrências à coordenação.'}
    ], sign: ['Prova no polo', '≥ 1/3 discursivas']},
    {caption: 'Fim do curso · checklist em mãos.', characters: ['davi', 'helena', 'marina'], messages: [
      {character: 'helena', text: 'Prazo do art. 41: dois anos desde 20/05/2025.'},
      {character: 'marina', text: 'Equipe afinada, curso em dia!'}
    ]}
  ]
});
