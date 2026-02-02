<template>
	<NavBar /> <!-- Le menu de navigation -->
	<div class="container mt-4">
	  <h2 class="text-center text-primary mb-4">Graphique du cours des cryptomonnaies</h2>
  
	  <!-- Affichage du message d'erreur -->
	  
  
	  <!-- Sélecteur de cryptomonnaie -->
	  <div class="mb-3 text-center">
		<label for="cryptoSelect" class="form-label fw-bold">Sélectionnez une cryptomonnaie :</label>
		<select v-model="selectedIdCrypto" id="cryptoSelect" class="form-select w-50 mx-auto">
		  <option v-for="(crypto, i) in cryptos.cryptomonnaies" :key="crypto.id" :value="i">
			{{ crypto.name }}
		  </option>
		</select>
	  </div>
  
	  <!-- Graphique -->
	  <div class="card shadow-lg p-4">
		<Line v-if="chartData" :data="chartData" class="w-100" />
	  </div>
  
	  <!-- Achat/Vente -->
	  <div class="text-center mt-3" v-if="selectedIdCrypto!==null">
		<div v-if="errorMessage" class="alert alert-danger" role="alert">
			{{ errorMessage }}
		</div>
		<div v-if="successMessage" class="alert alert-success" role="alert">
			{{ successMessage }}
		</div>
		<input type="number" v-model.number="quantity" class="form-control w-50 mx-auto mb-2" placeholder="Quantité" min="1">
		<button class="btn btn-success me-2" @click="submitAchat" :disabled="isProcessing">Acheter</button>
		<button class="btn btn-danger" @click="submitVente" :disabled="isProcessing">Vendre</button>

	  </div>
	</div>
  </template>
  
  <script>
  import { watch, onMounted, onUnmounted } from 'vue';
  import { sendData } from "../../services/firebaseService";
  import { Line } from 'vue-chartjs';
  import axios from 'axios';
  import NavBar from './NavBar.vue'; // Importation du NavBar
  import {
	Chart as ChartJS,
	Title,
	Tooltip,
	Legend,
	LineElement,
	CategoryScale,
	LinearScale,
	PointElement
  } from 'chart.js';
  
  ChartJS.register(Title, Tooltip, Legend, LineElement, CategoryScale, LinearScale, PointElement);
  
  export default {
	components: {
	  Line,
	  NavBar
	},
	data() {
	  return {
		cryptos: { cryptomonnaies: [] },
		selectedCrypto: null,
		selectedIdCrypto: null,
		chartData: { labels: [], datasets: [] },
		errorMessage: null,  // Message d'erreur
		successMessage:null,
		intervalId: null,
		isProcessing: false,
		nomOperation:"operation",
		quantity: 1 // Quantité par défaut
	  };
	},
	methods: {
	  // Charger les données depuis localStorage
	  loadData() {
		const storedData = localStorage.getItem("cryptos");
		if (storedData) {
		  try {
			this.cryptos = JSON.parse(storedData);
			if (this.cryptos.cryptomonnaies.length > 0) {
			  if (!this.selectedCrypto) {
				this.selectedCrypto = this.cryptos.cryptomonnaies[0];
			  }
			  this.selectedCrypto = this.cryptos.cryptomonnaies[this.selectedIdCrypto];
			  this.updateChartData(this.selectedCrypto);
			} else {
			  this.errorMessage = 'Aucune cryptomonnaie disponible dans les données.';
			}
		  } catch (e) {
			this.errorMessage = 'Erreur de formatage des données stockées.';
		  }
		} else {
		  this.errorMessage = 'Aucune donnée de cryptomonnaie trouvée.';
		}
	  },
	  
	  // Mettre à jour le graphique quand la cryptomonnaie change
	//   updateChartData(crypto) {
	// 	if (!crypto) return;
	// 	this.chartData = {
	// 	  labels: crypto.history.map(h => new Date(h.timestamp * 1000).toLocaleTimeString()),
		  
	// 	  datasets: [{
	// 		label: `Prix de ${crypto.name}`,
	// 		data: crypto.history.map(h => parseFloat(h.price)),
	// 		borderColor: '#007bff',
	// 		backgroundColor: 'rgba(0, 123, 255, 0.2)',
	// 		fill: true,
	// 		tension:0.2
	// 	  }]
	// 	};
	//   },
	updateChartData(crypto) {
		if (!crypto) return;

		// Calculez l'écart entre les points de données
		const firstTimestamp = crypto.history[0].timestamp; // Timestamp du premier point
		const labels = crypto.history.map(h => (h.timestamp - firstTimestamp)); // Calculer l'écart en minutes (ou autres unités)
		
		this.chartData = {
			labels: labels, // Utilisez les écarts calculés comme labels
			datasets: [{
			label: `Prix de ${crypto.name}`,
			data: crypto.history.map(h => parseFloat(h.price)),
			borderColor: '#007bff',
			backgroundColor: 'rgba(0, 123, 255, 0.2)',
			fill: true,
			tension: 0.2
			}]
		};
	},


	  // Fonction pour effectuer un achat
	  async submitAchat() {
		
		this.errorMessage=null;
		this.successMessage=null;
		if (!this.selectedCrypto || !this.quantity) {
		  this.errorMessage = "Veuillez remplir tous les champs.";
		  return;
		}
		this.isProcessing=true;
		const data = {
		  idCrypto: this.selectedCrypto.id,
		  quantite: this.quantity
		};
  
		try {
		  const response = await axios.post(
			"http://127.0.0.1:8000/api/utilisateurs/achat",
			data
		  );
		  sendData(response.data.operation,this.nomOperation);
  
		  this.successMessage = response.data.message;
		} catch (error) {
		  console.error("Erreur lors de l'achat :", error);
		  this.errorMessage = error.response?.data?.message || "Une erreur est survenue.";
		}
		finally{
			this.isProcessing=false;
		}
	  },
  
	  // Fonction pour effectuer une vente
	  async submitVente() {
		this.errorMessage=null;
		this.successMessage=null;
		if (!this.selectedCrypto || !this.quantity) {
		  this.errorMessage = "Veuillez remplir tous les champs.";
		  return;
		}
		this.isProcessing=true;
  
		const data = {
		  idCrypto: this.selectedCrypto.id,
		  quantite: this.quantity
		};
  
		try {
		  const response = await axios.post(
			"http://127.0.0.1:8000/api/utilisateurs/vente",
			data
		  );
		  sendData(response.data.operation,this.nomOperation);
		  this.successMessage = response.data.message;
		} catch (error) {
		  console.error("Erreur lors de la vente :", error);
		  this.errorMessage = error.response?.data?.message || "Une erreur est survenue.";
		}
		finally{
			this.isProcessing=false;
		}
	  }
	},
	watch: {
	  selectedCrypto(newCrypto) {
		this.updateChartData(newCrypto);
	  }
	},
	mounted() {
	  this.loadData();
	  this.intervalId = setInterval(this.loadData, 600);
	},
	beforeUnmount() {
	  if (this.intervalId) {
		clearInterval(this.intervalId);
	  }
	}
  };
  </script>
  
  <style>
  .container {
	max-width: 800px;
  }
  .card {
	border-radius: 10px;
  }
  </style>
  