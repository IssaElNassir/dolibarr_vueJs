# Utilise l'image officielle Node.js comme base
FROM node:20

# Définir le répertoire de travail
WORKDIR /app

# Copier les fichiers package.json et package-lock.json AVANT d'installer les dépendances
COPY package*.json ./

# Installer les dépendances
RUN npm install

# Copier le reste du projet
COPY . .

# Exposer le port 8080
EXPOSE 8080

# Lancer Vite avec --host 0.0.0.0 pour être accessible
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
