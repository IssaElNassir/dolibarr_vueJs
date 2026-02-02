<template>
	<div class="card h-100">
		<div id="entrepot-card" class="card-body">
            
			<p><strong>Nom :</strong> {{ entrepot.label }}</p>
			<p><strong>lieu :</strong> {{ entrepot.lieu }}</p>

		</div>
	</div>
</template>

<script>
export default {
	props: {
		entrepot: Object
	},
	computed: {
		// formattedDate() {
		// 	return new Date(this.entrepot.date).toLocaleString();
		// }
	}
};
</script>

<style scoped>
#entrepot-card {
	border: 1px solid #ddd;
	padding: 10px;
	border-radius: 5px;
	margin-bottom: 10px;
	box-shadow: 2px 2px 5px rgba(0, 0, 0, 0.1);
}

</style>
