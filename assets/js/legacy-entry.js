import {parseRoute, moduleProjectId} from './core/router.js';
import {projectIds} from '../../course-connections.js';

const route = parseRoute(window.location.hash);
const destination = route.name === 'module' ? moduleProjectId(route.moduleId) : 'home';
const id = projectIds.includes(destination) ? destination : 'home';
window.location.replace(new URL(`./projects/${id}/index.html${window.location.search}${window.location.hash}`, document.baseURI));
