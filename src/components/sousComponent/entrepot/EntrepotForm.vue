<!-- {
  "ref": "ENTR001",
  "label": "Entrepôt Principal",
  "description": "Entrepôt pour les matières premières",
  "address": "Zone industrielle 1",
  "zip": "101",
  "town": "Antananarivo",
  "fk_country": "MG",
  "fk_state": "",
  "default": 1,
  "statut": 1,
  "fk_parent": 1
} -->
<template>
  <div class="container mt-4">
    <h2 class="mb-4">Gestion des entrepôts</h2>

    <!-- Bouton pour afficher/masquer le formulaire -->
    <button class="btn btn-success mb-3" @click="showForm = !showForm">
      {{ showForm ? 'Fermer le formulaire' : 'Ajouter un entrepôt' }}
    </button>

    <!-- Formulaire visible si showForm est vrai -->
    <form v-if="showForm" @submit.prevent="addWarehouse">

      <div class="mb-3">
        <label for="label" class="form-label">Nom</label>
        <input v-model="warehouse.label" id="label" class="form-control" required />
      </div>
      <div class="mb-3">
        <label for="lieu" class="form-label">lieu</label>
        <input v-model="warehouse.lieu" id="lieu" class="form-control" required />
      </div>

      <div class="mb-3">
        <label for="desc" class="form-label">Description</label>
        <textarea v-model="warehouse.desc" id="desc" class="form-control" rows="3"></textarea>
      </div>

      <div class="mb-3">
        <label for="default" class="form-label">Par défaut</label>
        <select v-model="warehouse.default" id="default" class="form-select">
          <option :value="1">Oui</option>
          <option :value="0">Non</option>
        </select>
      </div>

      <div class="mb-3">
        <label for="fk_parent" class="form-label">ID de l'entrepôt parent</label>
        <input v-model.number="warehouse.fk_parent" id="fk_parent" class="form-control" />
      </div>

      <button type="submit" class="btn btn-primary">Créer</button>
    </form>

    <div v-if="message" class="mt-3">
      <div v-if="success" class="alert alert-success">{{ message }}</div>
      <div v-else class="alert alert-danger">{{ message }}</div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
export default {
  name: "EntrepotForm",
  data() {
    return {
      showForm: false, // Gère l'affichage du formulaire
      warehouse: {
        lieu: "",
        label: "",
        desc: "",
        default: 1,
        fk_parent: null,
      },
      message: "",
      success: false,
    };
  },
  methods: {
    async addWarehouse() {
      try {
        let payload = {
          label: this.warehouse.label,
          lieu: this.warehouse.lieu,
          desc: this.warehouse.desc,
          default: this.warehouse.default,
          fk_parent: this.warehouse.fk_parent,
          statut: 1,
        };
        const response = await axios.post(
          "/dolibarr/htdocs/api/index.php/warehouses",
          payload,
          {
            headers: {
              DOLAPIKEY: "VOTRE_CLE_API",
              "Content-Type": "application/json",
            },
          }
        );
        this.message = "Entrepôt ajouté avec succès.";
        this.success = true;
        this.resetForm();
        this.showForm = false;
      } catch (error) {
        console.error("Erreur lors de l'ajout de l'entrepôt :", error);
        this.message =
          error.response?.data?.error?.message ||
          "Erreur lors de l'ajout de l'entrepôt.";
        this.success = false;
      }
    },
    resetForm() {
      this.warehouse = {
        lieu: "",
        label: "",
        desc: "",
        default: 1,
        fk_parent: null,
      };
    },
  },
};

</script>