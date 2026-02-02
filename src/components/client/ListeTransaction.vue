<template>
	<NavBar /> <!-- Le menu de navigation -->
	<div class="container">
		<div class="card my-4" v-if="utilisateur">
			<div class="card-header bg-primary text-white">
				<h3>Listes des transactions</h3>
			</div>
			<div class="card-body">

				<div class="form-group">
					<label for="startDate">Date de début</label>
					<input type="datetime-local" v-model="startDate" id="startDate" class="form-control">
				</div>
				<div class="form-group">
					<label for="endDate">Date de fin</label>
					<input type="datetime-local" v-model="endDate" id="endDate" class="form-control">
				</div>
				<table class="table table-striped">
					<thead>
						<tr>
							<th>#</th>
							<th>Utilisateur</th>
							<th>Type</th>
							<th>Montant (€)</th>
							<th>Quantité</th>
							<th>Crypto</th>
							<th>Date</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="(transaction, index) in utilisateur.transactions" :key="index">
							<td>{{ index + 1 }}</td>
							<td>{{ transaction.nomUtilisateur }}</td>
							<td>{{ transaction.type }}</td>
							<td>{{ transaction.montant }}</td>
							<td>{{ transaction.quantite }}</td>
							<td>{{ transaction.crypto }}</td>
							<td>{{ transaction.date }}</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>

		<div v-else class="text-center my-4">
			<p>Chargement des données...</p>
		</div>
	</div>
</template>

<script>
import axios from "axios";
import NavBar from './NavBar.vue'; // Importation du NavBar

export default {
	name: "ListeTransaction",
	data() {
		return {
			utilisateur: null, // Les données de l'utilisateur seront chargées ici
			intervalId: null,   // Identifiant pour l'intervalle de mise à jour
			startDate: '2024-05-02T15:02',  // Définir directement la date de début
			endDate: '2025-05-06T15:02', 
			abortController: null, // Controller pour annuler les requêtes Axios
		};
	},
	methods: {
		async fetchUtilisateur() {
			try {
				const payload = {
					dateDebut: this.startDate,
						dateFin: this.endDate
      			};
				const response = await axios.post("http://127.0.0.1:8000/api/utilisateurs/transaction",payload);
				this.utilisateur = response.data; // Mise à jour des données de l'utilisateur
			} catch (error) {
				if (error.name !== 'AbortError') {
					console.error("Erreur lors du chargement des données :", error);
				}
			}
		},
		startPolling() {
			this.fetchUtilisateur(); // Charger immédiatement
			this.intervalId = setInterval(() => {
				this.fetchUtilisateur();
			}, 3000); // Actualisation toutes les 5 secondes
		},
		stopPolling() {
			if (this.intervalId) {
				clearInterval(this.intervalId); // Arrêter l'intervalle
				this.intervalId = null;
			}
			// Annuler la requête si un processus est en cours
			if (this.abortController) {
				this.abortController.abort();
				this.abortController = null;
			}
		},
	},
	components: {
		NavBar,
	},
	created() {
		// Initialiser un AbortController pour les requêtes Axios
		this.abortController = new AbortController();
		this.fetchUtilisateur(); // Charger les données initiales
		this.startPolling();     // Commencer le polling pour actualiser les données
	},
	beforeRouteLeave(to, from, next) {
		// Avant de quitter la route, arrêter tous les processus
		this.stopPolling();
		next(); // Permet la navigation
	},
	beforeDestroy() {
		// Arrêter le polling quand le composant est détruit
		this.stopPolling();
	},
	
};

</script>

<style scoped>
.container {
	max-width: 800px;
	margin: auto;
}
.table {
	margin-top: 20px;
}
</style>
