<template>
  <NavBar /> <!-- Le menu de navigation -->
  <div class="container">
    <FabricationForm /> <!-- Formulaire pour ajouter une fabrication -->
  </div>

  <div v-if="!loading && fabrications.length === 0">Aucune fabrication disponible.</div>

  <div class="row">
    <div class="col-md-4 mb-3" v-for="fabrication in fabrications" :key="fabrication.id">
      <!-- Passe la liste des BOMs à chaque fabrication -->
      <FabricationList :fabrication="fabrication" :boms="boms" :products="products" />
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from "vue";
import { loadEntity } from "../utils/import.js";
import NavBar from "./NavBar.vue";
import FabricationForm from "./sousComponent/fabrication/FabricationForm.vue";
import FabricationList from "./sousComponent/fabrication/FabricationList.vue";

export default {
  data () {
    return {
    }
  },
  components: { 
    NavBar,
    FabricationList,
    FabricationForm
  },
  setup() {
    const fabrications = ref([]);
    const boms = ref([]); // 👈 ajout de l'array de BOMs
	const products = ref([]); // 👈 ajout de l'array de BOMs

    const loading = ref(true);
    const error = ref(null);
    let intervalId = null;

    // Récupérer les BOMs
	const fetchBoms = async () => {
		try {
			boms.value = await loadEntity("boms", {}, "id,ref,label"); // pas de filtre ici
			
		} catch (err) {
			console.error("Erreur lors du chargement des BOMs :", err);
		}
	};
	const fetchProducts = async () => {
		try {
			products.value = await loadEntity("products", {}, "id,ref,label"); // pas de filtre ici
			
		} catch (err) {
			console.error("Erreur lors du chargement des BOMs :", err);
		}
	};

	// Récupérer les ordres de fabrication (MOS)
	const fetchFabrications = async () => {
		try {
			fabrications.value = await loadEntity(
			"mos",
			{}, // pas de filtre par défaut, tu peux en ajouter si nécessaire
			"id,ref,fk_product,qty,status,mrptype,fk_bom"
			);

		} catch (err) {
			error.value = "Erreur lors du chargement des fabrications.";
			console.error(err);
		} finally {
			loading.value = false;
		}
	};


    const fetchAll = async () => {
      await fetchBoms();
	  await fetchProducts();
      await fetchFabrications();
    };

    onMounted(() => {
      fetchAll();
      intervalId = setInterval(fetchAll, 3000); 
    });

    onUnmounted(() => {
      clearInterval(intervalId);
    });

    return { fabrications, boms, loading, error , products};
  }
};
</script>

<style scoped>
.error {
  color: red;
  font-weight: bold;
}
</style>
