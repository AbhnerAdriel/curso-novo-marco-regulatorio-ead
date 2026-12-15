import {deepFreeze} from '../../assets/js/core/freeze.js';
import {text as t} from './source-content.js';
import {comic} from './comic.js';

const reading = (heading, ...paragraphs) => ({type: 'narrative', heading, paragraphs});
const note = (label, ...paragraphs) => ({type: 'knowledgeNote', label, paragraphs});
const law = (label, ...statements) => ({type: 'regulatoryNotice', label, statements});
const table = (heading, headers, rows, caption = '', options = {}) => ({type: 'sourceTable', heading, headers, rows, caption, ...options});
const quiz = (question, feedback, options = {}) => ({type: 'sourceQuiz', heading: 'Atividade rápida · Verdadeiro ou falso', question, options: ['Verdadeiro', 'Falso'], answer: 1, feedback: [feedback], ...options});
const conversation = messages => ({type: 'studyConversation', heading: 'Conversa de equipe', messages});
const video = (eyebrow, title, byline, description, sourceUrl, embedUrl) => ({type: 'studyVideo', eyebrow, title, byline, description, sourceUrl, embedUrl});
const topics = {
  1: 'Panorama da EaD e transição para o novo marco',
  2: 'Conceitos fundamentais da nova legislação',
  3: 'Formatos de oferta, vedações e transição'
};
const page = (id, unit, title, navTitle, sourcePages, blocks) => ({id: String(id).padStart(2, '0'), label: navTitle, navTitle, unit: unit ? `MÓDULO 1 · UNIDADE ${unit}` : 'MÓDULO 1', topic: topics[unit] || '', title, sourcePages, blocks});

export const courseModule = deepFreeze({
  id: '01',
  status: 'published',
  cardTitle: 'Fundamentos e evolução histórica da EaD',
  title: 'Fundamentos e Evolução Histórica da EaD',
  banner: 'assets/images/banner-modulo-01.webp',
  bannerPosition: 'center 54%',
  pages: [
    page(1, 0, 'Boas-vindas e percurso do módulo', 'Boas-vindas e percurso', [1, 2], [
      reading(t(1, 30), t(1, 11, 15)),
      conversation([
        {character: 'marina', text: t(1, 2, 3).replace('MARINA · TUTORA ', '')},
        {character: 'helena', text: t(1, 5, 7)},
        {character: 'davi', text: t(1, 9, 10)}
      ]),
      table('Seu percurso em três unidades', ['Unidade', 'Tema', 'Ao final você será capaz de…'], [
        ['1', 'Panorama da EaD e transição para o novo marco', 'reconhecer a trajetória histórica e o que foi revogado'],
        ['2', 'Conceitos fundamentais da nova legislação', 'distinguir tipos de atividade e papéis (tutor × mediador)'],
        ['3', 'Formatos de oferta, vedações e transição', 'aplicar percentuais, vedações e o checklist de adequação']
      ]),
      reading('Como estudar.', t(2, 0, 3).replace('Como estudar. ', '')),
      video('VÍDEO · ABERTURA DO MÓDULO', 'Vídeo de boas-vindas do Módulo 1', 'SPREAD/UFPE', '',
        'https://eduplay.rnp.br/app/video/465269', 'https://eduplay.rnp.br/app/video/embed/465269')
    ]),
    page(2, 1, t(3, 0), 'Apresentação e situação-problema', [3, 4], [
      reading('A trajetória que vamos percorrer', t(3, 1, 4), t(3, 5, 9), t(3, 10, 14)),
      law('OLHO NA NORMA', t(3, 15, 17).replace('OLHO NA NORMA ', '')),
      {type: 'sourceList', heading: t(3, 18), items: [t(3, 19), t(3, 20), t(3, 21, 22), t(3, 23)]},
      reading('Situação-problema', t(4, 0, 6)),
      conversation([{character: 'marina', text: t(4, 9)}, {character: 'helena', text: t(4, 11, 12)}]),
      {type: 'studyHints', heading: 'Para refletir · clique para ver a dica', items: [
        {question: t(4, 14), hint: t(4, 15)},
        {question: t(4, 16, 17), hint: t(4, 18)},
        {question: t(4, 19), hint: t(4, 20)}
      ]}
    ]),
    page(3, 1, t(5, 0), 'O que caracteriza a EaD?', [5], [
      reading('Uma modalidade em movimento', t(5, 1, 4), t(5, 5, 7)),
      {type: 'sourceList', heading: 'Elementos que caracterizam a modalidade', items: Array.from({length: 7}, (_, i) => t(5, 8 + i)), layout: 'cards'},
      reading('Uma organização própria', t(5, 15, 18), t(5, 19, 22))
    ]),
    page(4, 1, 'Diálogo, estrutura, autonomia e comunicação pedagógica', 'Moore, Chaves e mediação', [5, 6], [
      reading(t(5, 23), t(5, 24, 28), t(6, 0, 6)),
      reading(t(6, 7), t(6, 8, 13)),
      note('Conceito-chave · distância transacional', t(6, 15, 17)),
      note('Conexão com a tutoria.', t(6, 18, 21).replace('Conexão com a tutoria. ', '')),
      note('Na prática.', t(6, 22, 24).replace('Na prática. ', '')),
      quiz(t(6, 26, 27), t(6, 29, 30))
    ]),
    page(5, 1, t(8, 0, 1), 'Correspondência, rádio e televisão', [8], [
      reading(t(8, 2), t(8, 3, 10)),
      reading(t(8, 11), t(8, 12, 16), t(8, 17, 22)),
      note('Você sabia?', t(8, 23, 25).replace('Você sabia? ', ''))
    ]),
    page(6, 1, 'A LDB e o Sistema Universidade Aberta do Brasil', 'LDB e Sistema UAB', [8, 9, 10], [
      reading(t(8, 26), t(9, 0, 2)),
      {type: 'sourceQuote', paragraphs: [t(9, 3, 4)], citation: t(9, 5)},
      reading('Do reconhecimento às regras', t(9, 6, 12), t(9, 13, 16)),
      law('OLHO NA NORMA · LDB, ART. 80', t(9, 17, 20).replace('OLHO NA NORMA · LDB, ART. 80 ', '')),
      reading(t(9, 21), t(9, 22, 26), t(10, 0, 5), t(10, 6, 13)),
      {type: 'dataFocus', label: 'Dados em foco.', paragraphs: [t(10, 14, 16).replace('Dados em foco. ', '')]},
      reading('Acesso e presença nos territórios', t(10, 17, 19))
    ]),
    page(7, 1, t(10, 20), 'Linha do tempo e vídeos', [10, 11], [
      table('Marcos da EaD no Brasil', ['Fase', 'Marco', 'Situação'], [
        ['Início do séc. XX', 'Ensino por correspondência', 'histórico'],
        ['1930–1970', 'Rádio, MEB, telecursos, teleducação', 'histórico'],
        ['1996', 'LDB, art. 80', 'vigente'],
        ['1998', 'Decreto 2.494', 'revogado'],
        ['2005', 'Decreto 5.622', 'revogado'],
        ['2006', 'UAB (Decreto 5.800)', 'vigente'],
        ['2017', 'Decreto 9.057', 'revogado'],
        ['2025', 'Decreto 12.456', 'vigente']
      ], t(11, 9), {variant: 'timeline'}),
      video(t(11, 11), t(11, 12), t(11, 13), t(11, 14), 'https://www.youtube.com/watch?v=WyEV8ixyf-w', 'https://www.youtube-nocookie.com/embed/WyEV8ixyf-w'),
      video(t(11, 16), t(11, 17), t(11, 18), t(11, 19), 'https://www.youtube.com/watch?v=nOYg_zcdh_M', 'https://www.youtube-nocookie.com/embed/nOYg_zcdh_M'),
      quiz(t(11, 21), t(11, 23, 24))
    ]),
    page(8, 1, t(12, 0, 1), 'Expansão e qualidade', [12, 13], [
      reading('Novas possibilidades, novas perguntas', t(12, 2, 9)),
      {type: 'dataFocus', label: t(12, 10), paragraphs: [t(12, 11, 14)]},
      table('Matrículas de graduação em EaD', ['Ano', 'Matrículas EaD', 'Variação acumulada'], [
        ['2014', '1,27 milhão', '—'], ['2019', '2,45 milhões', '+92,9%'], ['2020', '3,11 milhões', '+144,8%'], ['2021', '3,73 milhões', '+193,7%'], ['2024', '4,91 milhões', '+286,7%']
      ], t(12, 21, 22), {bars: [1.27, 2.45, 3.11, 3.73, 4.91]}),
      reading('Acesso, permanência e exigências formativas', t(13, 0, 4), t(13, 5, 9))
    ]),
    page(9, 1, t(13, 10), 'Evolução da regulação', [13, 14, 15], [
      {type: 'studyMilestones', heading: 'A evolução conceitual da EaD', items: [
        {title: '1998 · Decreto nº 2.494', paragraphs: [t(13, 11, 16)]},
        {title: '2005 · Decreto nº 5.622', paragraphs: [t(13, 17, 24)]},
        {title: '2017 · Decreto nº 9.057', paragraphs: [t(13, 25, 27)]},
        {title: '2025 · Decreto nº 12.456', paragraphs: [t(13, 28, 31)]}
      ]},
      table('Evolução conceitual na legislação federal', ['Marco', 'Situação', 'Conceito central'], [
        ['Decreto 2.494/1998', 'Revogado', 'Autoaprendizagem'],
        ['Decreto 5.622/2005', 'Revogado', 'Mediação didático-pedagógica'],
        ['Decreto 9.057/2017', 'Revogado', 'Qualidade institucional e acompanhamento'],
        ['Decreto 12.456/2025', 'Vigente', 'Formatos de oferta, presencialidade e mediação pedagógica qualificada']
      ], t(14, 14, 15)),
      note('Para aprofundar.', t(14, 16, 17).replace('Para aprofundar. ', '')),
      quiz(t(14, 19, 20), t(14, 22)),
      quiz(t(14, 24), t(15, 1, 2), {heading: 'Retomada da situação-problema', options: [t(14, 25), t(14, 26), t(14, 27, 28), t(14, 29)], answer: 2, extraFeedback: t(15, 3)}),
      note('Em resumo.', t(15, 4, 6).replace('Em resumo. ', ''))
    ]),
    page(10, 1, 'HQ do módulo', 'HQ · Revogado, mas não esquecido', [15, 16, 17], [
      comic
    ]),
    page(11, 2, t(18, 0, 1), 'Tipos de atividade pedagógica', [18, 19, 20], [
      reading('O vocabulário comum do novo marco', t(18, 2, 6), t(18, 7, 9)),
      reading('Situação-problema', t(18, 10, 15)),
      conversation([{character: 'davi', text: t(18, 18)}, {character: 'helena', text: t(18, 20)}]),
      reading(t(18, 21), t(19, 0, 7)),
      table('Tipos de atividade', ['Tipo', 'Situação (art. 3º)', 'Exemplo'], [
        ['Presencial', 'Mesmo espaço e mesmo tempo (II)', 'Aula na sede, em campus fora de sede ou no Polo EaD'],
        ['Síncrona', 'Lugares diversos, tempo coincidente (III)', 'Videoconferência ao vivo, sem limite definido'],
        ['Síncrona mediada', 'Tempo real, até 70 estudantes por docente/mediador, controle de frequência (IV)', 'Seminário ao vivo com turma de até 70'],
        ['Assíncrona', 'Lugares e tempos diversos (V)', 'Fórum, videoaula gravada, material no AVA']
      ], t(19, 22)),
      law(t(19, 23), t(19, 24, 28)),
      reading('Classificar para planejar', t(19, 29, 32)),
      quiz(t(19, 34), t(20, 1, 2))
    ]),
    page(12, 2, t(21, 0), 'Atividade síncrona mediada', [21, 22], [
      reading('Três elementos ao mesmo tempo', t(21, 1, 4)),
      note('Conceito-chave · síncrona mediada', t(21, 6, 8)),
      reading('Condições reais de acompanhamento', t(21, 9, 13), t(21, 14, 18)),
      note('Na prática.', t(21, 19, 22).replace('Na prática. ', '')),
      quiz(t(21, 24, 25), t(22, 1, 2))
    ]),
    page(13, 2, t(23, 0), 'Tutor, mediador e Polo EaD', [23, 24], [
      reading('Papéis profissionais distintos', t(23, 1, 7)),
      table('Tutor × mediador', ['Dimensão', 'Tutor', 'Mediador pedagógico'], [
        ['Natureza', 'Atribuições administrativas e de apoio (art. 21)', 'Mediação pedagógica (art. 19)'],
        ['Pode conduzir síncrona mediada?', 'Não', 'Sim, com o professor regente'],
        ['Registro', 'Censo da Educação Superior (art. 22)', 'Censo da Educação Superior (art. 22)']
      ], t(23, 21)),
      note('Conexão com a tutoria.', t(23, 22, 24).replace('Conexão com a tutoria. ', '')),
      reading('O Polo EaD', t(23, 25, 27)),
      quiz(t(23, 29), t(23, 31, 32)),
      quiz(t(24, 1), t(24, 8, 9), {heading: 'Retomada da situação-problema', options: [t(24, 2), t(24, 3), t(24, 4, 5), t(24, 6)], answer: 2, extraFeedback: t(24, 10, 11)}),
      note('Em resumo.', t(24, 12, 13).replace('Em resumo. ', ''))
    ]),
    page(14, 3, t(25, 0), 'Formatos de oferta', [25], [
      reading('Planejar a distribuição da carga horária', t(25, 1, 5)),
      law(t(25, 6), t(25, 7, 9)),
      table('Carga horária por formato', ['Formato', 'Presenciais mínimas', 'Presenciais ou síncronas mediadas', 'Restrições'], [
        ['Presencial', 'Mínimo de 70%', 'Não se aplica', 'Atividades EaD limitadas a 30%'],
        ['Semipresencial', '30% da carga horária', '20% da carga horária', 'Presencial não pode atingir os 70% do formato presencial'],
        ['A distância', '10%', '10%', 'Não pode atingir os mínimos do semipresencial']
      ], t(25, 24)),
      reading('Do formato ao PPC', t(25, 25, 27)),
      {type: 'attentionNotice', label: 'Atualização normativa · verifique', paragraphs: [t(25, 29, 31)]}
    ]),
    page(15, 3, 'Vedações à oferta a distância', 'Cursos e formatos vedados', [25, 26], [
      {type: 'attentionNotice', label: 'Atenção', paragraphs: [t(26, 0, 3)]},
      reading('Qualidade e competências profissionais', t(26, 4, 7)),
      quiz(t(26, 9, 10), t(26, 12, 13))
    ]),
    page(16, 3, t(27, 0, 1), 'Quem pode mediar?', [27], [
      reading('Regência e mediação pedagógica', t(27, 2, 6)),
      {type: 'attentionNotice', label: 'Vedação ao tutor administrativo', paragraphs: [t(27, 8, 10)]},
      reading('Apoiar a logística e reconhecer os limites', t(27, 11, 14)),
      quiz(t(27, 16, 17), t(27, 19, 20)),
      video(t(27, 22), t(27, 23), t(27, 24), t(27, 25), 'https://www.youtube.com/watch?v=PJHLJ5Gc8K4&', 'https://www.youtube-nocookie.com/embed/PJHLJ5Gc8K4')
    ]),
    page(17, 3, t(28, 0, 1), 'Avaliações e transição', [28, 29], [
      reading('Controle acadêmico e avaliação', t(28, 2, 3)),
      law(t(28, 4), t(28, 5, 6), t(28, 7, 9), t(28, 10, 11)),
      reading('Da expansão à qualidade', t(28, 12, 14)),
      note('Prazo de adequação.', t(28, 15, 16).replace('Prazo de adequação. ', '')),
      {type: 'studyChecklist', heading: t(28, 17), items: [
        {title: t(28, 18), text: t(28, 19)}, {title: t(28, 20), text: t(28, 21)},
        {title: t(28, 22), text: t(28, 23)}, {title: t(28, 24), text: t(28, 25)},
        {title: t(28, 26), text: `${t(28, 27)} ${t(29, 0)}`}
      ]},
      reading(t(29, 1), t(29, 2, 6)),
      video('VÍDEO · COMPLEMENTAR', 'Webinar Semesp: novo marco regulatório do EAD (2 h 11 min)', t(29, 9), t(29, 10, 11).replace(' Substitua pela URL exata.', ''),
        'https://www.youtube.com/watch?v=2scAPeR8SQE&', 'https://www.youtube-nocookie.com/embed/2scAPeR8SQE')
    ]),
    page(18, 0, 'Referências', 'Referências', [30, 31], [
      {type: 'sourceReferences', heading: t(30, 4), items: [
        t(30, 5, 6), t(30, 7, 8), t(30, 9, 11), t(30, 12, 13), t(30, 14, 15), t(30, 16, 17),
        t(30, 18, 20), t(30, 21, 22), t(30, 23, 24), t(30, 25, 26),
        t(31, 0, 1), t(31, 2), t(31, 3, 4), t(31, 5, 6), t(31, 7, 10), t(31, 11, 12),
        t(31, 13, 15), t(31, 16, 17), t(31, 18, 19), t(31, 20, 21), t(31, 22, 24), t(31, 25, 27)
      ]}
    ])
  ]
});
