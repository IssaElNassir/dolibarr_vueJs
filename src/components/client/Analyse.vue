<template>
	<NavBar /> <!-- Le menu de navigation -->
	<div class="container mt-4">
	  <h2 class="mb-4">Analyse des Cryptomonnaies</h2>
  
	  <!-- Sélection de la cryptomonnaie -->
	  <div class="form-group">
		<label for="cryptoId">Choisir une cryptomonnaie:</label>
		<select v-model="selectedCryptoId" id="cryptoId" class="form-control">
		  <option value="0">Toutes les Cryptomonnaies</option>
		  <option v-for="crypto in cryptos.cryptomonnaies" :key="crypto.id" :value="crypto.id">
			{{ crypto.name }}
		  </option>
		</select>
	  </div>
  
	  <!-- Sélection de la période -->
	  <div class="form-row mb-4">
		<div class="col">
		  <label for="dateMin">Date Min:</label>
		  <input type="datetime-local" v-model="dateMin" id="dateMin" class="form-control">
		</div>
		<div class="col">
		  <label for="dateMax">Date Max:</label>
		  <input type="datetime-local" v-model="dateMax" id="dateMax" class="form-control">
		</div>
	  </div>
  
	  <!-- Sélection du type d'analyse -->
	  <div class="form-group mb-4">
		<label for="typeAnalyse">Type d'analyse:</label>
		<select v-model="typeAnalyse" id="typeAnalyse" class="form-control">
		  <option value="moyenne">Moyenne</option>
		  <option value="max">Maximum</option>
		  <option value="min">Minimum</option>
		  <option value="ecart_type">Écart-Type</option>
		  <option value="1er_quartile">1er Quartile</option>
		</select>
	  </div>
  
	  <!-- Bouton pour lancer l'analyse -->
	  <button @click="performAnalysis" class="btn btn-primary mb-4">Effectuer l'Analyse</button>
  
	  <!-- Résultat de l'analyse -->
	  <div v-if="result !== null" class="alert alert-info mt-4">
		<h3>Résultat de l'analyse:</h3>
		<p>{{ result }}</p>
	  </div>
	</div>
  </template>
  
  <script>
  import axios from 'axios';
  import NavBar from './NavBar.vue'; // Importation du NavBar
  export default {
	components: {
	   NavBar
	},
	data() {
	  return {
		cryptos: { cryptomonnaies: [] }, // Liste des cryptomonnaies récupérées depuis le localStorage
		selectedCryptoId: 0,
		dateMin: '2024-05-02T15:02',
		dateMax: this.getCurrentDate(),
		typeAnalyse: 'moyenne',
		result: null
	  };
	},
	created() {
	  // Charger les cryptomonnaies depuis le localStorage au démarrage
	  const storedData = localStorage.getItem('cryptos');
	  
	  if (storedData) {
		// Si les données sont présentes dans localStorage, les parser
		this.cryptos = JSON.parse(storedData);
	  } else {
		// Si aucune donnée n'est présente, vous pouvez soit charger un jeu de données par défaut
		console.log('Aucune donnée de cryptomonnaies trouvée dans le localStorage');
	  }
	},
	methods: {
		getCurrentDate() {
			const today = new Date();
			const year = today.getFullYear();
			const month = String(today.getMonth() + 1).padStart(2, '0');
			const day = String(today.getDate()).padStart(2, '0');
			const hours = String(today.getHours()).padStart(2, '0');
			const minutes = String(today.getMinutes()).padStart(2, '0');
			return `${year}-${month}-${day}T${hours}:${minutes}`;
		},
	  async performAnalysis() {
		try {
		  // Préparer les données pour l'API
		  const data = {
			dateMin: this.dateMin,
			dateMax: this.dateMax,
			typeAnalyse: this.typeAnalyse,
			cryptoId: this.selectedCryptoId
		  };
  
		  // Appel à l'API Symfony pour effectuer l'analyse
		  const response = await axios.post(
			"http://127.0.0.1:8000/api/utilisateurs/analyse",
			data
		  ); 
  
		  if (response.data.status === 'success') {
			this.result = response.data.result;
		  } else {
			this.result = 'Erreur lors de l\'analyse: ' + response.data.message;
		  }
		} catch (error) {
		  console.error('Erreur API:', error);
		  this.result = error.response.data.message;
		}
	  }
	}
  };
  </script>
  
  <style scoped>
  /* Ajoutez des styles supplémentaires si nécessaire, mais les styles de base sont couverts par Bootstrap */
  </style>
  