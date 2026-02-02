<template>
  <div class="row justify-content-md-center mt-5">
    <div class="col-4">
      <div class="card">
        <div class="card-body">
          <h5 class="card-title mb-4">Register</h5>
          <form @submit.prevent="registerAction">
            <!-- Affichage des erreurs API -->
            <p v-if="errorMessage" class="text-center">
              <small class="text-danger">{{ errorMessage }}</small>
            </p>

            <div class="mb-3">
              <label for="email" class="form-label">Email address</label>
              <input
                v-model="email"
                type="email"
                class="form-control"
                id="email"
                name="email"
                required
              />
            </div>
            <div class="mb-3">
              <label for="nom" class="form-label">Nom</label>
              <input
                v-model="nom"
                type="text"
                class="form-control"
                id="nom"
                name="nom"
                required
              />
            </div>
            <div class="mb-3">
              <label for="prenom" class="form-label">Prénom</label>
              <input
                v-model="prenom"
                type="text"
                class="form-control"
                id="prenom"
                name="prenom"
                required
              />
            </div>
            <div class="mb-3">
              <label for="password" class="form-label">Password</label>
              <input
                v-model="password"
                type="password"
                class="form-control"
                id="password"
                name="password"
                required
              />
            </div>
            <div class="d-grid gap-2">
              <button
                :disabled="isSubmitting"
                type="submit"
                class="btn btn-primary btn-block"
              >
                Register
              </button>
              <p class="text-center">
                Already have an account?
                <router-link to="login">Login here</router-link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

// Configuration de base d'Axios avec la variable d'environnement
axios.defaults.baseURL = import.meta.env.VITE_API_URL;

export default {
  name: "Inscription",
  data() {
    return {
      email: "",
      nom: "",
      prenom: "",
      password: "",
      errorMessage: "", // Nouvelle variable pour afficher l'erreur
      isSubmitting: false,
    };
  },
  methods: {
    registerAction() {
      this.isSubmitting = true;
      this.errorMessage = ""; // Réinitialiser l'erreur avant chaque soumission

      const payload = {
        email: this.email,
        nom: this.nom,
        prenom: this.prenom,
        mdp: this.password,
      };

      axios
        .post("/api/inscription/sinscrire", payload)
        .then((response) => {
          console.log("Réponse du serveur :", response);
          localStorage.setItem('confirmationUrl', response.data.lienValidation);
          this.$router.push({ path: '/confirmationInscription'});
        })
        .catch((error) => {
          console.error("Erreur complète :", error);
          this.isSubmitting = false;

          // Vérifier si l'API renvoie un message d'erreur et l'afficher
          if (error.response && error.response.data.message) {
            this.errorMessage = error.response.data.message;
          } else if (error.response && error.response.data.error) {
            this.errorMessage = error.response.data.error;
          } else {
            this.errorMessage = "Une erreur inconnue est survenue.";
          }
        });
    },
  },
};
</script>

<style>
/* Ajoutez des styles personnalisés si nécessaire */
</style>
