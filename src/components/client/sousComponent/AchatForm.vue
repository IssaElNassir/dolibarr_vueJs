<template>
	<div class="container mt-5">
		<div class="card">
			<div class="card-header bg-primary text-white">
				<h3>Effectuer une Transaction</h3>
			</div>
			<div class="card-body">
				<form @submit.prevent="submitAchat">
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
								{{ crypto.nom }} (Cours : {{ crypto.cours }} €)
							</option>
						</select>
					</div>

					<div class="mb-3">
						<label for="quantite" class="form-label">Quantité</label>
						<input
							type="number"
							id="quantite"
							v-model="quantite"
							class="form-control"
							placeholder="Entrez la quantité"
							min="1"
							required
						/>
					</div>

					<div class="d-flex justify-content-between">
						<button type="submit" class="btn btn-primary">
							Acheter
						</button>
						<button 
							@click="submitVente" 
							type="button" 
							class="btn btn-danger">
							Vendre
						</button>
					</div>
				</form>

				<div v-if="message" :class="`alert mt-3 ${messageClass}`">
					{{ message }}
				</div>
			</div>
		</div>
	</div>
</template>

<script>
import axios from "axios";
import { ref, watch } from "vue";

export default {
	name: "TransactionForm",
	props: {
		cryptomonnaiesProps: {
			type: Array,
			default: () => [],
		},
	},

	setup(props) {
		const cryptomonnaies = ref(props.cryptomonnaiesProps);
		const selectedCrypto = ref("");
		const quantite = ref("");
		const message = ref("");
		const messageClass = ref("");

		// Mise à jour de la liste des cryptomonnaies si la prop change
		watch(
			() => props.cryptomonnaiesProps,
			(newVal) => {
				cryptomonnaies.value = newVal;
			}
		);

		// Fonction pour effectuer un achat
		const submitAchat = async () => {
			if (!selectedCrypto.value || !quantite.value) {
				message.value = "Veuillez remplir tous les champs.";
				messageClass.value = "alert-danger";
				return;
			}

			const data = {
				idCrypto: selectedCrypto.value,
				quantite: parseInt(quantite.value),
			};

			try {
				const response = await axios.post(
					"http://127.0.0.1:8000/api/utilisateurs/achat",
					data
				);

				message.value = response.data.message;
				messageClass.value = "alert-success";
			} catch (error) {
				console.error("Erreur lors de l'achat :", error);
				message.value =
					error.response?.data?.message || "Une erreur est survenue.";
				messageClass.value = "alert-danger";
			}
		};

		// Fonction pour effectuer une vente
		const submitVente = async () => {
			if (!selectedCrypto.value || !quantite.value) {
				message.value = "Veuillez remplir tous les champs.";
				messageClass.value = "alert-danger";
				return;
			}

			const data = {
				idCrypto: selectedCrypto.value,
				quantite: parseInt(quantite.value),
			};

			try {
				const response = await axios.post(
					"http://127.0.0.1:8000/api/utilisateurs/vente",
					data
				);

				message.value = response.data.message;
				messageClass.value = "alert-success";
			} catch (error) {
				console.error("Erreur lors de la vente :", error);
				message.value =
					error.response?.data?.message || "Une erreur est survenue.";
				messageClass.value = "alert-danger";
			}
		};

		// Retourner toutes les méthodes et variables nécessaires
		return {
			cryptomonnaies,
			selectedCrypto,
			quantite,
			message,
			messageClass,
			submitAchat,
			submitVente,  // Assurez-vous de retourner la méthode submitVente
		};
	},
};
</script>

<style scoped>
.container {
	max-width: 600px;
	margin: auto;
}
</style>
