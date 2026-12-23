# Proposition commerciale — MVP

Application statique sans dépendance pour créer une proposition commerciale et l’imprimer en PDF depuis le navigateur.

## Utilisation

Ouvrir `index.html` dans un navigateur. Le formulaire alimente un aperçu mis à jour en direct. Le bouton **Imprimer / PDF** ouvre la boîte d’impression du navigateur, qui permet d’enregistrer le document en PDF.

## Fonctionnalités

- Informations sur l’activité, le client et le projet.
- Prestations avec quantité, prix unitaire et total calculé.
- Référence, date d’émission et date de fin de validité.
- Sauvegarde locale du brouillon dans le navigateur.
- Mise en page responsive et feuille de style d’impression A4.

## Limites du MVP

Il n’y a ni compte utilisateur, ni backend, ni synchronisation entre appareils, ni envoi d’e-mail, ni encaissement. Les données restent dans le stockage local du navigateur utilisé.

## Tests

Depuis la racine du dépôt :

```sh
node --test proposition-commerciale/proposal.test.js
node --check proposition-commerciale/app.js
```
