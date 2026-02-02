<template>
  <div class="container">
    <NavBar />
    <div class="anatiny">
        <div class="card">
        <div class="card-header bg-secondary text-white">
            <h3>Effectuer une demande</h3>
        </div>
        <div class="card-body">
            <!-- Boutons pour basculer entre Dépôt et Retrait -->
            <div class="btn-group w-100 mb-3">
            <button
                class="btn"
                :class="{ 'btn-primary': transactionType === 'depot', 'btn-outline-primary': transactionType !== 'depot' }"
                @click="transactionType = 'depot'"
            >
                Dépôt
            </button>
            <button
                class="btn"
                :class="{ 'btn-warning': transactionType === 'retrait', 'btn-outline-warning': transactionType !== 'retrait' }"
                @click="transactionType = 'retrait'"
            >
                Retrait
            </button>
            </div>

            <!-- Affichage du composant en fonction du type de transaction -->
            <DepotForm v-if="transactionType === 'depot'" @transactionSuccess="handleTransactionSuccess" />
            <RetraitForm v-else @transactionSuccess="handleTransactionSuccess" />

            <!-- Message de confirmation après une transaction -->
            <div v-if="message" :class="`alert mt-3 ${messageClass}`">
            {{ message }}
            </div>
        </div>
        </div>
    </div>
  </div>
</template>

<script>
import { ref } from "vue";
import NavBar from "./NavBar.vue";
import DepotForm from "./sousComponent/DepotForm.vue";
import RetraitForm from "./sousComponent/RetraitForm.vue";

export default {
  name: "Demande",
  components: {
    DepotForm,
    RetraitForm,
    NavBar,
  },
  setup() {
    const transactionType = ref("depot"); // Par défaut, l'onglet Dépôt est sélectionné
    const message = ref("");
    const messageClass = ref("");

    const handleTransactionSuccess = (msg, isSuccess) => {
      message.value = msg;
      messageClass.value = isSuccess ? "alert-success" : "alert-danger";
    };

    return {
      transactionType,
      message,
      messageClass,
      handleTransactionSuccess,
    };
  },
};
</script>

<style scoped>
.anatiny {
  max-width: 600px;
  margin: auto;
}
</style>
