import {deepFreeze} from '../core/freeze.js';

export const course = deepFreeze({
  "title": "Novo Marco Regulatório da EaD: legislação e aplicação na educação superior",
  "shortTitle": "Novo Marco Regulatório da EaD",
  "presentationVideo": {
    "type": "video",
    "title": "Vídeo de apresentação",
    "description": "Novo Marco Regulatório da EaD: legislação e aplicação na educação superior",
    "provider": "Eduplay",
    "embedUrl": "https://eduplay.rnp.br/app/video/embed/465268",
    "poster": "assets/images/mulher-negra-olhando-para-com.webp",
    "posterAlt": "Mulher participando de uma formação on-line em um notebook"
  }
});

export const modules = deepFreeze([
  {
    "id": "01",
    "status": "published",
    "cardTitle": "Fundamentos e evolução histórica da EaD",
    "title": "Fundamentos e Evolução Histórica da Educação a Distância",
    "firstPageId": "01",
    "pageCount": 10
  },
  {
    "id": "02",
    "status": "published",
    "cardTitle": "Regulação da EaD e o Novo Marco Regulatório",
    "title": "Regulação da EaD e o Novo Marco Regulatório",
    "firstPageId": "01",
    "pageCount": 11
  },
  {
    "id": "03",
    "status": "published",
    "cardTitle": "Licenciaturas e a Atuação do Tutor no Novo Marco Regulatório",
    "title": "Licenciaturas e a Atuação do Tutor no Novo Marco Regulatório",
    "firstPageId": "01",
    "pageCount": 9
  },
  {
    "id": "04",
    "status": "published",
    "cardTitle": "O Tutor da UAB diante do Novo Cenário",
    "title": "O Tutor da UAB diante do Novo Cenário: comunicação, acompanhamento e boas práticas",
    "firstPageId": "01",
    "pageCount": 12
  }
]);

export const catalog = deepFreeze({course, modules});
