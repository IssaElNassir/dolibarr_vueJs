import { database, ref, set, get ,db, getDoc,doc,remove } from "./firebase";

// Fonction pour envoyer les données
export function sendData(data,nomData) {
	return set(ref(database,nomData), data)
		.then(() => {
			console.log("Données envoyées avec succès !");
		})
		.catch((error) => {
			console.error("Erreur d'envoi :", error);
		});
}

// Fonction pour récupérer les données
export function getData(nomData) {
	return get(ref(database, nomData))
		.then((snapshot) => {
			if (snapshot.exists()) {
				return snapshot.val();
			} else {
				// console.log("Aucune donnée trouvée !");
				return null;
			}
		})
		.catch((error) => {
			console.error("Erreur de récupération :", error);
			return null;
		});
}
export function deleteData(nomData) {
    return remove(ref(database, nomData))
        .then(() => {
            // console.log("Données supprimées avec succès !");
        })
        .catch((error) => {
            console.error("Erreur de suppression :", error);
        });
}




// Fonction pour récupérer l'URL de l'image depuis Firestore et la retourner
export async function getImageUrlFromFirestore(docName,docId) {
	const docRef = doc(db, docName, docId);  // Remplace "cryptomonnaies" par le nom de ta collection
	const docSnap = await getDoc(docRef);
  
	if (docSnap.exists()) {
	  const data = docSnap.data();
	  const imageUrl = data.profileImageUrl;  // Suppose que le champ s'appelle "imageUrl"
	  
	  // Retourner l'URL de l'image
	  return imageUrl;
	} else {
	  console.log("Le document n'existe pas!");
	  throw new Error("Document non trouvé");
	}
  }
  
  

