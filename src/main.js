import './assets/main.css';
import axios from 'axios';
import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import LoginPage from './components/LoginPage.vue';
import AccueilPage from './components/AccueilPage.vue';
import Entrepot from './components/Entrepot.vue';
import Import from './components/Import.vue';
import Fabrication from './components/Fabrication.vue';
import FabricationPlusieurs from './components/FabricationPlusieurs.vue';
import ImportCsv from './components/import/ImportCsv.vue';
import vuetify from './plugins/vuetify';


// Using Vite proxy instead of baseURL for CORS handling
// axios.defaults.baseURL = import.meta.env.VITE_API_URL;

axios.interceptors.request.use(function (config) {
	config.headers['X-Binarybox-Api-Key'] = import.meta.env.VITE_API_KEY;

	const token = localStorage.getItem('token'); // Get the token from local storage
	if (token) {
		config.headers['DOLAPIKEY'] = `${token}`; // Add the Bearer token correctly
	}

	return config;
});
axios.interceptors.request.use(function (config) {
	config.signal = abortController.signal;  // Attacher le signal pour annuler la requête
	return config;
});
let abortController = new AbortController();

axios.interceptors.response.use(
	response => response,
	error => {
		if (error.response && (error.response.status === 401 || error.response.status === 403)) {
			localStorage.removeItem('token'); // Supprime le token expiré

			// Annule toutes les requêtes en cours
			

			// Redirige vers la page de connexion
			router.push('/login');
		}
		return Promise.reject(error);
	}
);

// Configuration du routeur
const router = createRouter({
	history: createWebHistory(),
	routes: [
		{ path: '/', component: LoginPage },
		{ path: '/login', component: LoginPage },
		{ path: '/entrepot', component: Entrepot },
		{ path: '/import', component: Import }, // Importation dynamique du composant Import
		{ path: '/fabrication', component: Fabrication }, // Importation dynamique du composant Fabrication
		{ path: '/fabrication-plusieurs', component: FabricationPlusieurs }, // Importation dynamique du composant FabricationPlusieurs
		{ path:  '/importCsv', component: ImportCsv},
		{ path: '/accueil', component: AccueilPage }
		
	]
});
  
const app = createApp(App)
app.use(vuetify)
app.use(router)
app.mount('#app');
