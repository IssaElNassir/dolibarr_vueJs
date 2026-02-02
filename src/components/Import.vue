<template>
  <NavBar /> 
  <div class="container mt-4">
    <h2 class="mb-4">Importer des fichiers CSV</h2>

    <form @submit.prevent="submitImport">
      <div class="mb-3">
        <label>Fichier BOM :</label>
        <input
          type="file"
          @change="onFileChange1"
          accept=".csv"
          class="form-control"
          required
        />
      </div>

      <div class="mb-3">
        <label>Fichier Données :</label>
        <input
          type="file"
          @change="onFileChange2"
          accept=".csv"
          class="form-control"
          required
        />
      </div>

      <button type="submit" class="btn btn-primary mb-3" :disabled="isSubmitting">
        Importer les fichiers
      </button>
    </form>

          
      <button  
              @click="resetData()"
                class="btn btn-danger btn-sm" :disabled="isSubmitting"
              >
          ResetData
        </button>
    <div v-if="message" class="mt-3">
      <div :class="['alert', success ? 'alert-success' : 'alert-danger']">
        {{ message }}
      </div>
    </div>
  </div>
</template>

<script>
import Papa from "papaparse";
import NavBar from "./NavBar.vue";
import { processJsonAndInsert, importBom , resetData} from "../utils/import.js";

export default {
  name: "Import",
  components: { NavBar },
  data() {
    return {
      isSubmitting: false,
      csvFile1: null, // fichier BOM
      csvFile2: null, // fichier données
      message: "",
      success: false,
    };
  },
  methods: {
    onFileChange1(event) {
      const file = event.target.files[0];
      if (!file) {
        this.csvFile1 = null;
        return;
      }

      const reader = new FileReader();
      reader.onload = e => {
        this.csvFile1 = e.target.result; // contient le texte du CSV
        console.log("✅ Fichier 1 chargé :", this.csvFile1);
      };
      reader.onerror = e => {
        console.error("❌ Erreur lecture fichier 1 :", e);
        this.csvFile1 = null;
      };
      reader.readAsText(file);
    },

    onFileChange2(event) {
      const file = event.target.files[0];
      if (!file) {
        this.csvFile2 = null;
        return;
      }

      const reader = new FileReader();
      reader.onload = e => {
        this.csvFile2 = e.target.result; // contient le texte du CSV
        console.log("✅ Fichier 2 chargé :", this.csvFile2);
      };
      reader.onerror = e => {
        console.error("❌ Erreur lecture fichier 2 :", e);
        this.csvFile2 = null;
      };
      reader.readAsText(file);
    },


    async submitImport() {
      if (!this.csvFile1 || !this.csvFile2) {
        this.message = "Veuillez sélectionner les deux fichiers CSV.";
        this.success = false;
        return;
      }

      this.isSubmitting = true;
      this.message = "Importation en cours...";

      try {
        // Traitement du fichier 2 (données)
        const dataFile2 = await this.parseCSV(this.csvFile2);
        await processJsonAndInsert(dataFile2);
        // Traitement du fichier 1 (BOM)
        const bomData = await this.parseCSV(this.csvFile1);
        await importBom(bomData);

        

        this.message = "Tous les fichiers ont été importés avec succès.";
        this.success = true;
      } catch (err) {
        console.error("Erreur lors de l'import :", err);
        this.message = "Erreur lors de l'importation. Vérifiez la console pour plus de détails.";
        this.success = false;
      } finally {
        this.isSubmitting = false;
      }
    },
    async resetData() {
      if (!confirm("Êtes-vous sûr de vouloir réinitialiser les données ? Cette action est irréversible.")) {
        return;
      }

      this.isSubmitting = true;
      this.message = "Réinitialisation des données en cours...";

      try {
        const response=await resetData(); // Appel avec un tableau vide pour réinitialiser
        console.log("Réinitialisation réussie :", response);
        this.message = response?.message||"Les données ont été réinitialisées avec succès.";
        this.success = true;
      } catch (err) {
        console.error("Erreur lors de la réinitialisation :", err);
        this.message = "Erreur lors de la réinitialisation des données. Vérifiez la console pour plus de détails.";
        this.success = false;
      } finally {
        this.isSubmitting = false;
      }
    },

    parseCSV(file) {
      return new Promise((resolve, reject) => {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => resolve(results.data),
          error: (err) => reject(err),
        });
      });
    },
  },
};
</script>

<style scoped>
h2 {
  font-weight: bold;
}
</style>
