import {startProject} from '../../assets/js/app.js';
import {catalog} from '../../assets/js/data/catalog.js';
import * as view from '../../assets/js/views/home-view.js';

startProject({id: 'home', courseData: catalog, view});
