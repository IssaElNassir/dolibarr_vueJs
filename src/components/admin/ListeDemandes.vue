<!-- /src/components/ListeDemandes.vue -->
<template>
		<NavBar /> <!-- Le menu de navigation -->
	<div class="container">
		<h2>Liste des demandes</h2>

		<!-- Affichage en cours de chargement -->
		<p v-if="loading">Chargement...</p>

		<!-- Affichage des erreurs -->
		<p v-if="error" class="error">{{ error }}</p>

		<!-- Affichage des demandes -->
		<div v-if="!loading && demandes.length === 0">Aucune demande en attente.</div>

		<DemandeCard
			v-for="demande in demandes"
			:key="demande.idDemande"
			:demande="demande"
			@accepter="accepter"
			@refuser="refuser"
		/>
	</div>
</template>

<script>
import { ref, onMounted, onUnmounted } from "vue";
import axios from "axios";
import DemandeCard from "./sousComponent/DemandeCard.vue";
import NavBar from "./NavBar.vue";
import { sendData } from "../../services/firebaseService";

export default {
	components: { 
		NavBar,
		DemandeCard },
	setup() {
		const demandes = ref([]);
		const loading = ref(true);
		const error = ref(null);
		let intervalId = null;
		let nomValidation="validation";

		const fetchDemandes = async () => {
			try {
				const response = await axios.get("http://localhost:8000/api/admins/listeDemande");
				if (response.data.status === "succes") {
					demandes.value = response.data.data;
				} else {
					throw new Error("Données non valides");
				}
			} catch (err) {
				error.value = "Erreur lors du chargement des demandes.";
			} finally {
				loading.value = false;
			}
		};

		// Actions Accepter / Refuser
		const accepter = async (id) => {
		try {
			
			
			const reponse =await axios.get(`http://127.0.0.1:8000/api/admins/validerDemandeSolde/${id}`);
			sendData(reponse.data.data,nomValidation);
			demandes.value = demandes.value.filter(d => d.idDemande !== id);
			alert("Demande acceptée !");
		} catch (error) {
			if (error.response && error.response.data && error.response.data.message) {
				alert("Erreur : " + error.response.data.message);
			} else {
				console.log(error);
				alert("Une erreur inconnue s'est produite.");
			}
		}
	};

	// Refuser une demande
	const refuser = async (id) => {
		try {
			const reponse=await axios.get(`http://127.0.0.1:8000/api/admins/refuserDemandeSolde/${id}`);
			sendData(reponse.data.data,nomValidation);
			demandes.value = demandes.value.filter(d => d.idDemande !== id);
			alert("Demande refusée !");
		} catch (error) {
			if (error.response && error.response.data && error.response.data.message) {
				alert("Erreur : " + error.response.data.message);
			} else {
				alert("Une erreur inconnue s'est produite.");
			}
		}
	};


		onMounted(() => {
			fetchDemandes();
			intervalId = setInterval(fetchDemandes, 3000); // Actualisation toutes les 5 secondes
		});

		onUnmounted(() => {
			clearInterval(intervalId); // Nettoyage de l'intervalle
		});

		return { demandes, loading, error, accepter, refuser };
	}
};
</script>


<style scoped>
.container {
	max-width: 600px;
	margin: auto;
	padding: 20px;
	font-family: Arial, sans-serif;
}

.error {
	color: red;
	font-weight: bold;
}
</style>
