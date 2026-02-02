<template>
	<div class="row justify-content-md-center mt-5">
		<div class="col-4">
			<div class="card">
				<div class="card-body">
					<h5 class="card-title mb-4">Sign In</h5>
					<form>
						<p v-if="Object.keys(validationErrors).length != 0" class='text-center '><small class='text-danger'>{{ validationErrors }}</small></p>
						<div class="mb-3">
							
							<label 
								htmlFor="email"
								class="form-label">
									Email address
							</label>
							<input 
								v-model="email"
								type="email"
								class="form-control"
								id="email"
								name="email"
								
							/>
						</div>
						<div class="mb-3">
							<label 
								htmlFor="password"
								class="form-label">Password
							</label>
							<input 
								v-model="password"
								type="password"
								class="form-control"
								id="password"
								name="password"
							/>
						</div>
						<div class="d-grid gap-2">
							<button 
								:disabled="isSubmitting"
								@click="loginAction()"
								type="button"
								class="btn btn-primary btn-block">Login</button>
			
							<p v-if="successMessage" class="text-center text-success">
								<small>{{ successMessage }}</small>
							</p>
						</div>
					</form>
				</div>
			</div>
		</div>
	</div>


		  
 </template>
   
 <script>
 
 import axios from 'axios';




   
 export default {
   name: 'LoginPage',
   data() {
	 return {
		 email:'admin',
		 password:'edodrandria2203',
		 validationErrors:{},
		 isSubmitting:false,
		 reinitialiser:false,
		 isExpired: false,
		 successMessage: "",
		 lienReinstaller:"",
	 };
   },
   created() {
	 if(localStorage.getItem('token') != "" && localStorage.getItem('token') != null){
		 this.$router.push('/login')
	 }
	 if (localStorage.getItem("successMessage")) {
		this.successMessage = localStorage.getItem("successMessage");
		localStorage.removeItem("successMessage"); // Supprimer le message après l'affichage
	}
   },
   
   methods: {
		loginAction() {
			this.isSubmitting = true;
			let payload = {
			login: this.email,
			password: this.password,
			};
			axios.defaults.baseURL = import.meta.env.VITE_API_URL;
			this.isExpired= false,
			this.successMessage= "",

			axios.post('/dolibarr/htdocs/api/index.php/login', payload)
				.then(response => {
					//  console.log('Réponse du serveur :', response); // Affiche la réponse complète
					// console.log('Token reçu :', response.data.success.token); // Affiche le token dans les données
					
					if (response.status===200) {
			
						localStorage.setItem("token", response.data.success.token);
						this.$router.push({ path: '/accueil' })
						.catch(err => console.error('Erreur de redirection :', err));

					}
				

					
					return response;
				})
				.catch(error => {
					// console.log('Erreur complète :', error); // Affiche l'erreur complète
					// console.log('Réponse erreur :', error.response); // Affiche la réponse de l'erreur

					this.isSubmitting = false;

					if (error.response && error.response.data.message != undefined) {
					this.validationErrors = error.response.data.message;
					// console.log('Message d\'erreur :', error.response.data.message);
					}

					if (error.response && error.response.data.error != undefined) {
					this.validationErrors = error.response.data.error.message;
					// console.log('Erreur :', error.response.data.error);
					}

					return error;
				});
		},
		
	},
		
  

 };
 </script>