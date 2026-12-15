import {deepFreeze} from '../../assets/js/core/freeze.js';

// Transcrição das seis cenas, conferida visualmente na imagem da fonte.
export const comic = deepFreeze({
  type: 'comicStory',
  eyebrow: 'HQ · MÓDULO 2 · REGULAÇÃO E NOVO MARCO',
  heading: 'Qual é o formato certo para este curso?',
  originalImage: 'assets/images/modulo-2/hq.png',
  originalAlt: 'HQ do Módulo 2: a equipe descobre que a licenciatura não pode migrar para 100% EaD.',
  attribution: 'Personagens ilustrativos criados para o curso · UFPE/SPREAD.',
  panels: [
    {
      caption: 'Revisão do PPC da licenciatura semipresencial.',
      characters: ['davi', 'marina'],
      messages: [
        {character: 'davi', text: 'Para reduzir custos, que tal ampliar a carga a distância? Talvez até 100% EaD.'},
        {character: 'marina', text: 'Parece simples, mas será que o decreto permite?'}
      ]
    },
    {
      caption: 'Os três formatos de oferta.',
      characters: ['helena', 'davi'],
      messages: [
        {character: 'helena', text: 'Art. 4º: três formatos de oferta: presencial, semipresencial e a distância.'},
        {character: 'davi', text: 'E cada um tem percentuais mínimos?'}
      ],
      sign: ['Art. 10: 70%', 'Art. 11: 30%+20%', 'Art. 12: 10%+10%']
    },
    {
      caption: 'Vedações por área do conhecimento.',
      characters: ['helena', 'marina'],
      messages: [
        {character: 'helena', text: 'Art. 9º veda a oferta a distância para licenciaturas.'},
        {character: 'marina', text: 'Então migrar para 100% EaD não é só reorganizar o PPC.'}
      ]
    },
    {
      caption: 'Papéis da equipe (arts. 18 a 21).',
      characters: ['davi', 'marina'],
      messages: [
        {character: 'davi', text: 'E quem faz o quê na equipe? Regente, conteudista, mediador, tutor...'},
        {character: 'marina', text: 'Tutor: apoio administrativo, art. 21. Mediação é do mediador e do corpo docente.'}
      ]
    },
    {
      caption: 'Avaliação e frequência (arts. 23 e 24).',
      characters: ['helena', 'marina'],
      messages: [
        {character: 'helena', text: 'Avaliação presencial, peso majoritário e ao menos 1/3 de questões discursivas.'},
        {character: 'marina', text: 'Tudo com controle de frequência.'}
      ],
      sign: ['Presencial', 'Peso majoritário', '≥ 1/3 discursivas']
    },
    {
      caption: 'Fim do Módulo 2 · Próximo: licenciaturas.',
      characters: ['davi', 'helena', 'marina'],
      messages: [
        {character: 'helena', text: 'E o Polo EaD precisa de infraestrutura mínima (art. 29), sem compartilhar com outra IES.'},
        {character: 'davi', text: 'Vamos revisar o PPC pelo formato semipresencial!'}
      ]
    }
  ]
});
