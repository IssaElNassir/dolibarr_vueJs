<template>
  <NavBar /> <!-- Le menu de navigation -->
  <div class="container">
    <div class="card my-4" v-if="utilisateur">
      <div class="card-header bg-primary text-white">
        <h3>Informations de l'utilisateur</h3>
      </div>
      <div class="card-body">
        <p><strong>ID :</strong> {{ utilisateur.idUtilisateur }}</p>
        <p><strong>Nom :</strong> {{ utilisateur.nom }}</p>
        <p><strong>Montant Total des Cryptos :</strong> {{ utilisateur.sommeMontantCrypto }} €</p>
        <p><strong>Montant Total des Soldes :</strong> {{ utilisateur.sommeMontantSolde }} €</p>
        <p><strong>Portefeuille Total :</strong> {{ utilisateur.porteFeuille }} €</p>

        <h4 class="mt-4">Détails des Soldes</h4>
        <table class="table table-striped">
          <thead>
            <tr>
              <th>#</th>
              <th>Crypto</th>
              <th>Quantité</th>
              <th>Cours (€)</th>
              <th>Montant (€)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(solde, index) in utilisateur.soldes" :key="index">
              <td>{{ index + 1 }}</td>
              <td>{{ solde.crypto }}</td>
              <td>{{ solde.quantite }}</td>
              <td>{{ solde.cours }}</td>
              <td>{{ solde.montant }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else class="text-center my-4">
      <p>Chargement des données...</p>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import NavBar from './NavBar.vue'; // Importation du NavBar

export default {
  name: "AccueilPage",
  data() {
    return {
      utilisateur: null, // Les données de l'utilisateur seront chargées ici
      intervalId: null, // ID pour le suivi de l'intervalle
      abortController: null, // Controller pour annuler les requêtes Axios
    };
  },
  methods: {
    async fetchUtilisateur() {
      try {
        const response = await axios.get("http://127.0.0.1:8000/api/utilisateurs/solde", {
          signal: this.abortController?.signal // Utilisation du signal pour annuler si nécessaire
        });
        this.utilisateur = response.data.data; // Assurez-vous que la réponse est correctement formatée
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error("Erreur lors du chargement des données :", error);
        }
      }
    },
    startAutoRefresh() {
      this.fetchUtilisateur(); // Charger immédiatement
      this.intervalId = setInterval(() => {
        this.fetchUtilisateur();
      }, 3000); 
    },
    stopAutoRefresh() {
      if (this.intervalId) {
        clearInterval(this.intervalId);
        this.intervalId = null;
      }

      // Annuler la requête si un processus est en cours
      if (this.abortController) {
        this.abortController.abort();
        this.abortController = null;
      }
    },
  },
  components: {
    NavBar,
  },
  created() {
    // Initialiser un AbortController à chaque création
    this.abortController = new AbortController();
    this.startAutoRefresh();
  },
  beforeRouteLeave(to, from, next) {
    // Avant de quitter la route, arrêter tous les processus
    this.stopAutoRefresh();
    next(); // Permet la navigation
  },
};
</script>

<style scoped>
.container {
  max-width: 800px;
  margin: auto;
}
</style>
