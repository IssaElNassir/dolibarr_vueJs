<!-- /src/components/ListeDemandes.vue -->
<template>
		<NavBar /> <!-- Le menu de navigation -->
	<div class="container">
		<ProduitForm />
		<h2 class="text-center">Liste des produits</h2>

		<!-- Affichage en cours de chargement -->
		<p v-if="loading">Chargement...</p>

		<!-- Affichage des erreurs -->
		<p v-if="error" class="error">{{ error }}</p>

		<!-- Affichage des demandes -->
		<div v-if="!loading && produits.length === 0">Aucune produit disponible.</div>

		 <div class="row">
			<div class="col-md-4 mb-3" v-for="produit in produits" :key="produit.id">
				<ProduitList :produit="produit" :mouvements="mouvements" :warehouses="warehouses"/>
			</div>
		</div>
	</div>
</template>

<script>
import { ref, onMounted, onUnmounted } from "vue";
import NavBar from "./NavBar.vue";
import { loadEntity } from "../utils/import.js";
import ProduitList from "./sousComponent/produit/ProduitList.vue";
import ProduitForm from "./sousComponent/produit/ProduitForm.vue";

export default {
	components: { 
		NavBar,
		ProduitForm,
		ProduitList },
	setup() {
		const produits = ref([]);
		const mouvements = ref([]); 
		const warehouses = ref([]);
		const loading = ref(true);
		const error = ref(null);
		let intervalId = null;

		const fetchMouvements = async () => {
			try {
				mouvements.value = await loadEntity("stockmovements", {}, "product_id,warehouse_id,qty,datem,label,id"); // pas de filtre ici
			} catch (err) {
				error.value = "Erreur lors du chargement des mouvements.";
			} 
		};
		
		const fetchWarehouses = async () => {
			try {
				warehouses.value = await loadEntity("warehouses", {}, "label,id"); // pas de filtre ici
			} catch (err) {
				error.value = "Erreur lors du chargement des warehouses.";
			} 
		};
		const fetchProduits = async () => {
			try {
				const allProducts = await loadEntity("products", {}, "id,ref,label,stock_reel,finished,price");
				// Filtrer pour ne garder que les produits avec des références valides
				produits.value = allProducts.filter(product => {
					// Vérifier que la référence existe et n'est pas vide
					if (!product.ref || product.ref.trim() === "" || product.ref === "N/A") {
						return false;
					}
					
					// Vérifier que le label existe et n'est pas vide
					if (!product.label || product.label.trim() === "") {
						return false;
					}
					
					// Exclure les produits avec "produit inconnu" dans le nom
					if (product.label.toLowerCase().includes("produit inconnu")) {
						return false;
					}
					
					// Optionnel : ne garder que les références qui correspondent à un pattern valide
					// Accepte P1, P2, PF1, MATIERE1, etc. mais exclut les références génériques
					const invalidRefPatterns = [
						/^produit\s+inconnu/i,
						/^n\/a$/i,
						/^unknown/i,
						/^\s*$/,
						/^temp/i,
						/^test/i
					];
					
					const isInvalidRef = invalidRefPatterns.some(pattern => pattern.test(product.ref));
					if (isInvalidRef) {
						console.log(`Produit exclu - référence invalide: ${product.ref}`);
						return false;
					}
					
					return true;
				});
			} catch (err) {
				error.value = "Erreur lors du chargement des produits.";
			} finally {
				loading.value = false;
			}
		};

		
		onMounted(() => {
			fetchMouvements();
			fetchProduits();
			fetchWarehouses();
			intervalId = setInterval(fetchProduits, 3000); // Actualisation toutes les 5 secondes
		});

		onUnmounted(() => {
			clearInterval(intervalId); // Nettoyage de l'intervalle
		});

		return { produits, loading, error , mouvements, warehouses};
	}
};
</script>


<style scoped>

.error {
	color: red;
	font-weight: bold;
}
</style>
