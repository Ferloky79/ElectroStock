import '../css/estilos.css';
import { AppController } from './controllers/appController.js';

const raiz = document.querySelector('#app');
const aplicacion = new AppController(raiz);

aplicacion.iniciar();
