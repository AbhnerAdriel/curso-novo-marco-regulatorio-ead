import {catalog as courseData, modules} from '../data/catalog.js';
import {escapeHTML} from '../core/html.js';
import {moduleProjectId} from '../core/router.js';
import {projectLinkAttributes} from '../core/project-links.js';
import {icon} from '../components/icons.js';
import {renderVideoBlock} from '../components/unit-content.js';
import {appConfig} from '../config.js';

const courseTitle = courseData.course.title;

export function homeTemplate() {
  const guideUrl = new URL(window.location.href);
  guideUrl.hash = '#/guia';
  const ebooksUrl = new URL(window.location.href);
  ebooksUrl.hash = '#/ebooks';
  const libraryUrl = new URL(window.location.href);
  libraryUrl.hash = '#/biblioteca';

  return `
    <main id="conteudo-principal" class="course-shell" tabindex="-1">
      <section class="course-hero" aria-labelledby="course-title">
        <div class="hero-copy" data-reveal>
          <img class="hero-crest" src="assets/images/brasao-ufpe.png" alt="Brasão da UFPE" width="305" height="381" />
          <p class="eyebrow">Curso</p>
          <h1 class="course-title" id="course-title">${escapeHTML(courseTitle)}</h1>
          <a class="guide-link" href="${escapeHTML(guideUrl.href)}" target="_blank" rel="noopener noreferrer" data-open-new-tab>
            <span>Guia do Curso</span>
            ${icon('arrowUpRight')}
          </a>
            <a class="pedagogical-project-link" data-activity-link="pedagogicalProjectUrl" href="${escapeHTML(appConfig.pedagogicalProjectUrl)}" target="_blank" rel="noopener noreferrer" data-open-new-tab>
            <span class="pedagogical-project-link__icon" aria-hidden="true">${icon('pdf')}</span>
            <span class="pedagogical-project-link__label">Projeto Pedagógico do Curso</span>
            ${icon('arrowUpRight')}
          </a>
        </div>

        <div class="hero-wave" aria-hidden="true">
          <svg viewBox="0 0 1440 160" preserveAspectRatio="none" focusable="false">
            <path d="M0 48C155 4 286 105 515 103C756 101 878 30 1087 14C1243 2 1356 22 1440 38V160H0Z" />
          </svg>
        </div>
      </section>

      <section class="course-metrics" aria-label="Informações do curso">
        <div class="metrics-grid" data-reveal>
          <article class="metric">
            <div class="metric-icon">${icon('clock')}</div>
            <p class="metric-value">40</p>
            <p class="metric-label">Horas</p>
          </article>
          <article class="metric">
            <div class="metric-icon">${icon('layers')}</div>
            <p class="metric-value">${modules.length}</p>
            <p class="metric-label">Módulos</p>
          </article>
          <article class="metric">
            <div class="metric-icon">${icon('pdf')}</div>
            <p class="metric-value">2</p>
            <p class="metric-label">Ebooks em PDF</p>
          </article>
          <article class="metric">
            <div class="metric-icon">${icon('calendar')}</div>
            <p class="metric-value">2026.2</p>
            <p class="metric-label">Semestre</p>
          </article>
        </div>
      </section>

      ${renderCourseVideoSection(courseData.course?.presentationVideo)}

      <section class="course-shortcuts" aria-label="Acessos rápidos">
        <div class="shortcuts-grid" data-reveal>
            <a class="shortcut" data-activity-link="noticesUrl" href="${escapeHTML(appConfig.noticesUrl)}" target="_blank" rel="noopener noreferrer">
            <span class="shortcut-icon">${icon('notices')}</span>
            <span class="shortcut-label">Avisos</span>
          </a>
          <a class="shortcut" href="${escapeHTML(libraryUrl.href)}" target="_blank" rel="noopener noreferrer" data-open-new-tab>
            <span class="shortcut-icon">${icon('library')}</span>
            <span class="shortcut-label">Biblioteca</span>
          </a>
          <a class="shortcut" href="${escapeHTML(ebooksUrl.href)}" target="_blank" rel="noopener noreferrer" data-open-new-tab>
            <span class="shortcut-icon">${icon('ebook')}</span>
            <span class="shortcut-label">Ebooks</span>
          </a>
            <a class="shortcut" data-activity-link="presentationForumUrl" href="${escapeHTML(appConfig.presentationForumUrl)}" target="_blank" rel="noopener noreferrer" data-open-new-tab>
            <span class="shortcut-icon">${icon('forum')}</span>
            <span class="shortcut-label">Fórum de apresentação</span>
          </a>
        </div>
      </section>

      <section class="modules-section" aria-labelledby="modules-heading">
        <h2 class="sr-only" id="modules-heading">Módulos do curso</h2>
        <div class="modules-divider" aria-hidden="true"></div>
        <div class="carousel" data-carousel data-reveal>
          <button class="carousel-btn" type="button" data-prev aria-label="Ver módulos anteriores">
            ${icon('arrowLeft')}
          </button>
          <div class="carousel-viewport">
            <div class="carousel-track" data-track>
              ${modules.map((module) => {
                const firstPageId = module.firstPageId || '01';
                const isDraft = module.status !== 'published';
                const availability = isDraft ? ' Conteúdo em preparação.' : '';
                const label = `Módulo ${module.id}: ${module.cardTitle}.${availability} Abre em nova aba.`;
                return `
                  <a class="module-card${isDraft ? ' is-draft' : ''}" ${projectLinkAttributes(moduleProjectId(module.id), {page: firstPageId})} target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(label)}">
                    <span class="module-open" aria-hidden="true">${icon('arrowUpRight')}</span>
                    <p class="module-index">${escapeHTML(module.id)}</p>
                    <p class="module-kicker">Módulo</p>
                    <h3 class="module-title">${escapeHTML(module.cardTitle)}</h3>
                    ${isDraft ? '<p class="module-availability">Em preparação</p>' : ''}
                    <div class="module-line" aria-hidden="true"></div>
                  </a>
                `;
              }).join('')}
            </div>
          </div>
          <button class="carousel-btn" type="button" data-next aria-label="Ver próximos módulos">
            ${icon('arrowRight')}
          </button>
          <p class="carousel-status" data-status aria-live="polite"></p>
        </div>
        <div class="carousel-dots" data-dots aria-label="Paginação dos módulos"></div>
      </section>
    </main>
  `;
}

function renderCourseVideoSection(video) {
  if (!video) return '';
  return `
    <section class="course-presentation" aria-labelledby="course-presentation-title">
      <div class="course-presentation__layout">
        <header class="course-presentation__header" data-reveal>
          <p class="course-presentation__eyebrow">Comece por aqui</p>
          <h2 id="course-presentation-title">Conheça o curso</h2>
          <p>Assista ao vídeo de apresentação antes de iniciar os módulos.</p>
        </header>
        <div class="course-presentation__media">
          ${renderVideoBlock(video)}
        </div>
      </div>
    </section>
  `;
}

function renderGuideNestedSection(title, content, open = false) {
  return `
    <details class="course-guide__nested"${open ? ' open' : ''}>
      <summary>${escapeHTML(title)}</summary>
      <div class="course-guide__nested-content">${content}</div>
    </details>
  `;
}

function renderGuideSection(id, number, title, content, open = false) {
  return `
    <details class="course-guide__section" id="${id}"${open ? ' open' : ''}>
      <summary>
        <span class="course-guide__section-number" aria-hidden="true">${number}</span>
        <span>${escapeHTML(title)}</span>
        <span class="course-guide__section-toggle" aria-hidden="true"></span>
      </summary>
      <div class="course-guide__section-content">${content}</div>
    </details>
  `;
}

function guideTemplate() {
  const menuItems = [
    ['organizacao', '01', 'Organização'],
    ['objetivos', '02', 'Objetivos'],
    ['ementa', '03', 'Ementa'],
    ['metodologia', '04', 'Metodologia'],
    ['aprendizagem', '05', 'Aprendizagem'],
    ['avaliacao', '06', 'Avaliação'],
    ['cronograma', '07', 'Cronograma'],
    ['bibliografia', '08', 'Bibliografia']
  ];

  const organization = `
    <p>Para que você aproveite ao máximo esta jornada de aprendizagem, o Guia reúne as principais informações relacionadas à organização do curso.</p>
    <div class="course-guide__inset">
      <h3>Neste Guia você encontrará:</h3>
      <ul class="course-guide__list course-guide__list--marker">
        <li>Objetivos;</li>
        <li>Ementa;</li>
        <li>Metodologia;</li>
        <li>Orientações para uma aprendizagem significativa;</li>
        <li>Avaliação;</li>
        <li>Cronograma;</li>
        <li>Bibliografia.</li>
      </ul>
    </div>
  `;

  const objectives = `
    ${renderGuideNestedSection('Objetivo geral', `
      <p>Orientar tutores e demais profissionais envolvidos na oferta de Educação a Distância da UFPE/UAB para a compreensão e a aplicação do novo marco regulatório da EaD na educação superior, com base no Decreto nº 12.456/2025, na Resolução CNE/CP nº 4/2024 e na legislação complementar.</p>
    `, true)}
    ${renderGuideNestedSection('Objetivos específicos', `
      <p>Ao final do curso, você deverá ser capaz de:</p>
      <ol class="course-guide__objectives">
        <li><strong>1. Reconhecer</strong><span>a trajetória histórica da regulação da Educação a Distância no Brasil, da LDB aos marcos normativos atuais.</span></li>
        <li><strong>2. Identificar</strong><span>os princípios, conceitos e formatos de oferta estabelecidos pelo Decreto nº 12.456/2025.</span></li>
        <li><strong>3. Aplicar</strong><span>os percentuais mínimos de presencialidade, as exigências de atividades síncronas e a composição da carga horária.</span></li>
        <li><strong>4. Compreender</strong><span>os processos de regulação, avaliação, infraestrutura, Polos EaD e direitos dos estudantes.</span></li>
        <li><strong>5. Relacionar</strong><span>a Resolução CNE/CP nº 4/2024 à formação inicial de professores e à organização acadêmica das licenciaturas.</span></li>
        <li><strong>6. Articular</strong><span>a legislação complementar aplicável à oferta de Educação a Distância na educação superior.</span></li>
        <li><strong>7. Analisar</strong><span>os impactos do novo marco regulatório nos PPCs, no planejamento acadêmico e na atuação profissional.</span></li>
        <li><strong>8. Aplicar em situações práticas</strong><span>os conhecimentos desenvolvidos em estudos de caso da prática de tutoria na UFPE/UAB.</span></li>
      </ol>
    `)}
  `;

  const syllabus = `
    <p>Trajetória histórica da regulação da Educação a Distância no Brasil. Decreto nº 12.456/2025: princípios, conceitos e formatos de oferta presencial, semipresencial e a distância.</p>
    <p>Presencialidade, atividades síncronas mediadas e composição da carga horária dos cursos. Processos de regulação, avaliação acadêmica, infraestrutura, Polos de Educação a Distância e direitos dos estudantes.</p>
    <p>Resolução CNE/CP nº 4/2024 e seus efeitos na formação inicial de professores e na organização acadêmica das licenciaturas.</p>
    <p>Legislação complementar e articulação entre as normas que disciplinam a EaD na educação superior.</p>
    <p>Impactos do novo marco regulatório nos Projetos Pedagógicos de Curso (PPCs), no planejamento acadêmico e na atuação dos profissionais de EaD, com estudos de caso e aplicação prática na UFPE/UAB.</p>
  `;

  const methodology = `
    <p>O curso é autoformativo e está integralmente disponível no Ambiente Virtual de Aprendizagem da UFPE/UAB. Está organizado em quatro módulos, combinando diferentes linguagens e recursos.</p>
    <div class="course-guide__nested-stack">
      ${renderGuideNestedSection('Vídeos explicativos', '<p>Apresentam os principais conceitos e a legislação vigente de forma dinâmica.</p>')}
      ${renderGuideNestedSection('Áudios', '<p>Podcasts e narrações apoiam a compreensão e a revisão dos conteúdos.</p>')}
      ${renderGuideNestedSection('Textos e leituras complementares', '<p>Apresentam conteúdos teóricos sobre a legislação e sua aplicação prática.</p>')}
      ${renderGuideNestedSection('Aprofundamentos', '<p>Boxes como <strong>Saiba mais</strong>, <strong>Fique por dentro</strong> e <strong>Dica de estudo</strong> apresentam informações complementares.</p>')}
      ${renderGuideNestedSection('Infográficos e linhas do tempo', '<p>Sintetizam conceitos e apoiam a revisão dos marcos normativos.</p>')}
      ${renderGuideNestedSection('Situações-problema', '<p>Casos práticos permitem relacionar a legislação às situações encontradas no cotidiano da EaD.</p>')}
    </div>
    <aside class="course-guide__callout course-guide__callout--info">
      <h3>Estude no seu ritmo</h3>
      <p>Utilize o menu de navegação de cada módulo para avançar ou retomar conteúdos sempre que precisar.</p>
    </aside>
  `;

  const learning = `
    <p>A forma como você organiza seus estudos contribui para o aproveitamento do percurso. Explore as orientações a seguir.</p>
    <div class="course-guide__nested-stack">
      ${renderGuideNestedSection('1. Planeje seu percurso', '<ul class="course-guide__list course-guide__list--marker"><li>Reserve um tempo semanal para avançar nos módulos.</li><li>Use o cronograma como referência.</li><li>Estabeleça pequenas metas.</li></ul>', true)}
      ${renderGuideNestedSection('2. Explore todos os recursos', '<ul class="course-guide__list course-guide__list--marker"><li>Assista aos vídeos e ouça os áudios.</li><li>Explore os boxes de aprofundamento.</li><li>Utilize infográficos e linhas do tempo para revisar.</li></ul>')}
      ${renderGuideNestedSection('3. Relacione o conteúdo à sua prática', '<ul class="course-guide__list course-guide__list--marker"><li>Relacione os conceitos à sua rotina profissional.</li><li>Reflita sobre as situações-problema.</li><li>Compartilhe experiências com colegas.</li></ul>')}
      ${renderGuideNestedSection('4. Revise e tire dúvidas', '<ul class="course-guide__list course-guide__list--marker"><li>Retome os conteúdos quando necessário.</li><li>Anote dúvidas e pontos de atenção.</li><li>Faça uma breve autoavaliação ao final de cada módulo.</li></ul>')}
    </div>
  `;

  const assessment = `
    <p>A avaliação é formativa e processual e acontece ao longo da trilha de cada módulo.</p>
    <ol class="course-guide__assessment-steps">
      <li><strong>1. Participe</strong><span>Explore vídeos, áudios, textos e demais recursos.</span></li>
      <li><strong>2. Acompanhe</strong><span>Percorra as etapas propostas em cada módulo.</span></li>
      <li><strong>3. Aplique</strong><span>Relacione a legislação às situações profissionais.</span></li>
      <li><strong>4. Resolva o caso</strong><span>Responda à questão de fechamento.</span></li>
    </ol>
    <aside class="course-guide__callout course-guide__callout--attention">
      <h3>Atenção</h3>
      <p>O critério de aproveitamento mínimo e as regras para emissão do certificado deverão ser confirmados pela coordenação do curso.</p>
    </aside>
  `;

  const schedule = `
    <p>Como o curso é autoformativo, a organização abaixo apresenta a carga horária e os conteúdos de cada módulo, sem datas fixas de aula.</p>
    <div class="course-guide__nested-stack">
      ${renderGuideNestedSection('Módulo 1 · 10 horas', '<p>Contexto e trajetória histórica da regulação da EaD no Brasil, da LDB aos principais marcos normativos que antecederam o Decreto nº 12.456/2025.</p>', true)}
      ${renderGuideNestedSection('Módulo 2 · 12 horas', '<p>Decreto nº 12.456/2025: princípios, conceitos, formatos de oferta, presencialidade, atividades síncronas mediadas e carga horária.</p>')}
      ${renderGuideNestedSection('Módulo 3 · 10 horas', '<p>Processos de regulação, avaliação acadêmica, infraestrutura, Polos EaD, direitos dos estudantes, Resolução CNE/CP nº 4/2024 e formação inicial de professores.</p>')}
      ${renderGuideNestedSection('Módulo 4 · 8 horas', '<p>Legislação complementar, impactos do novo marco regulatório nos PPCs, atuação profissional e estudos de caso aplicados à tutoria na UFPE/UAB.</p>')}
    </div>
    <p class="course-guide__total"><strong>Carga horária total: 40 horas</strong></p>
  `;

  const bibliography = `
    ${renderGuideNestedSection('Legislação', `
      <p><strong>BRASIL. Decreto nº 12.456/2025.</strong> Marco regulatório atual da oferta de Educação a Distância nos cursos de graduação.</p>
      <p><strong>BRASIL. Resolução CNE/CP nº 4/2024.</strong> Diretrizes para a formação inicial de professores.</p>
      <p><strong>BRASIL. Lei nº 9.394, de 20 de dezembro de 1996.</strong> Lei de Diretrizes e Bases da Educação Nacional — LDB.</p>
    `, true)}
    ${renderGuideNestedSection('Referências complementares', '<p>Espaço destinado às leituras complementares e aos materiais utilizados ao longo do curso.</p>')}
  `;

  return `
    <main id="conteudo-principal" class="course-guide" tabindex="-1" data-course-guide>
      <header class="course-guide__hero" id="topo-guia">
        <div class="course-guide__container course-guide__hero-layout" data-reveal>
          <div class="course-guide__hero-copy">
            <p class="course-guide__eyebrow">Universidade Federal de Pernambuco · SPREAD/UAB</p>
            <h1>Guia do Curso</h1>
            <p class="course-guide__subtitle">Novo Marco Regulatório da EaD: legislação e aplicação na educação superior</p>
            <span class="course-guide__accent" aria-hidden="true"></span>
          </div>
          <p class="course-guide__intro">Formação continuada voltada aos tutores e demais profissionais envolvidos na oferta de Educação a Distância da UFPE/UAB.</p>
        </div>
      </header>

      <section class="course-guide__overview" aria-label="Informações rápidas do curso">
        <div class="course-guide__container" data-reveal>
          <dl class="course-guide__facts">
            <div><dt>Modalidade</dt><dd>Educação a Distância (EaD)</dd></div>
            <div><dt>Formato</dt><dd>Curso autoformativo</dd></div>
            <div><dt>Carga horária</dt><dd>40 horas</dd></div>
            <div><dt>Ambiente</dt><dd>AVA UFPE (Moodle)</dd></div>
          </dl>
          <aside class="course-guide__callout course-guide__callout--guide">
            <h2>Como utilizar este Guia?</h2>
            <p>Este material funciona como um mapa do curso. Utilize o menu abaixo para acessar cada seção e abra apenas os conteúdos que deseja consultar. Você pode retornar ao Guia sempre que precisar reorganizar seu percurso de estudo.</p>
          </aside>
        </div>
      </section>

      <div class="course-guide__container course-guide__content-layout">
        <nav class="course-guide__menu" aria-label="Menu do Guia" data-reveal>
          <p class="course-guide__menu-label">Menu do Guia</p>
          <ol>
            ${menuItems.map(([id, number, label]) => `
              <li><a href="#/guia" data-guide-target="${id}"><span aria-hidden="true">${number}</span>${escapeHTML(label)}</a></li>
            `).join('')}
          </ol>
        </nav>

        <div class="course-guide__sections" data-reveal>
          ${renderGuideSection('organizacao', '01', 'Organização do curso', organization, true)}
          ${renderGuideSection('objetivos', '02', 'Objetivos de aprendizagem', objectives)}
          ${renderGuideSection('ementa', '03', 'Ementa', syllabus)}
          ${renderGuideSection('metodologia', '04', 'Metodologia', methodology)}
          ${renderGuideSection('aprendizagem', '05', 'Orientações para uma aprendizagem significativa', learning)}
          ${renderGuideSection('avaliacao', '06', 'Avaliação', assessment)}
          ${renderGuideSection('cronograma', '07', 'Cronograma e carga horária', schedule)}
          ${renderGuideSection('bibliografia', '08', 'Bibliografia', bibliography)}

          <footer class="course-guide__closing">
            <p>Seu percurso começa aqui.</p>
            <p>Avance no seu ritmo, explore os recursos e retome os conteúdos sempre que precisar.</p>
            <a href="#/" class="course-guide__home-link">Voltar para a Home <span aria-hidden="true">→</span></a>
          </footer>
        </div>
      </div>

      <footer class="course-guide__footer">
        Universidade Federal de Pernambuco — UFPE<br />
        Secretaria de Programas de Educação Aberta e Digital — SPREAD/UAB
      </footer>
    </main>
  `;
}

function ebooksTemplate() {
  const ebooks = [
    {
      number: '01',
      label: 'Ebook 01',
      title: 'Educação a Distância no Cenário Brasileiro',
      url: 'https://ava.ufpe.br/extensao/pluginfile.php/10032/mod_folder/content/0/Ebook%20-%20Volume%2001.pdf'
    },
    {
      number: '02',
      label: 'Ebook 02',
      title: 'Regulação da Educação a Distância no Brasil',
      url: 'https://ava.ufpe.br/extensao/pluginfile.php/10032/mod_folder/content/0/Ebook%20-%20Volume%2002.pdf'
    }
  ];

  return `
    <main id="conteudo-principal" class="ebooks-page" tabindex="-1">
      <section class="ebooks-page__hero" aria-labelledby="ebooks-title">
        <div class="ebooks-page__container ebooks-page__hero-layout">
          <div class="ebooks-page__hero-copy" data-reveal>
            <p class="ebooks-page__eyebrow">Biblioteca digital</p>
            <h1 id="ebooks-title">Ebooks do<br /><span>Curso</span></h1>
            <p>Materiais de leitura para aprofundar os conteúdos estudados ao longo da formação.</p>
            <span class="ebooks-page__accent" aria-hidden="true"></span>
          </div>
        </div>
      </section>

      <section class="ebooks-page__catalog" aria-labelledby="ebooks-catalog-title">
        <div class="ebooks-page__container">
          <div class="ebooks-page__catalog-heading" data-reveal>
            <p>Publicações disponíveis</p>
            <h2 id="ebooks-catalog-title">Selecione um volume para leitura</h2>
          </div>

          <ol class="ebooks-page__grid">
            ${ebooks.map((ebook) => `
              <li class="ebooks-page__item" data-reveal>
                <article class="ebooks-page__card" aria-labelledby="ebook-title-${ebook.number}">
                  <div class="ebooks-page__card-topline">
                    <span class="ebooks-page__number" aria-hidden="true">${ebook.number}</span>
                    <span class="ebooks-page__icon" aria-hidden="true">${icon('ebook')}</span>
                  </div>
                  <p class="ebooks-page__volume">${ebook.label}</p>
                  <h3 id="ebook-title-${ebook.number}">${escapeHTML(ebook.title)}</h3>
                  <a class="ebooks-page__action" href="${escapeHTML(ebook.url)}" target="_blank" rel="noopener noreferrer">
                    <span>Acessar ebook</span>
                    ${icon('arrowUpRight')}
                  </a>
                </article>
              </li>
            `).join('')}
          </ol>

          <a class="ebooks-page__home-link" href="#/">
            ${icon('arrowLeft')}
            <span>Voltar para a Home</span>
          </a>
        </div>
      </section>
    </main>
  `;
}

function libraryTemplate() {
  const materials = [
    {
      title: 'Decreto nº 12.456/2025',
      url: 'https://ava.ufpe.br/extensao/pluginfile.php/10032/mod_folder/content/0/Artigo_1_Decreto_12456_2025.docx.pdf'
    },
    {
      title: 'Portaria MEC nº 378/2025',
      url: 'https://ava.ufpe.br/extensao/pluginfile.php/10032/mod_folder/content/0/Artigo_2_Portaria_MEC_378_2025.docx.pdf'
    },
    {
      title: 'Resolução CNE/CP nº 4/2024',
      url: 'https://ava.ufpe.br/extensao/pluginfile.php/10032/mod_folder/content/0/Artigo_3_Resolucao_CNE_CP_4_2024.docx.pdf'
    },
    {
      title: 'O Marco Regulatório dos Cursos de Graduação a Distância',
      url: 'https://ava.ufpe.br/extensao/pluginfile.php/10032/mod_folder/content/0/Artigo_4_O_Marco_Regulatorio_dos_cursos_de_graduacao_a_dist.pdf'
    },
    {
      title: 'Portaria nº 506, de 14 de julho de 2025',
      url: 'https://ava.ufpe.br/extensao/pluginfile.php/10032/mod_folder/content/0/Artigo_5_Portaria-n-506-de-14-de-julho-de-2025.pdf'
    },
    {
      title: 'Guia do Novo Marco Regulatório',
      url: 'https://ava.ufpe.br/extensao/pluginfile.php/10032/mod_folder/content/0/Guia%20-%20Novo%20Marco%20Regulat%C3%B3rio%20%283%29.pdf'
    }
  ];

  return `
    <main id="conteudo-principal" class="library-page" tabindex="-1">
      <section class="library-page__hero" aria-labelledby="library-title">
        <div class="library-page__container library-page__hero-layout" data-reveal>
          <span class="library-page__hero-icon" aria-hidden="true">${icon('library')}</span>
          <div>
            <p class="library-page__eyebrow">Materiais de referência</p>
            <h1 id="library-title">Biblioteca</h1>
            <p>Documentos normativos e materiais de apoio para consulta durante o curso.</p>
          </div>
        </div>
      </section>

      <section class="library-page__catalog" aria-labelledby="library-catalog-title">
        <div class="library-page__container">
          <div class="library-page__catalog-heading" data-reveal>
            <div>
              <p>Acervo disponível</p>
              <h2 id="library-catalog-title">Materiais em PDF</h2>
            </div>
            <p class="library-page__total">06 documentos</p>
          </div>

          <ol class="library-page__grid">
            ${materials.map((material, index) => `
              <li data-reveal>
                <a class="library-page__card" href="${escapeHTML(material.url)}" target="_blank" rel="noopener noreferrer" data-open-new-tab aria-label="Abrir PDF: ${escapeHTML(material.title)}">
                  <span class="library-page__card-index" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
                  <span class="library-page__card-icon" aria-hidden="true">${icon('pdf')}</span>
                  <span class="library-page__card-title">${escapeHTML(material.title)}</span>
                  <span class="library-page__card-action">Abrir PDF</span>
                  ${icon('arrowUpRight')}
                </a>
              </li>
            `).join('')}
          </ol>

          <a class="library-page__home-link" href="#/">
            ${icon('arrowLeft')}
            <span>Voltar para a Home</span>
          </a>
        </div>
      </section>
    </main>
  `;
}

export function auxiliaryTemplate(routeName) {
  if (routeName === 'guia') return guideTemplate();
  if (routeName === 'ebooks') return ebooksTemplate();
  if (routeName === 'biblioteca') return libraryTemplate();

  const labels = {
    avisos: ['Avisos', 'Espaço reservado para avisos e comunicados do curso.'],
    biblioteca: ['Biblioteca', 'Espaço reservado para materiais, ebooks e referências.'],
    ebooks: ['Ebooks', 'Espaço reservado para os ebooks do curso.']
  };
  const [title, description] = labels[routeName] || ['Conteúdo não encontrado', 'A rota informada não existe neste curso.'];
  return `
    <main id="conteudo-principal" class="course-shell route-view" tabindex="-1">
      <p class="route-view__eyebrow">${routeName in labels ? 'Curso' : 'Erro 404'}</p>
      <h1>${escapeHTML(title)}</h1>
      <p>${escapeHTML(description)}</p>
      <a class="back-home" href="#/">← Voltar para a Home</a>
    </main>
  `;
}

