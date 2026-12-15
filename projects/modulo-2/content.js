import {deepFreeze} from '../../assets/js/core/freeze.js';
import {text as t} from './source-content.js';
import {comic} from './comic.js';

const reading = (heading, ...paragraphs) => ({type: 'narrative', heading, paragraphs});
const note = (label, ...paragraphs) => ({type: 'knowledgeNote', label, paragraphs});
const law = (label, ...statements) => ({type: 'regulatoryNotice', label, statements});
const attention = (...paragraphs) => ({type: 'attentionNotice', label: 'Atenção', paragraphs});
const table = (heading, headers, rows, caption = '', options = {}) => ({type: 'sourceTable', heading, headers, rows, caption, ...options});
const quiz = (question, answer, feedback, options = {}) => ({type: 'sourceQuiz', heading: 'Atividade rápida · Verdadeiro ou falso', question, options: ['Verdadeiro', 'Falso'], answer, feedback: [feedback], ...options});
const video = (eyebrow, title, byline, description, sourceUrl, embedUrl) => ({type: 'studyVideo', eyebrow, title, byline, description, sourceUrl, embedUrl});
const topics = {
  1: 'Formatos de oferta, vedações e infraestrutura',
  2: 'Docência, mediação, tutoria e avaliação'
};
const page = (id, unit, title, navTitle, sourcePages, blocks, topic = '') => ({id: String(id).padStart(2, '0'), label: navTitle, navTitle, unit: unit ? `MÓDULO 2 · UNIDADE ${unit}` : 'MÓDULO 2', topic: topics[unit] || topic, title, sourcePages, blocks});

export const courseModule = deepFreeze({
  id: '02',
  status: 'published',
  cardTitle: 'Regulação da EaD e o Novo Marco Regulatório',
  title: 'Regulação da EaD e o Novo Marco Regulatório',
  banner: 'assets/images/banner-modulo-02.webp',
  bannerPosition: 'center',
  pages: [
    page(1, 0, 'Boas-vindas e percurso do módulo', 'Boas-vindas e percurso', [1], [
      {type: 'studyConversation', heading: 'Conversa de equipe', messages: [
        {character: 'davi', text: t(1, 3, 4)},
        {character: 'marina', text: t(1, 6)},
        {character: 'helena', text: t(1, 8, 9)}
      ]},
      video(t(1, 13), t(1, 14), 'EduPlay RNP', '',
        'https://eduplay.rnp.br/app/video/465299', 'https://eduplay.rnp.br/app/video/embed/465299')
    ], t(1, 17)),
    page(2, 1, t(2, 0), 'Apresentação e objetivos', [2, 3], [
      reading(t(2, 1), t(2, 2, 7), t(2, 8, 12)),
      law(t(2, 13), t(2, 14, 16)),
      reading('Áreas e exigências formativas', t(2, 17, 22)),
      law(t(2, 23), t(2, 24, 26)),
      reading('Condições para a presencialidade', t(3, 0, 2)),
      note(t(3, 3), t(3, 4, 5)),
      reading(t(3, 6), t(3, 7, 10)),
      reading(t(3, 11), t(3, 12)),
      {type: 'sourceList', heading: 'Ao final desta unidade', items: [t(3, 13, 14), t(3, 15, 16), t(3, 17, 18), t(3, 19, 20), t(3, 21, 22)]}
    ]),
    page(3, 1, 'Qual é o formato certo para este curso?', 'Situação-problema e reflexão', [3, 4, 5], [
      reading(t(3, 23), t(3, 24, 27), t(4, 0, 3), t(4, 4, 9)),
      attention(t(4, 11, 13)),
      {type: 'studyHints', heading: 'Para refletir · clique para ver a dica', items: [
        {question: t(4, 15), hint: t(4, 16)},
        {question: t(4, 17), hint: t(4, 18)},
        {question: t(4, 19, 20), hint: t(4, 21)},
        {question: t(4, 22), hint: t(4, 23)},
        {question: t(5, 0, 1), hint: t(5, 2)}
      ]}
    ]),
    page(4, 1, t(6, 0, 1), 'Os três formatos de oferta', [6], [
      reading('A definição e a organização do curso', t(6, 13, 19), t(6, 20, 24)),
      note('O tratamento da Medicina', t(6, 25, 27)),
      video(t(6, 5), t(6, 6, 7), t(6, 8), '',
        'https://www.youtube.com/watch?v=qWrsbm9x7sw', 'https://www.youtube-nocookie.com/embed/qWrsbm9x7sw'),
      video(t(6, 10), t(6, 11), t(6, 12), '',
        'https://www.youtube.com/watch?v=d3NyHyuyEXc', 'https://www.youtube-nocookie.com/embed/d3NyHyuyEXc')
    ]),
    page(5, 1, 'Percentuais mínimos de presencialidade', 'Compare os percentuais', [7, 8], [
      reading('Uma combinação de atividades', t(7, 0, 2)),
      note(t(7, 3), t(7, 4, 6)),
      {type: 'sourceList', heading: 'O que exige cada formato', items: [t(7, 7, 8), t(7, 9, 10), t(7, 11, 12)]},
      {type: 'dataFocus', label: t(7, 13), paragraphs: [t(7, 14, 16)]},
      reading('Presencialidade e mediação em tempo real', t(7, 17, 18)),
      reading(t(7, 19), t(7, 20, 21)),
      table(t(7, 22), [t(8, 0), t(8, 1, 2), t(8, 3)], [
        [t(8, 4), t(8, 5), t(8, 6, 7)],
        [t(8, 8, 9), t(8, 10), t(8, 11, 12)],
        [t(8, 13), t(8, 14), t(8, 15, 16)]
      ], '', {bars: [70, 30, 10]})
    ]),
    page(6, 1, t(9, 0), 'Vedações por área', [9, 10], [
      reading('A natureza formativa de cada profissão', t(9, 2, 5), t(9, 6, 10), t(9, 11, 13)),
      law(t(9, 14), t(9, 15, 17)),
      reading('Áreas vedadas e licenciaturas', t(9, 18, 20), t(9, 21, 24)),
      attention(t(10, 0, 3)),
      quiz(t(10, 5, 7), 0, t(10, 9, 10)),
      quiz(t(10, 12, 13), 1, t(10, 15, 17))
    ]),
    page(7, 1, t(11, 0), 'Infraestrutura da sede e do polo', [11, 12], [
      reading('Uma extensão acadêmica da instituição', t(11, 8, 13), t(11, 14, 18), t(11, 19, 21)),
      reading('A sede da instituição', t(11, 22, 24)),
      law(t(11, 25), t(11, 26, 28)),
      reading('O Polo EaD', t(12, 0, 3)),
      law(t(12, 4), t(12, 5, 6)),
      reading('O compartilhamento entre instituições', t(12, 7, 8)),
      attention(t(12, 10, 12)),
      video(t(11, 3), t(11, 4, 5), t(11, 6), t(11, 7),
        'https://www.youtube.com/watch?v=iMEWPD8DrWQ', 'https://www.youtube-nocookie.com/embed/iMEWPD8DrWQ'),
      quiz(t(12, 14, 15), 1, t(12, 17, 18))
    ]),
    page(8, 1, t(13, 0), 'Retomada · formatos e infraestrutura', [13, 14], [
      note(t(13, 2), t(13, 3, 5)),
      quiz(t(13, 7, 8), 2, t(13, 20, 22), {heading: t(13, 6), options: [t(13, 9, 10), t(13, 11, 12), t(13, 13, 16), t(13, 17, 18)], extraFeedback: t(13, 23, 25)}),
      {type: 'studyChecklist', heading: t(14, 0), items: [
        {title: 'Formatos de oferta', text: t(14, 1, 2)},
        {title: 'Percentuais de presencialidade', text: t(14, 3, 5)},
        {title: 'Oferta exclusivamente presencial', text: t(14, 6, 7)},
        {title: 'Vedações à oferta a distância', text: t(14, 8, 9)},
        {title: 'Infraestrutura da sede', text: t(14, 10, 12)},
        {title: 'Infraestrutura do Polo EaD', text: t(14, 13, 15)}
      ]}
    ]),
    page(9, 1, 'HQ do módulo', 'HQ · O formato certo para o curso', [14, 15, 16], [comic]),
    page(10, 2, t(17, 1, 2), 'Apresentação · equipe e avaliação', [17, 18], [
      reading(t(17, 3), t(17, 4, 9)),
      note(t(17, 10), t(17, 11, 13)),
      reading('Uma divisão de responsabilidades', t(17, 14, 17), t(17, 18, 22)),
      law(t(17, 23), t(18, 0, 2)),
      reading('O que vamos conhecer', t(18, 3, 6)),
      reading(t(18, 7), t(18, 8, 11)),
      reading(t(18, 12), t(18, 13)),
      {type: 'sourceList', heading: 'Ao final desta unidade', items: [t(18, 14, 15), t(18, 16, 17), t(18, 18, 19), t(18, 20, 22), t(18, 23, 24)]}
    ]),
    page(11, 2, 'Quem responde pelo quê na equipe do curso?', 'Situação-problema e reflexão', [18, 19, 20], [
      reading(t(18, 26), t(18, 27, 29), t(19, 0, 3), t(19, 4, 11)),
      attention(t(19, 13, 15)),
      {type: 'studyHints', heading: 'Para refletir · clique para ver a dica', items: [
        {question: t(19, 17), hint: t(19, 18)},
        {question: t(19, 19, 20), hint: t(19, 21)},
        {question: t(19, 22), hint: t(19, 23)},
        {question: t(19, 24, 25), hint: t(19, 26)},
        {question: t(20, 0, 1), hint: t(20, 2)}
      ]}
    ]),
    page(12, 2, t(21, 0, 1), 'O corpo docente', [21, 22], [
      reading('Uma equipe com atribuições próprias', t(21, 3, 8), t(21, 9, 12), t(21, 13, 16), t(21, 17, 20)),
      law(t(21, 21), t(21, 22, 23)),
      reading('O coordenador de curso', t(21, 24, 26)),
      reading('O professor regente', t(22, 0, 3)),
      {type: 'dataFocus', label: t(22, 4), paragraphs: [t(22, 5, 7)]},
      reading('O professor conteudista e o registro no Censo', t(22, 8, 11)),
      quiz(t(22, 13, 14), 0, t(22, 16, 18))
    ]),
    page(13, 2, t(23, 0, 1), 'Mediação e tutoria', [23, 24], [
      reading('A distinção na prática', t(23, 3, 8), t(23, 9, 12)),
      reading('A mediação pedagógica', t(23, 13, 16)),
      law(t(23, 17), t(23, 18, 20)),
      reading('A articulação com o corpo docente', t(23, 21, 23)),
      reading('A tutoria', t(23, 24, 28)),
      law(t(24, 0), t(24, 1, 2)),
      reading('Apoiar e encaminhar demandas', t(24, 3, 7)),
      note(t(24, 8), t(24, 9, 11))
    ]),
    page(14, 2, 'Mediador e tutor: compare as atribuições', 'Quadro · mediador e tutor', [24, 25, 26], [
      reading(t(24, 12), t(24, 13)),
      table('As funções lado a lado', [t(25, 0), t(25, 1)], [
        [t(25, 2, 4), t(25, 5, 6)],
        [t(25, 7, 9), t(25, 10, 12)],
        [t(25, 13, 15), t(25, 16, 18)],
        [t(25, 19, 20), t(25, 21, 23)],
        [t(25, 24, 26), t(25, 27, 29)],
        [t(25, 30, 33), t(25, 34, 35)],
        [t(25, 36, 38), t(25, 39, 41)]
      ], t(25, 42, 45), {variant: 'comparison'}),
      attention(t(26, 0, 3)),
      quiz(t(26, 5, 6), 1, t(26, 8, 11))
    ]),
    page(15, 2, t(27, 0, 1), 'Avaliação e frequência', [27, 28], [
      reading('Um princípio na regulação da EaD', t(27, 3, 8), t(27, 9, 12), t(27, 13, 15)),
      reading('As exigências de presencialidade', t(27, 16, 18)),
      law(t(27, 19), t(27, 20, 22)),
      reading('Composição da nota e identificação', t(27, 23, 26)),
      {type: 'dataFocus', label: t(27, 27), paragraphs: [t(28, 0, 1)]},
      reading('Cinco pontos para o planejamento', t(28, 2, 6)),
      note(t(28, 7), t(28, 8, 11)),
      reading('O controle de frequência', t(28, 12, 15)),
      law(t(28, 16), t(28, 17, 19)),
      quiz(t(28, 21, 22), 1, t(28, 24, 26))
    ]),
    page(16, 2, t(29, 0), 'Retomada · equipe e avaliação', [29, 30], [
      note(t(29, 2), t(29, 3, 6)),
      quiz(t(29, 8, 9), 2, t(30, 1, 5), {heading: t(29, 7), options: [t(29, 10, 11), t(29, 12, 13), t(29, 14, 17), t(29, 18, 20)], extraFeedback: t(30, 6, 9)}),
      {type: 'studyChecklist', heading: t(30, 10), items: [
        {title: 'Corpo docente', text: t(30, 11, 12)},
        {title: 'Atividades síncronas mediadas', text: t(30, 13, 14)},
        {title: 'Formação do mediador', text: t(30, 15, 16)},
        {title: 'Limite de estudantes', text: t(30, 17, 18)},
        {title: 'Atribuições do tutor', text: t(30, 19, 20)},
        {title: 'Censo da Educação Superior', text: t(30, 21, 22)},
        {title: 'Avaliação da aprendizagem', text: t(30, 23, 25)},
        {title: 'Controle de frequência', text: t(30, 26)}
      ]}
    ]),
    page(17, 0, t(31, 10), 'Webinars · regulamentação e transição', [31], [
      reading('Registre suas observações', t(31, 11, 12)),
      video(t(31, 14), t(31, 15, 16), t(31, 17), '',
        'https://www.youtube.com/watch?v=BMj_MvUtxIA', 'https://www.youtube-nocookie.com/embed/BMj_MvUtxIA'),
      video(t(31, 19), t(31, 20, 21), t(31, 22), '',
        'https://www.youtube.com/watch?v=9ZO07710wy4', 'https://www.youtube-nocookie.com/embed/9ZO07710wy4')
    ]),
    page(18, 0, 'Referências', 'Referências', [30, 31, 32, 33], [
      {type: 'sourceReferences', heading: 'Referências', items: [
        t(32, 2, 4), t(32, 5, 7), t(32, 8, 9), t(32, 10, 11), t(32, 12, 14), t(32, 15, 16),
        t(32, 17, 18), t(32, 19, 21), t(32, 22, 24), t(32, 25, 27),
        t(31, 0, 2), t(31, 3, 6), t(31, 7, 9), t(33, 0, 2)
      ]}
    ])
  ]
});
