<template>
	<NavBar /> 
	<div class="container">
		<div class="card my-4" v-if="utilisateur">
			<div class="card-header bg-primary text-white d-flex justify-content-between align-items-center">
				<h3>Historique</h3>
				<button v-if="selectedUserId" @click="resetUserSelection" class="btn btn-warning">
					Afficher tout
				</button>
			</div>

			<div class="card-body">
				<div class="row">  
					<!-- Formulaires de sélection des dates -->
					<div class="col-md-3">
						<label for="startDate">Date de début</label>
						<input type="datetime-local" v-model="startDate" id="startDate" class="form-control">
					</div>
					<div class="col-md-6">
						<label for="endDate">Date de fin</label>
						<input type="datetime-local" v-model="endDate" id="endDate" class="form-control">
					</div>
				</div>

				<!-- 🔹 Affichage des transactions sous forme de colonnes -->
				<div class="row mt-3" v-if="utilisateur.transactions.length > 0">
					<HistoriqueItem 
						v-for="(transaction, index) in utilisateur.transactions" 
						:key="index" 
						:index="index" 
						@click="selectUser(transaction.idUtilisateur)" 
						:transaction="transaction" 
						class="col-md-6"
					/>
				</div>
				
				<!-- 🔹 Affichage si aucune transaction n'est disponible -->
				<div v-else class="text-center mt-3">
					<p>Aucune transaction trouvée pour cette période.</p>
				</div>
			</div>
		</div>

		<!-- 🔹 Message de chargement si les données ne sont pas encore disponibles -->
		<div v-else class="text-center my-4">
			<p>Chargement des données...</p>
		</div>
	</div>
</template>


<script>
import axios from "axios";
import NavBar from "./NavBar.vue";
import HistoriqueItem from "./sousComponent/HistoriqueItem.vue";

export default {
	name: "ListeHistorique",
	components: {
		HistoriqueItem,
		NavBar
	},
	data() {
		return {
			utilisateur: null,
			intervalId: null,
			startDate: '2024-05-02T15:02',  // Définir directement la date de début
			endDate: '2025-05-06T15:02', 
			abortController: null,
			selectedUserId: null, // 🔹 Stocke l'ID de l'utilisateur sélectionné
		};
	},
	methods: {
		async fetchUtilisateur() {
			try {
				const payload = {
					dateDebut: this.startDate,
					dateFin: this.endDate
				};

				// 🔹 Si un utilisateur est sélectionné, utilise son ID dans le lien
				let lien = "http://127.0.0.1:8000/api/admins/transactions/date";
				if (this.selectedUserId) {
					lien = `http://127.0.0.1:8000/api/admins/transactions/date/${this.selectedUserId}`;
				}

				const response = await axios.post(lien, payload);
				this.utilisateur = response.data;
			} catch (error) {
				if (error.name !== 'AbortError') {
					console.error("Erreur lors du chargement des données :", error);
				}
			}
		},
		resetUserSelection() {
			this.selectedUserId = null;
			this.fetchUtilisateur();
		},

		// 🔹 Nouvelle méthode pour sélectionner un utilisateur et mettre à jour les données
		selectUser(idUtilisateur) {
			this.selectedUserId = idUtilisateur; // Met à jour l'ID sélectionné
			
			this.fetchUtilisateur(); // Recharge les données avec le nouvel ID
		},

		startPolling() {
			this.fetchUtilisateur();
			this.intervalId = setInterval(this.fetchUtilisateur, 3000);
		},

		stopPolling() {
			if (this.intervalId) {
				clearInterval(this.intervalId);
				this.intervalId = null;
			}
			if (this.abortController) {
				this.abortController.abort();
				this.abortController = null;
			}
		},
	},

	created() {
		this.abortController = new AbortController();
		this.fetchUtilisateur();
		this.startPolling();
	},
	beforeRouteLeave(to, from, next) {
		this.stopPolling();
		next();
	},
	beforeDestroy() {
		this.stopPolling();
	}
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
