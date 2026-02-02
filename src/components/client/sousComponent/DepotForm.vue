<template>
  <div class="container mt-5">
    <div class="card">
      <div class="card-header bg-success text-white">
        <h3>Effectuer une demande de  Dépôt</h3>
      </div>
      <div class="card-body">
        <form @submit.prevent="submitDepot">
          <div class="mb-3">
            <label for="montant" class="form-label">Montant du Dépôt</label>
            <input
              type="number"
              id="montant"
              v-model="montant"
              class="form-control"
              placeholder="Entrez le montant"
              min="1"
              required
            />
          </div>

          <button type="submit" class="btn btn-success">
            Déposer
          </button>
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
import { ref } from "vue";

export default {
  name: "DepotForm",
  setup() {
    const montant = ref("");
    const message = ref("");
    const messageClass = ref("");

    const submitDepot = async () => {
      if (!montant.value) {
        message.value = "Veuillez saisir un montant.";
        messageClass.value = "alert-danger";
        return;
      }

      const data = {
        montant: parseFloat(montant.value),
      };

      try {
        const response = await axios.post(
          "http://127.0.0.1:8000/api/utilisateurs/demandeDepot",
          data
        );

        message.value = response.data.message;
        messageClass.value = "alert-success";
      } catch (error) {
        console.error("Erreur lors du dépôt :", error);
        message.value =
          error.response?.data?.message || "Une erreur est survenue.";
        messageClass.value = "alert-danger";
      }
    };

    return {
      montant,
      message,
      messageClass,
      submitDepot,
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
