<template>
	<NavBar /> <!-- Le menu de navigation -->
		<div class="container">
			<h2 class="text-center my-4">Somme des achat vente par Utilisateur</h2>
	
			<!-- Sélecteur de date -->
			<div class="mb-3">
				<label for="dateMax" class="form-label">Choisir une date</label>
				<input 
					type="datetime-local" 
					id="dateMax" 
					class="form-control"
					v-model="selectedDate"
				/>
			</div>
	
			<button @click="fetchTransactions" class="btn btn-primary mb-3">
				Charger les Transactions
			</button>
	
			<table class="table table-striped">
				<thead class="thead-dark">
					<tr>
						
						<th>Nom</th>
						<th>Email</th>
						<th>Somme Vente (€)</th>
						<th>Somme Achat (€)</th>
						<th>Somme Depot (€)</th>
						<th>Somme Retrait (€)</th>
						<th>Porte Feuille (€)</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="user in transactions" :key="user.idUtilisateur">
						
						<td>{{ user.nom }}</td>
						<td>{{ user.email }}</td>
						<td>{{ parseFloat(user.sommeVente || 0).toFixed(2) }} €</td>
						<td>{{ parseFloat(user.sommeAchat || 0).toFixed(2) }} €</td>
						<td>{{ parseFloat(user.sommeDepot || 0).toFixed(2) }} €</td>
						<td>{{ parseFloat(user.sommeRetrait || 0).toFixed(2) }} €</td>
						<td>{{ parseFloat(user.porteFeuille || 0).toFixed(2) }} €</td>
						

					</tr>
				</tbody>
			</table>
	
			<div v-if="errorMessage" class="alert alert-danger">
				{{ errorMessage }}
			</div>
		</div>
	</template>
	
	<script>
	import axios from "axios";
	import NavBar from './NavBar.vue'; // Importation du NavBar
	
	export default {
		components: {
		 NavBar
	},
		data() {
			return {
				selectedDate: this.getCurrentDate(), // Date par défaut : aujourd'hui
				transactions: [],
				errorMessage: "",
			};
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
			async fetchTransactions() {
				this.errorMessage = "";
				if (!this.selectedDate) {
					this.errorMessage = "Veuillez choisir une date.";
					return;
				}
	
				try {
					const response = await axios.post("http://127.0.0.1:8000/api/admins/transaction/sum", {
						dateMax: this.selectedDate, // Utilisation de la date sélectionnée
					});
					
					if (response.data.status === "success") {
						this.transactions = response.data.data;
					} else {
						this.errorMessage = "Erreur lors de la récupération des transactions.";
					}
				} catch (error) {
					this.errorMessage = "Impossible de charger les données.";
					console.error(error);
				}
			},
		},
	};
	</script>
	
	<style scoped>
	.container {
		max-width: 800px;
		margin: auto;
	}
	</style>
	