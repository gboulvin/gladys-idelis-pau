# Idelis Pau

Apporte le réseau urbain de Pau (Idelis) dans Gladys. Cette première version suit en temps réel les stations de vélos en libre-service **IDEcycle** de Pau, à partir des données ouvertes de l'exploitant (flux GBFS). Aucun compte ni clé d'API : l'intégration passe par le cloud.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le magasin des intégrations externes.
2. Cherchez **Idelis Pau** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration**. Le seul réglage est l'**intervalle de rafraîchissement** (60 secondes minimum, 120 par défaut). Le bouton **Tester le flux IDEcycle** vérifie que les données ouvertes sont joignables et affiche le nombre de stations et de vélos.

## Utilisation

Lancez une recherche depuis l'onglet **Découverte** : toutes les stations du réseau sont proposées. Ajoutez celles que vous voulez. Chaque station est un appareil avec deux capteurs : **Vélos disponibles** et **Places libres**, avec historique.

## Scènes et tableaux de bord

- **Déclencheurs** : _Station vide_, _Vélos de nouveau disponibles_ et _Station pleine_. Ils se déclenchent une fois par changement (pas à chaque lecture) et se filtrent par station. Variables : `station`, `bikes`, `docks`.
- **Action** : _Lire la disponibilité d'une station_ lit une station en direct et renvoie `bikes`, `docks` et `renting` (station ouverte) aux actions suivantes de la scène.
- **Widget** : _Station de vélos_ affiche les vélos et les places libres de la station choisie, et si elle est ouverte.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-idelis-pau/issues). Service limité à la France (Pau).
