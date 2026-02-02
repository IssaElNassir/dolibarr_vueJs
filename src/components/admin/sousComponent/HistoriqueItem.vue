<template>
	<div class="transaction-card" :class="transaction.type" >
	  <p><strong>nom :</strong> {{ transaction.nomUtilisateur }}</p>
	  <p><strong>Type :</strong> {{ transaction.type }}</p>
	  <p><strong>Montant :</strong> {{ transaction.montant }} {{ transaction.crypto }}</p>
	  <p><strong>Quantité :</strong> {{ transaction.quantite }}</p>
	  <p><strong>Date :</strong> {{ formattedDate }}</p>
  

	  <img :src="imageUrl" alt="Image de cryptomonnaie" class="transaction-image" v-if="imageUrl"/>
	</div>
  </template>
  
  <script>
import { getImageUrlFromFirestore } from "../../../services/firebaseService";  // Assurez-vous que le chemin est correct

export default {
  props: {
    transaction: Object
  },
  data() {
    return {
      imageUrl: null  // Initialisation de l'URL de l'image
    };
  },
  computed: {
    formattedDate() {
      return new Date(this.transaction.date).toLocaleString();
    }
  },
  watch: {
    // Surveille tout changement de `transaction`
    transaction: {
      deep: true,  // Permet de détecter les changements dans les objets imbriqués
      immediate: true,  // Exécute la fonction dès le montage du composant
      handler(newTransaction) {
        if (newTransaction && newTransaction.email) {
          this.fetchImage(newTransaction.email);
        }
      }
    }
  },
  methods: {
    async fetchImage(email) {
      try {
        const nameDb = "users";
        const url = await getImageUrlFromFirestore(nameDb, email);
        this.imageUrl = url;
      } catch (error) {
        console.log("Erreur lors de la récupération de l'image:", error);
        this.imageUrl = null; // Remettre à null en cas d'erreur
      }
    }
  }
};
</script>

  
  <style scoped>
  .transaction-card {
	border: 1px solid #ddd;
	padding: 10px;
	border-radius: 5px;
	margin-bottom: 10px;
	box-shadow: 2px 2px 5px rgba(0, 0, 0, 0.1);
  }
  .retrait {
	background-color: #ffebee;
	border-left: 5px solid #d32f2f;
  }
  .depot {
	background-color: #e8f5e9;
	border-left: 5px solid #388e3c;
  }
  .achat {
	background-color: #e3f2fd;
	border-left: 5px solid #1976d2;
  }
  .vente {
	background-color: #f3e5f5;
	border-left: 5px solid #8e24aa;
  }
  .transaction-image {
	width: 100px;  /* Ajuste la taille de l'image */
	height: 100px;
	object-fit: cover;
	border-radius: 5px;
	margin-top: 10px;
  }
  </style>
  