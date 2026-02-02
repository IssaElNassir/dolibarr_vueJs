<template>
  <div class="container mt-4">
    <h2 class="mb-4">Gestion des fabrications</h2>

    <!-- Bouton pour afficher/masquer le formulaire -->
    <button class="btn btn-success mb-3" @click="showForm = !showForm">
      {{ showForm ? 'Fermer le formulaire' : 'Ajouter une nouvelle ordre de fabrication' }}
    </button>

    <!-- Formulaire visible si showForm est vrai -->
    <form v-if="showForm" @submit.prevent="addFabrication">
        <div class="mb-3">
        <label for="fk_default_fabrication" class="form-label">Bom</label>
            <select v-model="fabrication.fk_bom" id="fk_default_fabrication" class="form-select" required>
                <!-- <option disabled value="">-- Choisir un entrepôt --</option> -->
                
                <option v-for="w in boms" :key="w.id" :value="w.id">
                {{ w.ref }} - {{ w.label }}
                </option>

            </select>
        </div>
        <div class="mb-3">
            <label for="price" class="form-label">Quantite</label>
            <input v-model.number="fabrication.quantite" id="price" class="form-control" type="number" step="0.01" required />
        </div>

      



      <button type="submit" class="btn btn-primary" :disabled="isSubmitting">Créer</button>
    </form>

    <div v-if="message" class="mt-3">
      <div :class="['alert', success ? 'alert-success' : 'alert-danger']">
        {{ message }}
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { addFabrication } from "../../../utils/fabrication.js";
// import { generateAutoRef } from "../../../utils/noteUtils.js";
export default {
  name: "FabricationForm",
  data() {
    return {
      showForm: false,
      isSubmitting: false,
      fabrication: {
        quantite: 1,
        fk_bom: null, // <-- Ajouté ici
      },
      boms: [], 

      message: "",
      success: false,
    };
  },
  mounted() {
  this.loadBoms();
    },

  methods: {
      async loadBoms() {
        const status = 1; // Pour ne récupérer que les boms actifs
        try {
          const response = await axios.get("/dolibarr/htdocs/api/index.php/boms", {
            headers: {
              DOLAPIKEY: "VOTRE_CLE_API",
            },
            params: { 
              sqlfilters: `status:=:'${status}'`,
              properties: "id,ref,label"  // <-- ici tu précises les champs
            },
          });

          // Tu n'auras que {id, ref, label} dans chaque objet
          this.boms = response.data;

        } catch (error) {
          console.error("Erreur lors du chargement des boms :", error);
        }
      },

    async addFabrication() {
        this.isSubmitting= true;
        // const bomId= await getById("boms", this.fabrication.fk_bom);
        
        
      try {
      
        this.success = addFabrication(this.fabrication.fk_bom,this.fabrication.quantite);
        this.message = "Fabrication ajouté avec succès.";
        
        this.isSubmitting=false;
        this.resetForm();
        this.showForm = false;
      } catch (error) {
        console.error("Erreur lors de l'ajout du fabrication :", error);
        this.message =
          error.response?.data?.error?.message || "Erreur lors de l'ajout du fabrication.";
        this.success = false;
      }
    },
    resetForm() {
      this.fabrication = {
        quantite: 1,
        fk_bom: null, // <-- Réinitialisé ici
      };
    },
  },
};
</script>