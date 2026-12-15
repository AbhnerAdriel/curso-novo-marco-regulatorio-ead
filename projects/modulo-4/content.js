import {deepFreeze} from '../../assets/js/core/freeze.js';
import {text as t} from './source-content.js';
import {comic} from './comic.js';

const reading = (heading, ...paragraphs) => ({type: 'narrative', heading, paragraphs});
const note = (label, ...paragraphs) => ({type: 'knowledgeNote', label, paragraphs});
const attention = (...paragraphs) => ({type: 'attentionNotice', label: 'Atenção', paragraphs});
const quiz = (question, answer, feedback, options = {}) => ({type: 'sourceQuiz', heading: 'Atividade rápida · Verdadeiro ou falso', question, options: ['Verdadeiro', 'Falso'], answer, feedback: [feedback], ...options});
const video = (eyebrow, title, byline, description, sourceUrl, embedUrl) => ({type: 'studyVideo', eyebrow, title, byline, description, sourceUrl, embedUrl});
const topics = {1: 'Quem faz o quê na equipe do curso', 2: 'Acompanhamento, avaliações e conformidade'};
const page = (id, unit, title, navTitle, sourcePages, blocks, topic = '') => ({id: String(id).padStart(2, '0'), label: navTitle, navTitle, unit: unit ? `MÓDULO 4 · UNIDADE ${unit}` : 'MÓDULO 4', topic: topics[unit] || topic, title, sourcePages, blocks});

export const courseModule = deepFreeze({
  id: '04', status: 'published',
  cardTitle: 'O Tutor da UAB diante do Novo Cenário',
  title: 'A tutoria na prática: papéis, acompanhamento e conformidade',
  banner: 'assets/images/banner-modulo-04.webp', bannerPosition: 'center',
  pages: [
    page(1, 0, 'Boas-vindas e percurso do módulo', 'Boas-vindas e percurso', [1], [
      {type: 'studyConversation', heading: 'Conversa de equipe', messages: [
        {character: 'marina', text: t(1, 4)}, {character: 'helena', text: t(1, 6, 7)}, {character: 'davi', text: t(1, 9)}
      ]},
      {type: 'sourceList', heading: t(1, 10), items: [t(1, 11, 12), t(1, 13, 14), t(1, 15, 16), t(1, 17)]},
      video(t(1, 22), t(1, 23), 'SPREAD/UFPE', '', 'https://eduplay.rnp.br/app/video/466776', 'https://eduplay.rnp.br/app/video/embed/466776')
    ], t(1, 26)),
    page(2, 1, t(2, 0), 'Papéis da equipe', [2, 3], [
      reading('Funções distintas e complementares', t(2, 1, 4)),
      {type: 'sourceTable', heading: 'Funções da equipe', headers: [t(2, 5), t(2, 6), t(2, 7, 8)], rows: [
        [t(2, 9, 10), t(2, 11, 12), t(2, 13)], [t(2, 14, 15), t(2, 16, 17), t(2, 18)],
        [t(2, 19, 20), t(2, 21), t(2, 22)], [t(2, 23, 24), t(2, 25, 26), t(2, 27)],
        [t(2, 28), t(2, 29), t(2, 30)]
      ], caption: 'Quadro 1 – Funções da equipe.'},
      reading('Clareza de papéis no cotidiano', t(2, 32, 35), t(2, 36, 39)),
      note('Conexão com a tutoria.', t(2, 40, 42).replace('Conexão com a tutoria. ', '')),
      attention(t(3, 1, 3))
    ]),
    page(3, 1, t(4, 0), 'Casos para decidir', [4, 5], [
      reading('Pense antes de conferir', t(4, 1, 2)),
      {type: 'studyHints', heading: 'Casos para decidir', items: [
        {question: `${t(4, 3)} — ${t(4, 4, 5)}`, hint: t(4, 6, 7)},
        {question: `${t(4, 8)} — ${t(4, 9)}`, hint: t(4, 10, 12)},
        {question: t(4, 13), hint: t(4, 14, 15)}
      ]},
      quiz(t(4, 17, 18), 1, t(5, 1, 2)),
      quiz(t(5, 4), 0, t(5, 6, 7)),
      note('Em resumo.', t(5, 19, 21).replace('Em resumo. ', ''))
    ]),
    page(4, 1, 'Vídeos · mediação e papéis', 'Vídeos · mediação e papéis', [5], [
      video(t(5, 9), t(5, 10), t(5, 11), '', 'https://www.youtube.com/watch?v=6Lfijnipwfw', 'https://www.youtube-nocookie.com/embed/6Lfijnipwfw'),
      video(t(5, 14), t(5, 15, 16), t(5, 17), '', 'https://www.youtube.com/watch?v=UV8BoJVlXNk', 'https://www.youtube-nocookie.com/embed/UV8BoJVlXNk')
    ]),
    page(5, 2, t(6, 0), 'Acompanhar o estudante', [6], [
      reading(t(6, 1), t(6, 2, 4)),
      {type: 'studyChecklist', heading: 'Cinco ações de acompanhamento', items: [
        {title: t(6, 6), text: t(6, 7)}, {title: t(6, 9), text: t(6, 10)}, {title: t(6, 12), text: t(6, 13)},
        {title: t(6, 15), text: t(6, 16, 17)}, {title: t(6, 19), text: t(6, 20)}
      ]},
      note('Conexão com a tutoria.', t(6, 21, 22).replace('Conexão com a tutoria. ', '')),
      reading('Leitura, escrita e acompanhamento contínuo', t(6, 23, 26))
    ]),
    page(6, 2, t(7, 0), 'Avaliações presenciais', [7], [
      reading('Avaliações presenciais', t(7, 12, 15)),
      {type: 'sourceList', heading: t(7, 2), items: [t(7, 3, 4), t(7, 5), t(7, 6, 7), t(7, 8)]},
      note('Na prática.', t(7, 9, 11).replace('Na prática. ', ''))
    ]),
    page(7, 2, t(7, 16), 'Frequência e atividades síncronas', [7, 8], [
      reading('As condições da atividade síncrona mediada', t(7, 17, 21), t(7, 22, 25), t(8, 0, 2)),
      quiz(t(8, 4, 5), 1, t(8, 7, 8)),
      video(t(8, 10), t(8, 11), t(8, 12), t(8, 13, 14), 'https://www.youtube.com/watch?v=Y2QJXXUbil8', 'https://www.youtube-nocookie.com/embed/Y2QJXXUbil8')
    ]),
    page(8, 2, t(9, 0), 'Checklist de conformidade', [9], [
      reading('O que a equipe deve acompanhar', t(9, 1, 4)),
      {type: 'studyChecklist', heading: 'Ações de conformidade', items: [
        {title: t(9, 6), text: t(9, 7, 8)}, {title: t(9, 10), text: t(9, 11, 12)},
        {title: t(9, 14), text: t(9, 15, 16)}, {title: t(9, 18), text: t(9, 19, 20)},
        {title: t(9, 22), text: t(9, 23, 25)}
      ]},
      {type: 'dataFocus', label: 'Dados em foco.', paragraphs: [t(9, 26, 27).replace('Dados em foco. ', '')]}
    ]),
    page(9, 2, 'Retomada da situação-problema', 'Retomada · atuação do tutor', [9, 10], [
      quiz(t(9, 29), 1, t(10, 2, 3), {
        heading: t(9, 28), options: [t(9, 30), t(9, 31), t(9, 32), t(10, 0)], extraFeedback: t(10, 4, 5)
      }),
      note('Em resumo.', t(10, 6, 7).replace('Em resumo. ', ''))
    ]),
    page(10, 2, 'HQ do módulo', 'HQ · Quem corrige a prova?', [10, 11, 12], [comic]),
    page(11, 0, 'Avaliação da Aprendizagem', 'Avaliação da Aprendizagem', [], [
      {type: 'finalAssessment', heading: 'Conclusão do curso', paragraphs: [
        'A avaliação final reúne os conhecimentos estudados ao longo dos quatro módulos e faz parte da conclusão do curso para certificação.',
        'Acesse a atividade para consultar as orientações e responder à avaliação no ambiente do curso.'
      ]}
    ]),
    page(12, 0, 'Referências', 'Referências', [2, 13], [
      {type: 'sourceReferences', heading: 'Referências', items: [
        t(13, 4, 6), t(13, 7, 8), t(13, 9, 11), t(13, 12, 14), t(13, 15, 16), t(13, 17, 18), t(13, 19, 21), t(13, 22, 24), t(2, 31)
      ]}
    ])
  ]
});
