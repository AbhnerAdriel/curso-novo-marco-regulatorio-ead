// Agregador para validação e ferramentas; as entradas publicadas carregam somente seu conteúdo.
import {course} from './catalog.js';
import {deepFreeze} from '../core/freeze.js';
import {courseModule as module01} from '../../../projects/modulo-1/content.js';
import {courseModule as module02} from '../../../projects/modulo-2/content.js';
import {courseModule as module03} from '../../../projects/modulo-3/content.js';
import {courseModule as module04} from '../../../projects/modulo-4/content.js';

export const courseData = deepFreeze({course, modules: [module01, module02, module03, module04]});
