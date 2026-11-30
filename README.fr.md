<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/wordmark-dark.svg">
    <img src=".github/assets/wordmark-light.svg" width="260" alt="Paymap">
  </picture>
</p>

<p align="center">
  <strong>Tous les moyens d'encaisser en ligne en Afrique, comparés et sourcés.</strong><br>
  Un annuaire ouvert des services de paiement : qui peut encaisser vos clients, dans quel pays, à quelles conditions et à quel prix.
</p>

<p align="center">
  <a href="https://github.com/gausoft/paymap/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/gausoft/paymap/ci.yml?branch=main&label=contr%C3%B4les" alt="Contrôles"></a>
  <a href="data/providers"><img src="https://img.shields.io/badge/services-95-0E6B66" alt="95 services"></a>
  <a href="data/reference/countries.json"><img src="https://img.shields.io/badge/pays-54-0E6B66" alt="54 pays"></a>
  <a href="data/LICENSE"><img src="https://img.shields.io/badge/donn%C3%A9es-CC%20BY--SA%204.0-F2B33D" alt="Données : CC BY-SA 4.0"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-F2B33D" alt="Code : MIT"></a>
</p>

<p align="center">
  <a href="https://github.com/gausoft/paymap/issues?q=is%3Aopen+label%3A%22good+first+issue%22"><img src="https://img.shields.io/github/issues/gausoft/paymap/good%20first%20issue?label=t%C3%A2ches%20pour%20d%C3%A9buter&color=5FC7BE" alt="Tâches pour débuter"></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/contributions-bienvenues-5FC7BE" alt="Contributions bienvenues"></a>
  <a href="#où-en-est-le-projet"><img src="https://img.shields.io/badge/statut-construit%20en%20public-0A3B39" alt="Statut : construit en public"></a>
</p>

<p align="center">
  <a href="https://paymap.africa/fr"><strong>paymap.africa</strong></a>
</p>

<p align="center">
  <a href="#pourquoi-paymap">Pourquoi</a>
  &nbsp;·&nbsp;
  <a href="#ce-quon-trouve-ici">Contenu</a>
  &nbsp;·&nbsp;
  <a href="#contribuer-en-5-minutes">Contribuer</a>
  &nbsp;·&nbsp;
  <a href="#comment-une-information-est-publiée">Fonctionnement</a>
  &nbsp;·&nbsp;
  <a href="ROADMAP.md">Feuille de route</a>
  &nbsp;·&nbsp;
  <a href="README.md">English</a> | <strong>Français</strong>
</p>

<p align="center">
  <img src=".github/assets/banner-fr.png" width="900" alt="Paymap : tous les moyens d'encaisser en ligne en Afrique, comparés et sourcés. 95 services, 54 pays, 32 agréments, 0 classement payant.">
</p>

## Pourquoi Paymap ?

Choisir un service de paiement en Afrique, c'est recouper des pages de
tarifs, des registres en PDF, des fils de discussion et du bouche-à-oreille.
Les comparatifs existants disent rarement d'où vient un chiffre, ni à quelle
date il était vrai.

Paymap fait trois choses, et seulement celles-là :

- **Recenser tous les moyens d'encaisser en ligne.** Agrégateurs, API des
  opérateurs mobile money, porte-monnaie mobiles, orchestrateurs,
  plateformes qui vendent pour vous, banques et switchs. Pour les
  développeurs qui intègrent une API, et pour ceux qui vendent sans coder.
- **Sourcer chaque information.** Chaque frais, pays, agrément ou outil
  pour développeurs renvoie à la page dont il vient, avec la date de
  vérification. Pas de source, pas de valeur.
- **Décrire, jamais classer contre paiement.** Personne ne paie pour
  remonter. Un emplacement sponsorisé, s'il y en a un, est signalé et ne
  change jamais un ordre ni un score.

## Ce qu'on trouve ici

| | Quoi | Détail |
|---|---|---|
| 🧾 | **95 fiches de services** | Un fichier par service dans [`data/providers`](data/providers), 6 vérifiées et en ligne sur [paymap.africa](https://paymap.africa/fr), les autres en brouillon jusqu'à vérification |
| 🏛️ | **Registres officiels** | Les listes BCEAO / UMOA des établissements de paiement et de monnaie électronique agréés, extraites des PDF officiels |
| 🌍 | **Listes de référence** | 54 pays, 46 devises, 14 régulateurs, 31 marques de paiement |
| 🔍 | **Un schéma strict** | Chaque valeur pointe vers une source avec son adresse et sa date, sinon les contrôles échouent |

Les services par famille (un service peut appartenir à plusieurs) :

| Famille | Fiches |
|---|---:|
| Agrégateurs de paiement | 63 |
| Porte-monnaie mobiles et néobanques avec offre marchand | 15 |
| Switchs interbancaires | 7 |
| Banques acquéreuses et processeurs de cartes | 7 |
| API des opérateurs mobile money | 6 |
| Orchestrateurs | 5 |
| Plateformes qui vendent pour vous (merchant of record) | 5 |

### L'indice de transparence

Six choses qu'un service peut publier et que chacun peut vérifier : **une
documentation publique, un mode test en libre accès, des notifications
signées, des kits officiels pour développeurs, des tarifs publiés, une page
d'état du service**. L'indice mesure la transparence, pas la qualité.

<p align="center">
  <img src=".github/assets/transparency-index.png" width="820" alt="Section transparence d'une fiche : chacun des six points avec sa valeur, sa source et sa date de vérification">
  <br><em>La section transparence d'une fiche vérifiée. Chaque ligne porte sa source et sa date.</em>
</p>

## Contribuer en 5 minutes

Pas besoin de coder. Au choix :

| | Vous voulez | |
|---|---|---|
| ➕ | Ajouter un service qui manque, y compris le vôtre | [**Proposer un service**](../../issues/new?template=new-provider.yml) |
| ✏️ | Corriger un frais, un pays, un agrément | [**Signaler une info périmée**](../../issues/new?template=correction.yml) |
| 💬 | Raconter votre expérience avec un service | [**Partager votre expérience**](../../issues/new?template=experience.yml) |
| ✅ | Vérifier un brouillon sur les pages officielles | [**Prendre une tâche pour débuter**](../../issues?q=is%3Aopen+label%3A%22good+first+issue%22) |

Les formulaires sont en anglais, vous pouvez répondre en français. Les
règles de sources et de rédaction tiennent sur une page :
[CONTRIBUTING.md](CONTRIBUTING.md).

## Comment une information est publiée

```mermaid
flowchart LR
  A["Quelqu'un propose<br/>un service, un frais, une expérience"] --> B["Contrôles automatiques<br/>format, source, date"]
  B --> C["Un mainteneur<br/>lit la source"]
  C -->|"conforme"| D["Publié<br/>avec sa source et sa date"]
  C -->|"non conforme"| E["Discuté<br/>dans le ticket"]
  E --> A
```

Rien n'est publié automatiquement. Chaque valeur du site est une
modification relue et fusionnée dans ce dépôt, donc tout son historique est
public.

## Où en est le projet

**Tout début, construit en public.** [paymap.africa](https://paymap.africa/fr)
est en ligne en français et en anglais avec les 6 premiers services vérifiés.
Les autres fiches sont en brouillon, et chaque fiche vérifiée rejoint le site.
Voir la [feuille de route](ROADMAP.md).

## Lancer en local

Node.js 22 ou plus récent.

```bash
git clone https://github.com/gausoft/paymap.git
cd paymap
npm install
npm run verify   # types, validation des données, tests, build
npm run dev      # site local sur http://localhost:4321
```

Organisation et modèle de données : [docs/architecture.md](docs/architecture.md).
Décisions : [docs/adr](docs/adr). Vous travaillez avec un agent IA ?
Commencez par [AGENTS.md](AGENTS.md).

## Contributeurs

<a href="https://github.com/gausoft/paymap/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=gausoft/paymap" alt="Contributeurs">
</a>

Chaque contribution fusionnée est créditée ici et dans l'historique de la
valeur qu'elle a modifiée.

## Licence

- **Données** (`data/`) : [CC BY-SA 4.0](data/LICENSE). Réutilisez-les
  librement, citez Paymap, partagez vos améliorations sous la même licence.
- **Code** : [MIT](LICENSE).

Les noms et logos des services appartiennent à leurs propriétaires.
