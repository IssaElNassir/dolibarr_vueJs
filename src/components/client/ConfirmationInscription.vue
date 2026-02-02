
		<template> 
			<div class="row justify-content-md-center mt-5">
				<div class="col-4">
					<div class="card">
						<div class="card-body">
							<h5 class="card-title mb-4">Confirm Your Code</h5>
							<form @submit.prevent="validateCode">
								<p v-if="validationErrors.message" class='text-center'>
									<small class='text-danger'>{{ validationErrors.message }}</small>
								</p>
								<div class="mb-3">
									<label for="confirmationCode" class="form-label">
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
										type="submit"
										class="btn btn-primary btn-block">
										{{ isSubmitting ? "Processing..." : "Confirm" }}
									</button>
								</div>
							</form>
						</div>
					</div>
				</div>
			</div>
		</template>
		
		<script>
		import axios from "axios";
		import { auth, createUserWithEmailAndPassword } from "../../services/firebase";
		import { removeHostAndPort } from "../../utils/noteUtils";
		
		export default {
			name: "ConfirmationLogin",
			data() {
				return {
					confirmationCode: "",
					validationErrors: {},
					isSubmitting: false,
					confirmationUrl: null,
				};
			},
			created() {
				// Récupérer l'URL de confirmation depuis les paramètres de la route
				this.confirmationUrl = removeHostAndPort(localStorage.getItem('confirmationUrl'));
		
				if (!this.confirmationUrl) {
					console.error('Aucune URL de confirmation trouvée');
					this.$router.push('/inscription'); // Redirige si l'URL de confirmation n'est pas disponible
				}
			},
			methods: {
				async validateCode() {
					if (!this.confirmationCode) {
						this.validationErrors = { message: "Code de confirmation requis." };
						return;
					}
		
					this.isSubmitting = true;
					try {
						// Étape 1 : Valider l'utilisateur dans la base de données
						const response = await axios.post(this.confirmationUrl, {
							code: this.confirmationCode,
						});
		
						if (response.data.status === "success") {
							console.log("Utilisateur validé :", response.data);
		
							// Récupérer les détails de l'utilisateur
							const { email, mdp } = response.data.inscriptionDetails;
		
							// Étape 2 : Créer l'utilisateur sur Firebase Authentication
							const userCredential = await createUserWithEmailAndPassword(auth, email, mdp);
							console.log("Utilisateur créé sur Firebase :", userCredential);
		
							// Stocker le token Firebase
							const token = await userCredential.user.getIdToken();
							localStorage.setItem("firebaseToken", token);
							
							localStorage.setItem("successMessage", "Votre inscription a réussi ! Vous pouvez vous connecter.");
		
							// Redirection après l'inscription réussie
							this.$router.push("/login");
						} else {
							this.validationErrors = { message: "Validation échouée." };
						}
					} catch (error) {
						console.error("Erreur lors de la confirmation :", error);
						this.validationErrors = { message: error.message || "Une erreur est survenue." };
					} finally {
						this.isSubmitting = false;
					}
				},
			},
		};
		</script>
		