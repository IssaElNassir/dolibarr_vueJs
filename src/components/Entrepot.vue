<!-- /src/components/ListeDemandes.vue -->
<template>
		<NavBar /> <!-- Le menu de navigation -->
	<div class="container">
        <EntrepotForm /> <!-- Formulaire pour ajouter un nouvel entrepôt -->
		
		<h2 class="text-center">Liste des entrepots</h2>

		<!-- Affichage en cours de chargement -->
		<p v-if="loading">Chargement...</p>

		<!-- Affichage des erreurs -->
		<p v-if="error" class="error">{{ error }}</p>

		<!-- Affichage des demandes -->
		<div v-if="!loading && entrepots.length === 0">Aucune entrepot disponible.</div>

		 <div class="row">
			<div class="col-md-4 mb-3" v-for="entrepot in entrepots" :key="entrepot.id">
				<EntrepotList :entrepot="entrepot" />
			</div>
		</div>
	</div>
</template>

<script>
import { ref, onMounted, onUnmounted } from "vue";
import axios from "axios";
import NavBar from "./NavBar.vue";
import EntrepotList from "./sousComponent/entrepot/EntrepotList.vue";
import EntrepotForm from "./sousComponent/entrepot/EntrepotForm.vue";
import ImportCsv from "./import/ImportCsv.vue";

export default {
	components: { 
		NavBar,
		EntrepotList,
		ImportCsv,
        EntrepotForm },
	setup() {
		const entrepots = ref([]);
		const loading = ref(true);
		const error = ref(null);
		let intervalId = null;


		const fetchEntrepots = async () => {
			try {
				const response = await axios.get("/dolibarr/htdocs/api/index.php/warehouses");
				
					entrepots.value = response.data;
                    
			} catch (err) {
				error.value = "Erreur lors du chargement des entrepots.";
			} finally {
				loading.value = false;
			}
		};

		
		onMounted(() => {
			fetchEntrepots();
			intervalId = setInterval(fetchEntrepots, 3000); // Actualisation toutes les 5 secondes
		});

		onUnmounted(() => {
			clearInterval(intervalId); // Nettoyage de l'intervalle
		});

		return { entrepots, loading, error};
	}
};
</script>


<style scoped>

.error {
	color: red;
	font-weight: bold;
}
</style>
