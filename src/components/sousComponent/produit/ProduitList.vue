<template>
	<div class="card h-100">
		<div id="produit-card" class="card-body">
			<p><strong>Nom :</strong> {{ produit.ref }} - {{ produit.label }}</p>

			<p><strong>Nature :</strong> {{ getNatureText(produit.finished) }}</p>
			<p><strong>Prix vente :</strong> {{ produit.price }} </p>
			<p><strong>Stock initial:</strong>{{ stockInitial }}</p>
			<p><strong>Stock final:</strong> {{ produit.stock_reel||0 }}</p>

			<hr />
			  <button class="btn btn-secondary mb-3" @click="showForm = !showForm">
			{{ showForm ? 'Fermer' : 'Mouvements du produit' }}
			</button>
			<div v-if="showForm">	
				<select v-model="labelSelectionne">
					<option value="tous">Tous</option>
					<option value="initial">Initial</option>
					<option value="mouvement">Mouvement</option>
				</select>
				<hr />
					<p><strong>Total entrées (+) :</strong> {{ sommeMouvementsPositifs }}</p>
					<p><strong>Total sorties (-) :</strong> {{ sommeMouvementsNegatifs }}</p>
				<hr />
				<button class="btn btn-info mb-3" @click="showDetails = !showDetails">
				{{ showDetails ? 'Fermer' : 'Details' }}
				</button>
				<ul v-if="showDetails">
					<li v-for="mvt in mouvementsProduit" :key="mvt.id">
						<strong>Date :</strong> {{ formatDate(mvt.datem) }} <br>
						<strong>Entrepôt :</strong> {{ findByIdWarehouse(mvt.warehouse_id) }} <br>
						<strong>Quantité :</strong> {{ mvt.qty }} <br>
						<strong>Label :</strong> {{ mvt.label }}
					</li>
				</ul>
			</div>
		</div>
	</div>
</template>

<script>


export default {
	data() {
		return {
			showForm: false,
			showDetails: false,
			labelSelectionne: 'tous' // Valeur par défaut pour afficher tous les mouvements
		};
	},
	props: {
		produit: Object,
		mouvements: Array ,  // on reçoit la liste complète de tous les mouvements
		warehouses:Array
	},
	computed: {
		// On filtre uniquement les mouvements qui concernent CE produit
		stockInitial() {
			var stock= this.mouvements.filter(mvt => mvt.product_id == this.produit.id && mvt.label === "Stock initial via import CSV");
			return stock.length ? stock[0].qty : 0;
		},
		mouvementsProduit() {
			 if (this.labelSelectionne === 'tous') {
				return this.mouvements.filter(mvt => mvt.product_id == this.produit.id);
			}
			else if (this.labelSelectionne === 'initial') {
				return this.mouvements.filter(mvt => mvt.product_id == this.produit.id && mvt.label === "Stock initial via import CSV");
			}
			 else {
				return this.mouvements.filter(mvt => mvt.product_id == this.produit.id && mvt.label !== "Stock initial via import CSV");
			}	
	
		},
		
		sommeMouvementsNegatifs() {
		return this.mouvementsProduit
			.filter(mvt => mvt.product_id == this.produit.id && mvt.qty < 0)
			.reduce((acc, mvt) => acc + Number(mvt.qty), 0);
		},

		sommeMouvementsPositifs() {
		return this.mouvementsProduit
			.filter(mvt => mvt.product_id == this.produit.id && mvt.qty > 0)
			.reduce((acc, mvt) => acc + Number(mvt.qty), 0);
		}

	},
	methods: {
		formatDate(date)
		{
			return new Date(date * 1000).toLocaleString()
		},
		findByIdWarehouse(warehouseId) {
			const warehouse = this.warehouses.find(p => Number(p.id) === Number(warehouseId));
			return warehouse ? `${warehouse.label}` : "Inconnu";
		},
		getNatureText(finished) {
			if (finished === 0 || finished === "0") {
				return "Matière première";
			} else if (finished === 1 || finished === "1") {
				return "Produit manufacturé";
			}
			return "Non défini";
		}
	}
};
</script>


<style scoped>
#produit-card {
	border: 1px solid #ddd;
	padding: 10px;
	border-radius: 5px;
	margin-bottom: 10px;
	box-shadow: 2px 2px 5px rgba(0, 0, 0, 0.1);
}

</style>
