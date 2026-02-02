// src/utils/noteUtils.js

// Fonction pour calculer le total des crédits
export function calculateTotalCredits(notes) {
    return notes.reduce((sum, note) => {
      return parseFloat(note.note) >= 6 ? sum + note.matiere.coefficient : sum;
    }, 0);
  }
  export function calculateCreditsIlaina(notes) {
    return notes.reduce((sum, note) => sum + note.matiere.coefficient, 0);
}

  
  // Fonction pour calculer la moyenne des notes
  export function calculateAverageNote(notes) {
    const totalNotes = notes.reduce((sum, note) => {
      return parseFloat(note.note) >= 6 ? sum + parseFloat(note.note) : sum;
    }, 0);
    const totalValidNotes = notes.filter(note => parseFloat(note.note) >= 6).length;
    return totalValidNotes ? totalNotes / totalValidNotes : 0;
  }
  
  // Fonction pour formater une date
  export function formatDate(dateString) {
    const options = { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" };
    return new Date(dateString).toLocaleString("fr-FR", options);
  }
  
  // Fonction pour obtenir le résultat d'une note
  export function getResult(note) {
    const noteValue = parseFloat(note);
    if (noteValue < 10) return "Compensée";  // Si la note est inférieure à 10, c'est compensée
    else if (noteValue >= 10 && noteValue < 12) return "Passable";  // Note entre 10 et 11.99 => Passable
    else if (noteValue >= 12 && noteValue < 14) return "Assez-bien";  // Note entre 12 et 13.99 => Assez-bien
    else if (noteValue >= 14 && noteValue < 16) return "Bien";  // Note entre 14 et 15.99 => Bien
    else return "Très bien";  // Note >= 16 => Très bien
  }
 export function removeHostAndPort(url) {
    const regex = /^(https?:\/\/)?[\w.-]+:\d+\//; // Gère toute adresse suivie d'un port
    return url.replace(regex, '');
}
export function generateAutoRef() {
  const now = new Date();

  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0'); // Mois: 01-12
  const dd = String(now.getDate()).padStart(2, '0');      // Jour: 01-31
  const hh = String(now.getHours()).padStart(2, '0');     // Heure: 00-23
  const min = String(now.getMinutes()).padStart(2, '0');  // Minutes: 00-59
  const ss = String(now.getSeconds()).padStart(2, '0');   // Secondes: 00-59

  return `${yyyy}-${mm}-${dd} ${hh}-${min}-${ss}`;
}