import {startProject} from '../../assets/js/app.js';
import {course} from '../../assets/js/data/catalog.js';
import * as view from '../../assets/js/views/module-view.js';
import {courseModule} from './content.js';

startProject({id: 'modulo-3', courseData: {course, modules: [courseModule]}, view});
