<template>
	<div class="row justify-content-md-center mt-5">
		<div class="col-4">
			<div class="card">
				<div class="card-body">
					<h5 class="card-title mb-4">Confirm Your Code</h5>
					<form>
						<p v-if="Object.keys(validationErrors).length != 0" class='text-center'>
							<small class='text-danger'>{{ validationErrors }}</small>
						</p>
						<p v-if="isExpired" class="text-center">
							<button
								:disabled="reinitialiser"
								@click="reinitialisation()"
								type="button"
								class="btn btn-primary">Cliquez ici pour réinitialiser la tentative</button>
							<!-- <a href="/reset-link" class="btn btn-link">Cliquez ici pour réinitialiser la tentative.</a> -->
						</p>
						<div class="mb-3">
							<label htmlFor="confirmationCode" class="form-label">
								Confirmation Code
							</label>
							<input 
								v-model="confirmationCode"
								type="text"
								class="form-control"
								id="confirmationCode"
								name="confirmationCode"
								placeholder="Enter your confirmation code"
								maxlength="6"
							/>
						</div>
						<div class="d-grid gap-2">
							<button 
								:disabled="isSubmitting"
								@click="validateCode()"
								type="button"
								class="btn btn-primary btn-block">Confirm</button>
						</div>
					</form>
				</div>
			</div>
		</div>
	</div>
</template>
	
	<script>
	import axios from 'axios';
	import { removeHostAndPort } from "../../utils/noteUtils";


	
	export default {
		name: 'ConfirmationLogin',
		data() {
			return {
				confirmationCode: '',
				validationErrors: {},
				reinitialiser:false,
				isSubmitting: false,
				lienReinstaller:"",
				confirmationUrl: null, // URL de confirmation récupérée depuis les paramètres de la route
			};
		},
		created() {
			// Récupérer l'URL de confirmation depuis les paramètres de la route
			this.confirmationUrl = removeHostAndPort(localStorage.getItem('confirmationUrl'));
	
			if (!this.confirmationUrl) {
				console.error('Aucune URL de confirmation trouvée');
				this.$router.push('/login'); // Redirige si l'URL de confirmation n'est pas disponible
			}
		},
		methods: {
			validateCode() {
				if (!this.confirmationCode) {
					this.validationErrors = { message: 'Code de confirmation requis.' };
					return;
				}
	
				this.isSubmitting = true;
	
				// Effectuer la validation via l'API
				axios.post(this.confirmationUrl, { code: this.confirmationCode })
					.then(response => {
						console.log('Confirmation réussie', response);
						window.abortController = new AbortController();
						localStorage.setItem('token', response.data.token);
	
						// Rediriger vers le tableau de bord ou une autre page après la confirmation
						this.$router.push('/accueil');
					})
					.catch(error => {
						console.log('Erreur lors de la confirmation', error);
						this.isSubmitting = false;
	
						if (error.response && error.response.data.message) {
							this.validationErrors = error.response.data.message;
						} else {
							this.validationErrors = { message: 'Une erreur est survenue.' };
						}
						if (error.response && error.response.data.message === 'Code pin expirer') {
							this.isExpired = true;
							this.lienReinstaller=error.response.data.reinstaller;
						}
					});
			},
			reinitialisation() {
			this.reinitialiser = true;

			// Utilisation de l'URL de réinitialisation
			axios.get(this.lienReinstaller)
				.then(response => {
				// Lorsque la tentative est réinitialisée, rediriger vers l'URL donnée
				if (response.data && response.data.lienValidation) {
					localStorage.setItem('confirmationUrl', response.data.lienValidation);
					this.$router.push({ path: '/confirmationReinitialisation' })
					.catch(err => console.error('Erreur de redirection :', err));
				}
				})
				.catch(error => {
				this.reinitialiser = false;
				if (error.response && error.response.data.message) {
					this.validationErrors = error.response.data.message;
				}
				});
			}
		},
	};
	</script>
	