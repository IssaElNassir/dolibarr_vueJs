// Importer les fonctions nécessaires de Firebase (modulaire)
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { getDatabase, ref, set, get,remove } from "firebase/database";
import { getStorage,getDownloadURL } from "firebase/storage";
import { getFirestore, doc, getDoc } from "firebase/firestore";
// Configuration Firebase
const firebaseConfig = {
	apiKey: 'AIzaSyBSIQYlBvITFBlvb-SnTypq_vXKmZQ2VRU',
	authDomain: 'mon-mini-projet.firebaseapp.com',
	projectId: 'mon-mini-projet-dc965',
	storageBucket: 'mon-mini-projet.appspot.com',
	messagingSenderId: '84624241484',
	appId: '1:84624241484:web:abcdef1234567890abcdef',
  };


// Initialiser Firebase
const app = initializeApp(firebaseConfig);

// Initialiser l'authentification
const auth = getAuth(app);
const database = getDatabase(app);

const storage = getStorage(app);
const db = getFirestore(app);
// Exporter auth pour l'utiliser dans les composants dwdw
export { auth, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider ,database, ref, set, get, storage,getDownloadURL,getFirestore,doc,getDoc,db,remove};

