<template>
  <NavBar />
  <div class="container mt-4">
    <h2 class="mb-4">Gestion des fabrications des produits</h2>

    <form @submit.prevent="addFabrication">
      <div
        v-for="(fab, index) in fabrications"
        :key="index"
        class="mb-3 row align-items-end"
      >
        <div class="col-md-5">
          <label class="form-label">Bom</label>
          <select v-model="fab.fk_bom" class="form-select" required>
            <option v-for="w in boms" :key="w.id" :value="w.id">
              {{ w.ref }} - {{ w.label }}
            </option>
          </select>
        </div>

        <div class="col-md-5">
          <label class="form-label">Quantité</label>
          <input
            v-model.number="fab.quantite"
            type="number"
            class="form-control"
            min="1"
            step="0.01"
            required
          />
        </div>

        <div class="col-md-2 text-end">
          <button
            type="button"
            class="btn btn-danger"
            @click="removeFabrication(index)"
          >
            X
          </button>
        </div>
      </div>

      <button type="button" class="btn btn-secondary mb-3" @click="addLine">
        + Ajouter un BOM
      </button>

      <br />

      <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
        Créer
      </button>
    </form>
    <div v-if="produitsAFabriquer.length > 0" class="mt-4">
      <h4>Produits à fabriquer ou a deassembler</h4>
      <ul class="list-group">
        <li v-for="prod in produitsAFabriquer" :key="prod.id" class="list-group-item">
          {{ prod.ref }} - {{ prod.label }}  
          <span class="badge bg-primary rounded-pill">{{ prod.quantite }}</span>
        </li>
      </ul>
    </div>


    <div v-if="message" class="mt-3">
      <div :class="['alert', success ? 'alert-success' : 'alert-danger']">
        {{ message }}
      </div>
    </div>
  </div>
</template>

<script>

import { getById,loadEntity ,deleteAll} from "../utils/import.js";
import { addFabrication, validateMO, produceAndConsume } from "../utils/fabrication.js"
import { generateAutoRef } from "../utils/noteUtils.js";
import NavBar from "./NavBar.vue";

export default {
  name: "FabricationPlusieurs",
  components: { NavBar },
  data() {
    return {
      isSubmitting: false,
      fabrications: [
        { fk_bom: null, quantite: 1 } // première ligne par défaut
      ],
      boms: [],
      products: [],
      message: "",
      success: false,
    };
  },
  mounted() {
    this.loadBoms();
    this.fetchProducts(); 
  },
  computed: {
    produitsAFabriquer() {
      const result = [];

      this.fabrications.forEach(fab => {
        const bom = this.boms.find(b => Number(b.id) === Number(fab.fk_bom));
        if (bom) {
          const produitId = bom.fk_product;
          const produit = this.products.find(p => Number(p.id) === Number(produitId));

          if (produit) {
            // chercher si le produit existe déjà dans la liste
            let exist = result.find(r => r.id === produit.id);
            if (exist) {
              exist.quantite += fab.quantite;
            } else {
              result.push({
                id: produit.id,
                ref: produit.ref,
                label: produit.label,
                quantite: fab.quantite
              });
            }
          }
        }
      });

      return result;
    }
  },

  methods: {
    async loadBoms() {
      try {
        this.boms = await loadEntity("boms",{ status:1},"id,ref,label,fk_product");
      } catch (error) {
        console.error("Erreur lors du chargement des boms :", error);
      }
    },
    async fetchProducts() {
      try {
        this.products= await loadEntity("products", {}, "id,ref,label"); // pas de filtre ici
        
      } catch (err) {
        console.error("Erreur lors du chargement des BOMs :", err);
      }
    },
    productLabel(id) {
      const product = this.products.find(p => Number(p.id) === Number(id));
      return product ? `${product.ref} - ${product.label}` : "Inconnu";
    },
    addLine() {
      this.fabrications.push({ fk_bom: null, quantite: 1 });
    },

    removeFabrication(index) {
      this.fabrications.splice(index, 1);
    },

    async addFabrication() {
      this.isSubmitting = true;
      var listeFabriquer = [];
      var listeDejaFabriquer = [];

      var listeError=[];
      
        for (const fab of this.fabrications) {
          const bomId = await getById("boms", fab.fk_bom);
          const payload = {
              qty: fab.quantite,
              mrptype: bomId.bomtype,
              fk_product: bomId.fk_product,
              bom_label: bomId.label,
              bom_ref: bomId.ref,
              product: this.productLabel(bomId.fk_product) // nom produit
            };
          try {
            

            

            var fabInserer = await addFabrication(fab.fk_bom, fab.quantite);

            // On garde à la fois l'id et les infos produit
            listeFabriquer.push({ id: fabInserer, ...payload });

            await validateMO(fabInserer);

            var fabRef = await getById("mos", fabInserer);
            var produit = await produceAndConsume(fabInserer, fabRef.ref);

            if (produit === true) {
              listeDejaFabriquer.push({ id: fabInserer, ...payload });
            }
            
          } catch (error) {
            listeError.push(error);
            console.log(error);
            
          }
          
        }
        console.log(listeError.length);
        if (listeError.length==0) {
          this.message = "Toutes les fabrications ont été ajoutées avec succès.";
          this.success = true;
          this.isSubmitting = false;
          this.fabrications = [{ fk_bom: null, quantite: 1 }];  
        }
        else{
          var listSupprimer = listeFabriquer
                .filter(x => !listeDejaFabriquer.find(y => y.id === x.id));
              var idSupprimer= listSupprimer.map(x => x.id);
          try {
          // Supprimer uniquement celles qui n'ont pas encore été produites
              
              
              await deleteAll("mos", idSupprimer);

            } catch (e) {
              console.error("Erreur lors de la suppression des fabrications en cas d'erreur :", e);
            }

            // Construire le message avec produit + quantité
            const dejaFabriquesMsg = listeDejaFabriquer
              .map(f => `${f.bom_ref}-${f.bom_label} ${f.product} (qté: ${f.qty})`)
              .join(", ");

            var echouer=  listSupprimer.map(f => `${f.bom_ref}-${f.bom_label} ${f.product} (qté: ${f.qty})`)
              .join(", ");
            this.message = `
              Erreur lors de l'ajout des fabrications quantite manquante. 
              ${echouer || ""}
              Fabrications déjà produites : [${dejaFabriquesMsg}]
            `;
            this.success = false;
            this.isSubmitting = false;
          

        }
        
       
        
    },

  },
};
</script>