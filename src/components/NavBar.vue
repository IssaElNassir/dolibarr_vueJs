<template>
	<nav class="navbar">
		<ul>
			<li><router-link to="/accueil">Produit</router-link></li>
			<li><router-link to="/entrepot">Entrepot</router-link></li>
			<li><router-link to="/import">Import</router-link></li>
			<li><router-link to="/fabrication">Fabrication</router-link></li>
			<li><router-link to="/fabrication-plusieurs">Fabrication-plusieurs</router-link></li>
			<!-- Utiliser le composant Deconnexion -->
			<li>
				<Deconnexion />
			</li>
		</ul>
	</nav>
</template>

<script>
// Importation du composant Deconnexion
import Deconnexion from './Deconnexion.vue';

export default {
	name: 'NavBar',
	components: {
		Deconnexion
	}
};
</script>

<style scoped>
.navbar {
	background-color: #007bff;
	padding: 10px;
	display: flex;
	justify-content: center;
	align-items: center;
}

.navbar ul {
	list-style-type: none;
	padding: 0;
	margin: 0;
	display: flex;
}

.navbar li {
	margin: 0 15px;
}

.navbar a {
	color: white;
	text-decoration: none;
	font-size: 16px;
}

.navbar a:hover {
	text-decoration: underline;
}
</style>
