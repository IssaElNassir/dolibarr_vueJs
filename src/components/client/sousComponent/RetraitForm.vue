<template>
  <div class="container mt-5">
    <div class="card">
      <div class="card-header bg-warning text-dark">
        <h3>Effectuer une demande de Retrait</h3>
      </div>
      <div class="card-body">
        <form @submit.prevent="submitRetrait">
          <div class="mb-3">
            <label for="montant" class="form-label">Montant du Retrait</label>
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

          <button type="submit" class="btn btn-warning text-dark">
            Retirer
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
  name: "RetraitForm",
  setup() {
    const montant = ref("");
    const message = ref("");
    const messageClass = ref("");

    const submitRetrait = async () => {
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
          "http://127.0.0.1:8000/api/utilisateurs/demandeRetrait",
          data
        );

        message.value = response.data.message;
        messageClass.value = "alert-success";
      } catch (error) {
        console.error("Erreur lors du retrait :", error);
        message.value =
          error.response?.data?.message || "Une erreur est survenue.";
        messageClass.value = "alert-danger";
      }
    };

    return {
      montant,
      message,
      messageClass,
      submitRetrait,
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
