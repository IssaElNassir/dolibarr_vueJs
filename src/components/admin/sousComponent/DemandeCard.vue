<!-- /src/components/DemandeCard.vue -->
<template>
    <div class="demande-card">
      <p><strong>Utilisateur :</strong> {{ demande.utilisateur }}</p>
      <p><strong>Type :</strong> {{ demande.type }}</p>
      <p><strong>Montant :</strong> {{ demande.montant }} €</p>
      <p><strong>Date :</strong> {{ formatDate(demande.date) }}</p>
  
      <button @click="$emit('accepter', demande.idDemande)" class="btn accept">Accepter</button>
      <button @click="$emit('refuser', demande.idDemande)" class="btn refuse">Refuser</button>
    </div>
  </template>
  
  <script>
  export default {
    props: {
      demande: Object
    },
    methods: {
      formatDate(dateString) {
        return new Date(dateString).toLocaleString("fr-FR");
      }
    }
  };
  </script>
  
  <style scoped>
  .demande-card {
    border: 1px solid #ddd;
    padding: 15px;
    margin-bottom: 10px;
    border-radius: 5px;
    background: #f9f9f9;
  }
  
  .btn {
    padding: 8px 12px;
    margin: 5px;
    border: none;
    cursor: pointer;
    border-radius: 5px;
  }
  
  .accept {
    background-color: #4CAF50;
    color: white;
  }
  
  .refuse {
    background-color: #f44336;
    color: white;
  }
  </style>
  