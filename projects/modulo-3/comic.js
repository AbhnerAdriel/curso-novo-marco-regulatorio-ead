import {deepFreeze} from '../../assets/js/core/freeze.js';

export const comic = deepFreeze({
  type: 'comicStory',
  eyebrow: 'HQ · MÓDULO 3 · LICENCIATURAS E ATUAÇÃO DO TUTOR',
  heading: 'Um PPC que precisa ser reorganizado',
  originalImage: 'assets/images/modulo-3/imagem-pagina-11.png',
  originalAlt: 'HQ do Módulo 3: o PPC da licenciatura precisa ser reorganizado.',
  attribution: 'Personagens ilustrativos criados para o curso · UFPE/SPREAD.',
  panels: [
    {caption: 'O PPC precisa ser reorganizado.', characters: ['davi', 'marina'], messages: [
      {character: 'davi', text: 'Nossa licenciatura é 100% a distância. E agora?'},
      {character: 'marina', text: 'Será que dá para cumprir os quatro núcleos só no ambiente virtual?'}
    ]},
    {caption: 'Os quatro núcleos formativos.', characters: ['helena', 'marina'], messages: [
      {character: 'helena', text: 'A Res. CNE/CP 4/2024 tem quatro núcleos: 880h, 1.600h, 320h e 400h.'},
      {character: 'marina', text: 'Total de 3.200 horas!'}
    ], sign: ['I 880h · II 1.600h', 'III 320h · IV 400h', 'Total 3.200h']},
    {caption: 'Regras de presencialidade.', characters: ['helena', 'davi'], messages: [
      {character: 'helena', text: 'Extensão e estágio são sempre presenciais. No Núcleo II, ao menos 880h presenciais em cursos EaD.'},
      {character: 'davi', text: 'Então 100% EaD está fora.'}
    ]},
    {caption: 'Situações de transição.', characters: ['davi', 'marina'], messages: [
      {character: 'davi', text: 'Quem entrou em 100% EaD perde o direito de concluir?'},
      {character: 'marina', text: 'Não: quem já está matriculado conclui no formato de ingresso; novas turmas, semipresencial.'}
    ]},
    {caption: 'Checklist de adequação do PPC.', characters: ['helena', 'marina', 'davi'], messages: [
      {character: 'helena', text: 'Siga o checklist de 11 passos: base normativa, currículo e operação.'},
      {character: 'davi', text: 'Marina, você acompanha com a coordenação.'}
    ], sign: ['11 PASSOS', 'normas · currículo', 'operação']},
    {caption: 'O papel do tutor na adequação.', characters: ['marina', 'helena'], messages: [
      {character: 'marina', text: 'Meu papel: apoio, organização de prazos e encaminhamento, sem assumir a mediação.'},
      {character: 'helena', text: 'Exato! Equipe afinada, curso melhor.'}
    ]}
  ]
});
