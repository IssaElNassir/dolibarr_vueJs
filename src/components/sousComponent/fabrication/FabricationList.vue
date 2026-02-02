<template>
  <div class="card h-100">
    <div id="fabrication-card" class="card-body">
      <p><strong>Ref :</strong> {{ fabrication.ref }}</p>
      <p><strong>Nomenclature :</strong> {{ bomLabel }}</p>
      <p><strong>Type :</strong> {{ typeLabel }} </p>
      <p><strong>Produit:</strong> {{ productLabel }}</p>
      <p><strong>Quantité:</strong> {{ fabrication.qty }}</p>
      <p><strong>Statut:</strong> {{ statusLabel }}</p>

      <!-- Boutons selon le statut -->
      <div class="mt-2">
        <button 
          v-if="fabrication.status === 0" 
          @click="validateMO(fabrication.id)"
          class="btn btn-success btn-sm"
        >
          Valider la MO
        </button>

        <button 
          v-else-if="fabrication.status === 1" 
          @click="produceAndConsume(fabrication.id,fabrication.ref)"
          class="btn btn-primary btn-sm"
        >
          Produire et Consommer tous
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { produceAndConsume, validateMO } from  "../../../utils/fabrication.js";;


export default {
  props: {
    fabrication: Object,
    boms: Array,
    products: Array
  },
  computed: {
    typeLabel() {
      const statusMap = { 0: "fabrication", 1: "déassemblage" };
      return statusMap[this.fabrication.mrptype] || "Inconnu";
    },
    statusLabel() {
      const statusMap = { 0: "Brouillon", 1: "Validé", 2: "En cours", 3: "Fabriqué", 9: "Annulé" };
      return statusMap[this.fabrication.status] || "Inconnu";
    },
    bomLabel() {
      const bom = this.boms.find(b => String(b.id) === String(this.fabrication.fk_bom));
      return bom ? `${bom.ref} - ${bom.label}` : "Inconnu";
    },
    productLabel() {
      const product = this.products.find(p => Number(p.id) === Number(this.fabrication.fk_product));
      return product ? `${product.ref} - ${product.label}` : "Inconnu";
    }
  },
  methods: {
    async validateMO(moId) {
      try {
        validateMO(moId);
        alert("MO validée avec succès !");
        this.fabrication.status = 1; 
      } catch (error) {
        console.error("Erreur lors de la validation de la MO :", error);
        alert("Erreur lors de la validation de la MO");
      }
    },

    async produceAndConsume(moId,fabRef) {
      try {
        await produceAndConsume(moId,fabRef);
        alert("Production et consommation effectuées !");
        this.fabrication.status = 3; // Mettre à jour localement le statut si nécessaire
      } catch (error) {
        console.error("Erreur lors de la production/consommation :", error);
        var message=error.response?.data?.error?.message ||"Erreur lors de la production/consommation";
        alert(message);
      }
    }
  }
};
</script>

<style scoped>
#fabrication-card {
  border: 1px solid #ddd;
  padding: 10px;
  border-radius: 5px;
  margin-bottom: 10px;
  box-shadow: 2px 2px 5px rgba(0, 0, 0, 0.1);
}
.btn {
  margin-right: 5px;
}
</style>
