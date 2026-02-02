<template>
	<div class="transaction-card" :class="transaction.type">
		<p><strong>nom :</strong> {{ transaction.nomUtilisateur }}</p>
		<p><strong>Type :</strong> {{ transaction.type }}</p>
		<p><strong>Montant :</strong> {{ transaction.montant }} {{ transaction.crypto }}</p>
		<p><strong>Quantité :</strong> {{ transaction.quantite }}</p>
		<p><strong>Date :</strong> {{ formattedDate }}</p>
	</div>
</template>

<script>
export default {
	props: {
		transaction: Object
	},
	computed: {
		formattedDate() {
			return new Date(this.transaction.date).toLocaleString();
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
</style>
