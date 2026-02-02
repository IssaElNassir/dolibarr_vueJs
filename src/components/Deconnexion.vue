<template>
  <button @click="logout" class="btn-deconnexion">Se Déconnecter</button>
</template>

<script>
export default {
  name: 'Deconnexion',
  methods: {
    logout() {
      // Effacer les informations de session (par exemple, le token d'authentification)
      localStorage.removeItem('token'); // Ou toute autre méthode pour effacer les infos de session

      // Rediriger l'utilisateur vers la page d'accueil ou la page de connexion
      this.$router.push('/login'); // Vous pouvez changer le chemin de redirection si nécessaire
    }
  }
};
</script>

<style scoped>
/* Style du bouton de déconnexion */
.btn-deconnexion {
  background-color: #dc3545;
  color: white;
  border: none;
  padding: 8px 15px;
  cursor: pointer;
  font-size: 16px;
  border-radius: 4px;
}

.btn-deconnexion:hover {
  background-color: #c82333;
}
</style>
