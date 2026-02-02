<template>
  <div class="container mt-4">
    <h2 class="mb-4">Gestion des produits</h2>

    <!-- Bouton pour afficher/masquer le formulaire -->
    <button class="btn btn-success mb-3" @click="showForm = !showForm">
      {{ showForm ? 'Fermer le formulaire' : 'Ajouter un produit' }}
    </button>

    <!-- Formulaire visible si showForm est vrai -->
    <form v-if="showForm" @submit.prevent="addProduct">

      <div class="mb-3">
        <label for="ref" class="form-label">Référence</label>
        <input v-model="product.ref" id="ref" class="form-control" required />
      </div>

      <div class="mb-3">
        <label for="label" class="form-label">Nom</label>
        <input v-model="product.label" id="label" class="form-control" required />
      </div>

      <div class="mb-3">
        <label for="description" class="form-label">Description</label>
        <textarea v-model="product.description" id="description" class="form-control" rows="3"></textarea>
      </div>

      <div class="mb-3">
        <label for="type" class="form-label">Type</label>
        <select v-model.number="product.type" id="type" class="form-select">
          <option :value="0">Produit</option>
          <option :value="1">Service</option>
        </select>

      </div>
      <div class="mb-3">
        <label for="type" class="form-label">Nature</label>
        <select v-model.number="product.nature" id="type" class="form-select">
            <option :value="-1">Aucun</option>
          <option :value="0">Matiere Premiere</option>
          <option :value="1">Produit finie</option>
        </select>
        
      </div>

      <div class="mb-3">
        <label for="price" class="form-label">Prix HT</label>
        <input v-model.number="product.price" id="price" class="form-control" type="number" step="0.01" required />
      </div>

      <div class="mb-3">
        <label for="tva_tx" class="form-label">TVA (%)</label>
        <input v-model.number="product.tva_tx" id="tva_tx" class="form-control" type="number" step="0.01" required />
      </div>
      <div class="mb-3">
        <label for="fk_default_warehouse" class="form-label">Entrepôt</label>
        <select v-model="product.fk_default_warehouse" id="fk_default_warehouse" class="form-select" required>
            <!-- <option disabled value="">-- Choisir un entrepôt --</option> -->
              <option :value="null">Aucun entrepôt</option>
            <option v-for="w in warehouses" :key="w.id" :value="w.id">
            {{ w.label }}
            </option>
            </select>
        </div>


      <button type="submit" class="btn btn-primary">Créer</button>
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

export default {
  name: "ProduitForm",
  data() {
    return {
      showForm: false,
      product: {
        ref: "",
        label: "",
        description: "",
        type: 0, // 0 = produit, 1 = service
        price: 0,
        nature: -1, // -1 = Aucun, 0 = Matiere Premiere, 1 = Produit finie
        tva_tx: 20,
        fk_default_warehouse: null, // <-- Ajouté ici
      },
      warehouses: [], // liste des entrepôts récupérés

      message: "",
      success: false,
    };
  },
  mounted() {
  this.loadWarehouses();
    },

  methods: {
      async loadWarehouses() {
        try {
        const response = await axios.get("/dolibarr/htdocs/api/index.php/warehouses", {
            headers: {
            DOLAPIKEY: "VOTRE_CLE_API",
            },
        });
        this.warehouses = response.data;
        } catch (error) {
        console.error("Erreur lors du chargement des entrepôts :", error);
        }
      },
    async addProduct() {
      try {
        const payload = {
          ref: this.product.ref,
          label: this.product.label,
          description: this.product.description,
          type: this.product.type,
          price: this.product.price,
          tva_tx: this.product.tva_tx,
          finished: this.product.nature != -1 ? this.product.nature : null, 
          status: 1,
          fk_default_warehouse: this.product.fk_default_warehouse,
          status_buy: 1,
        };

        await axios.post("/dolibarr/htdocs/api/index.php/products", payload, {
          headers: {
            DOLAPIKEY: "VOTRE_CLE_API",
            "Content-Type": "application/json",
          },
        });

        this.message = "Produit ajouté avec succès.";
        this.success = true;
        this.resetForm();
        this.showForm = false;
      } catch (error) {
        console.error("Erreur lors de l'ajout du produit :", error);
        this.message =
          error.response?.data?.error?.message || "Erreur lors de l'ajout du produit.";
        this.success = false;
      }
    },
    resetForm() {
      this.product = {
        ref: "",
        label: "",
        description: "",
        type: 0,
        price: 0,
        nature: -1,
        tva_tx: 20,
        fk_default_warehouse: null, // <-- Réinitialisé ici
      };
    },
  },
};
</script>