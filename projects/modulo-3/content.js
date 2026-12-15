import {deepFreeze} from '../../assets/js/core/freeze.js';
import {text as t} from './source-content.js';
import {comic} from './comic.js';

const reading = (heading, ...paragraphs) => ({type: 'narrative', heading, paragraphs});
const note = (label, ...paragraphs) => ({type: 'knowledgeNote', label, paragraphs});
const attention = (...paragraphs) => ({type: 'attentionNotice', label: 'Atenção', paragraphs});
const quiz = (question, answer, feedback, options = {}) => ({type: 'sourceQuiz', heading: 'Atividade rápida', question, options: ['Verdadeiro', 'Falso'], answer, feedback: [feedback], ...options});
const answer = (question, ...feedback) => ({type: 'studyAnswer', heading: 'Atividade rápida', question, feedback});
const video = (eyebrow, title, byline, sourceUrl, embedUrl) => ({type: 'studyVideo', eyebrow, title, byline, description: '', sourceUrl, embedUrl});
const topics = {1: 'Os núcleos formativos das licenciaturas', 2: 'Adequação dos PPCs e papel do tutor'};
const page = (id, unit, title, navTitle, sourcePages, blocks) => ({id: String(id).padStart(2, '0'), label: navTitle, navTitle, unit: unit ? `MÓDULO 3 · UNIDADE ${unit}` : 'MÓDULO 3', topic: topics[unit] || '', title, sourcePages, blocks});

export const courseModule = deepFreeze({
  id: '03', status: 'published',
  cardTitle: 'Licenciaturas e a Atuação do Tutor no Novo Marco Regulatório',
  title: 'Licenciaturas e a Atuação do Tutor no Novo Marco Regulatório',
  banner: 'assets/images/banner-modulo-03.webp', bannerPosition: 'center',
  pages: [
    page(1, 0, 'Boas-vindas e percurso do módulo', 'Boas-vindas e percurso', [1], [
      {type: 'studyConversation', heading: 'Conversa de equipe', messages: [
        {character: 'davi', text: t(1, 4)}, {character: 'helena', text: t(1, 6, 7)},
        {character: 'marina', text: t(1, 9)}, {character: 'helena', text: t(1, 11)}
      ]},
      video(t(1, 13), t(1, 14), 'SPREAD/UFPE', 'https://eduplay.rnp.br/app/video/465302', 'https://eduplay.rnp.br/app/video/embed/465302')
    ]),
    page(2, 1, t(2, 0), 'A Resolução CNE/CP nº 4/2024', [2, 3], [
      reading(t(2, 1, 2), t(2, 3, 9), t(2, 10, 16), t(2, 17, 21), t(2, 22, 26), t(3, 0, 3), t(3, 4, 7)),
      note(t(3, 8), t(3, 9, 11)),
      reading(t(3, 13), t(3, 14, 17)),
      reading(t(3, 18), t(3, 19)),
      {type: 'sourceList', heading: 'Ao final desta unidade', items: [t(3, 20, 21), t(3, 22, 23), t(3, 24, 25), t(3, 26, 27), `${t(3, 28, 29)} ${t(4, 0)}`]}
    ]),
    page(3, 1, t(5, 0, 1), 'Os quatro núcleos formativos', [4, 5, 6], [
      reading('Que carga horária pode mesmo ser cumprida a distância?', t(5, 4, 9), t(5, 10, 14), t(5, 15, 17)),
      {type: 'sourceTable', heading: t(5, 18), headers: [t(6, 0), t(6, 1, 2), t(6, 3)], rows: [
        [t(6, 4), t(6, 5), t(6, 6, 7)], [t(6, 8, 9), t(6, 10), t(6, 11, 12)],
        [t(6, 13, 14), t(6, 15), t(6, 16)], [t(6, 17, 18), t(6, 19), t(6, 20)]
      ]},
      quiz(t(6, 22, 24), 1, `${t(6, 26)} ${t(6, 27, 29)}`)
    ]),
    page(4, 1, t(7, 0, 1), 'Extensão · Núcleo III', [7, 8], [
      reading('As ACEx na UFPE', t(7, 4, 7), t(7, 8, 12), t(7, 13, 15)),
      quiz(t(7, 17, 19), 1, `${t(7, 21)} ${t(7, 22, 24)}`, {options: [
        'A) Opção A: cumprir a extensão de forma autônoma, integralmente fora dos componentes curriculares obrigatórios.',
        'B) Opção B: integrar até 50% da carga horária de extensão a um componente curricular vinculado a projeto aprovado pela Proext.',
        'C) Substituir toda a carga horária de extensão pelo estágio curricular obrigatório, sem vínculo com projeto de extensão.',
        'D) Dispensar as atividades de extensão e contabilizar somente as aulas teóricas do curso.'
      ]})
    ]),
    page(5, 1, t(9, 0), 'Estágio · Núcleo IV', [9], [
      reading('Natureza formativa e imersão progressiva', t(9, 2, 5), t(9, 6, 10)),
      quiz(t(9, 12, 13), 1, `${t(9, 15)} ${t(9, 16, 17)}`)
    ]),
    page(6, 1, 'Retomada da situação-problema', 'Retomada · núcleos formativos', [9, 10], [
      quiz('Que carga horária pode mesmo ser cumprida a distância?', 2, `${t(10, 8).replace('Saiba mais! ', '')} ${t(10, 9, 13)}`, {
        heading: 'Retomada da situação-problema',
        options: [t(10, 0, 1).replace('Saiba mais! ', ''), t(10, 2, 3), t(10, 4, 5), t(10, 6, 7)], extraFeedback: t(10, 14, 17)
      })
    ]),
    page(7, 1, 'HQ do módulo', 'HQ · Um PPC que precisa ser reorganizado', [10, 11, 12], [comic]),
    page(8, 2, t(13, 0, 1), 'Adequação dos PPCs', [13], [
      reading('O Guia Orientador e os núcleos formativos', t(13, 4, 8), t(13, 9, 13)),
      note(t(13, 14), t(13, 15, 19))
    ]),
    page(9, 2, 'Um PPC que precisa ser reorganizado', 'Situação-problema e reflexão', [14, 15, 16], [
      reading(t(15, 18), t(15, 21, 24), t(16, 0, 4)),
      {type: 'studyHints', heading: 'Para refletir · clique para ver a dica', items: [
        {question: t(16, 5), hint: t(16, 6)}, {question: t(16, 7), hint: t(16, 8, 9)},
        {question: t(16, 10), hint: t(16, 11, 12)}, {question: t(16, 13, 14), hint: t(16, 15)},
        {question: t(16, 16, 17), hint: t(16, 18, 19)}
      ]}
    ]),
    page(10, 2, t(15, 0, 1), 'Vedação e transição', [15, 16, 17], [
      reading('A organização dos cursos e a transição', t(15, 4, 8), t(15, 9, 12)),
      note(t(15, 13), t(15, 14, 16)),
      reading(t(16, 21), t(16, 22, 25), t(16, 26, 30)),
      attention(t(17, 0, 4)),
      reading('O prazo de adequação', t(17, 5, 7)),
      quiz(t(17, 9, 10), 1, `${t(17, 12)} ${t(17, 13, 16)}`)
    ]),
    page(11, 2, t(18, 0), 'Checklist de 11 passos', [18, 19, 20], [
      reading(t(17, 24), t(18, 2, 6), t(18, 7, 11), t(18, 12, 15)),
      attention(t(18, 17, 20)),
      {type: 'studyChecklist', heading: t(18, 22), items: [
        {title: 'Passo 1', text: t(18, 23)}, {title: 'Passo 2', text: t(18, 24, 25)},
        {title: 'Passo 3', text: t(19, 0, 1)}, {title: 'Passo 4', text: t(19, 2)},
        {title: 'Passo 5', text: t(19, 3, 4)}, {title: 'Passo 6', text: t(19, 5)}
      ]},
      {type: 'studyChecklist', heading: t(19, 6), items: [
        {title: 'Passo 7', text: t(19, 7)}, {title: 'Passo 8', text: t(19, 8, 9)},
        {title: 'Passo 9', text: t(19, 10, 11)}, {title: 'Passo 10', text: t(19, 12, 13)},
        {title: 'Passo 11', text: t(19, 14)}
      ]},
      attention(t(19, 16, 20)),
      reading('Uma revisão coerente', t(19, 22, 24)),
      answer(t(19, 26, 27), t(20, 1), t(20, 2, 5))
    ]),
    page(12, 2, t(21, 0, 1), 'O papel do tutor', [21, 22], [
      reading(t(20, 13), t(21, 13, 17), t(21, 18, 21), t(21, 22, 26), t(22, 0, 4)),
      reading('Acompanhar e comunicar as mudanças', t(22, 5, 9), t(22, 10, 14), t(22, 15, 19)),
      video(t(21, 5), t(21, 6), t(21, 7), 'https://www.youtube.com/watch?v=6Lfijnipwfw', 'https://www.youtube-nocookie.com/embed/6Lfijnipwfw'),
      video(t(21, 9), t(21, 10, 11), t(21, 12), 'https://www.youtube.com/watch?v=UV8BoJVlXNk', 'https://www.youtube-nocookie.com/embed/UV8BoJVlXNk'),
      quiz(t(22, 21, 22), 1, `${t(22, 24)} ${t(22, 25, 27)}`)
    ]),
    page(13, 2, 'Retomada da situação-problema', 'Retomada · adequação do PPC', [22, 23], [
      quiz(t(23, 0, 2), 2, `${t(23, 13).replace('Saiba mais! ', '')} ${t(23, 14, 17)}`, {
        heading: 'Retomada da situação-problema',
        options: [t(23, 3, 4).replace('Saiba mais! ', ''), t(23, 5, 6), t(23, 7, 10), t(23, 11, 12)], extraFeedback: t(23, 18, 20)
      })
    ]),
    page(14, 2, 'Síntese e encerramento', 'Síntese e encerramento', [23, 24], [
      {type: 'studyChecklist', heading: t(23, 21), items: [
        {title: 'Licenciaturas a distância', text: t(23, 22, 23)}, {title: 'Situações institucionais', text: t(23, 24, 26)},
        {title: 'Direito de conclusão', text: t(23, 27, 28)}, {title: 'Adequação dos PPCs', text: t(23, 29, 31)},
        {title: 'Da oferta à avaliação', text: t(23, 32, 33)}, {title: 'Acompanhamento da tutoria', text: t(24, 0, 1)}
      ]},
      note(t(24, 2), t(24, 3, 5)),
      reading('Conclusão do módulo', t(24, 7, 8).replace('Saiba mais! ', ''))
    ]),
    page(15, 0, 'Referências', 'Referências', [6, 8, 9, 17, 20, 25], [
      {type: 'sourceReferences', heading: 'Referências', items: [
        t(25, 2, 4), t(25, 5, 7), t(25, 8, 11), t(25, 12, 13), t(25, 14, 15).replace(' (Conferir data de assinatura e de publicação no DOU.)', ''),
        t(25, 16, 17), t(25, 18, 20), t(25, 21, 23), t(25, 24, 26),
        t(6, 31, 32), t(8, 0, 1), t(9, 19, 21), t(17, 18, 19), t(17, 20, 21), t(20, 7, 8), t(20, 9, 10),
        'O Marco Regulatório dos cursos de graduação a distância.', 'Guia — Novo Marco Regulatório.',
        {label: t(3, 12), href: 'https://www.gov.br/mec/pt-br/cne/resolucoes-cp-2024'},
        {label: t(15, 17), href: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12456.htm'},
        {label: t(18, 21), href: 'https://www.in.gov.br/web/dou/-/portaria-mec-n-378-de-19-de-maio-de-2025-630395302'},
        {label: t(19, 21), href: 'https://www.in.gov.br/en/web/dou/-/portaria-mec-n-506-de-10-de-julho-de-2025-641610361'}
      ]}
    ])
  ]
});
