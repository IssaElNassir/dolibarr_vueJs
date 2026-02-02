<template>
	<NavBar /> 
	<div class="container">
		<!-- Sélection de la cryptomonnaie -->
		<div class="mb-3">
			<label for="cryptoSelect" class="form-label">Cryptomonnaie</label>
			<select
				id="cryptoSelect"
				v-model="selectedCrypto"
				class="form-select"
				required
			>
				<option value="" disabled>-- Sélectionnez une cryptomonnaie --</option>
				<option
					v-for="crypto in cryptomonnaies"
					:key="crypto.id"
					:value="crypto.id"
				>
					{{ crypto.nom }}
				</option>
			</select>
		</div>

		<!-- Sélection de l'utilisateur -->
		<div class="mb-3">
			<label for="userSelect" class="form-label">Utilisateur</label>
			<select
				id="userSelect"
				v-model="selectedUser"
				class="form-select"
				required
			>
				<option value="" disabled>-- Sélectionnez un utilisateur --</option>
				<option
					v-for="user in utilisateurs"
					:key="user.idUtilisateur"
					:value="user.idUtilisateur"
				>
					{{ user.nomUtilisateur }}
				</option>
			</select>
		</div>

		<!-- Historique -->
		<div class="row" v-if="utilisateur">
			<div class="card-header bg-primary text-white">
				<h3>Historique</h3>
			</div>
			<div class="card-body">
				<!-- Affichage des transactions en lignes -->
				<div class="row mt-3">
					<!-- Affichage de chaque transaction dans une colonne -->
					<HistoriqueItem 
						v-for="(transaction, index) in utilisateur.transactions" 
						:key="index" 
						:transaction="transaction" 
						class="col-md-6"
					/>
				</div>
			</div>
		</div>

		<!-- Message de chargement -->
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
	name: "UtilisateurCrypto",
	components: {
		HistoriqueItem,
		NavBar
	},
	data() {
		return {
			utilisateur: null,
			intervalId: null,
			selectedCrypto:null,
			selectedUser:null,
			
			abortController: null,
			cryptomonnaies: [],
			utilisateurs: [],
			
		};
	},
	methods: {
		async fetchData() {
			try {
				// Récupérer la liste des cryptos
				const cryptoResponse = await axios.get("http://127.0.0.1:8000/api/utilisateurs/cryptomonnaies");
				this.cryptomonnaies = cryptoResponse.data.cryptomonnaies;

				// Récupérer la liste des utilisateurs
				const userResponse = await axios.get("http://127.0.0.1:8000/api/admins/utilisateurs");
				this.utilisateurs = userResponse.data.utilisateurs;
			} catch (error) {
				console.error("Erreur lors du chargement des données :", error);
			}
		},
		async fetchUtilisateur() {
			if (!this.selectedUser || !this.selectedCrypto) return; // Ne pas exécuter si l'un des deux est null
			try {

				const url = `http://127.0.0.1:8000/api/admins/transactions/utilisateur/${this.selectedUser}/crypto/${this.selectedCrypto}`;
				console.log(url);
				const response = await axios.get(url);

				this.utilisateur = response.data;
			} catch (error) {
				if (error.name !== 'AbortError') {
					console.error("Erreur lors du chargement des données :", error);
				}
			}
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
		this.fetchData();
		this.fetchUtilisateur();
		this.startPolling();
	},
	// Ajout d'un watch sur selectedUser et selectedCrypto → Dès que les deux sont sélectionnés, l'API est appelée.
	// watch: {
	// 	selectedUser: "fetchUtilisateur",
	// 	selectedCrypto: "fetchUtilisateur"
	// },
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
