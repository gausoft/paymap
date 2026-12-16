<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/wordmark-dark.svg">
    <img src=".github/assets/wordmark-light.svg" width="260" alt="Paymap">
  </picture>
</p>

<p align="center">
  <strong>Les moyens d'encaisser en ligne en Afrique, recensés et sourcés.</strong><br>
  Un annuaire ouvert des services de paiement : qui peut encaisser vos clients, dans quel pays, à quelles conditions et à quel prix.
</p>

<p align="center">
  <a href="https://github.com/gausoft/paymap/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/gausoft/paymap/ci.yml?branch=main&label=contr%C3%B4les" alt="Contrôles"></a>
  <a href="data/LICENSE"><img src="https://img.shields.io/badge/donn%C3%A9es-CC%20BY--SA%204.0-F2B33D" alt="Données : CC BY-SA 4.0"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-F2B33D" alt="Code : MIT"></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/contributions-bienvenues-5FC7BE" alt="Contributions bienvenues"></a>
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
  <img src=".github/assets/banner-fr.png" width="900" alt="Paymap : les moyens d'encaisser en ligne en Afrique, recensés et sourcés. 99 services suivis, 19 vérifiés, 0 classement payant.">
</p>

## Pourquoi Paymap ?

Choisir un service de paiement en Afrique, c'est recouper des pages de
tarifs, des registres en PDF, des fils de discussion et du bouche-à-oreille.
Les comparatifs existants disent rarement d'où vient un chiffre, ni à quelle
date il était vrai.

Paymap fait trois choses, et seulement celles-là :

- **Cartographier les moyens d'encaisser en ligne.** L'objectif est de tous
  les recenser : agrégateurs, API des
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

| Contenu | Détail |
|---|---|
| **Fiches de services** | Un fichier, ou un dossier de fichiers par thème, par service dans [`data/providers`](data/providers). Seules les fiches vérifiées sont mises en ligne |
| **Registres officiels** | Listes BCEAO / UMOA des établissements de paiement et de monnaie électronique agréés, tirées des PDF officiels |
| **Listes de référence** | Pays, devises, régulateurs et marques de paiement |
| **Contrôles stricts** | Une information sans source, avec son adresse et sa date, est refusée |

Les services sont classés en sept familles : agrégateurs de paiement,
porte-monnaie mobiles et néobanques avec offre marchand, API des opérateurs
mobile money, switchs interbancaires, banques acquéreuses et processeurs de
cartes, orchestrateurs, et plateformes qui vendent pour vous (merchant of
record). Un service peut appartenir à plusieurs.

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
| 💬 | Raconter votre expérience avec un service (pas encore publiée) | [**Partager votre expérience**](../../issues/new?template=experience.yml) |
| ✅ | Vérifier un brouillon sur les pages officielles | [**Prendre une tâche pour débuter**](../../issues?q=is%3Aopen+label%3A%22good+first+issue%22) |

Les formulaires sont en anglais, vous pouvez répondre en français. Les
règles de sources et de rédaction tiennent sur une page :
[CONTRIBUTING.md](CONTRIBUTING.md).

## Comment une information est publiée

<p align="center">
  <img src=".github/assets/publish-flow-fr.png" width="900" alt="Comment une information est publiée : 1. quelqu'un propose un service ou un frais via un formulaire, 2. contrôles automatiques du format, de la source et de la date, 3. un mainteneur lit la source et la compare à la valeur proposée. Si elle est conforme, la valeur est publiée avec sa source et sa date. Sinon, elle est discutée dans le ticket, corrigée, et revient à l'étape 1.">
</p>

Rien n'est publié automatiquement. Chaque valeur du site est une
modification relue et fusionnée dans ce dépôt, donc tout son historique est
public.

Les retours d'expérience seront publiés à part des faits, une fois leur format
arrêté.

## Où en est le projet

**Tout début, construit en public.** [paymap.africa](https://paymap.africa/fr)
est en ligne en français et en anglais. Il n'affiche que les services vérifiés,
et d'autres s'ajoutent au fil des vérifications. Voir la
[feuille de route](ROADMAP.md).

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

Une contribution envoyée par un formulaire est créditée comme co-autrice du
changement qu'elle entraîne, qui renvoie au ticket.

## Licence

- **Données** (`data/`) : [CC BY-SA 4.0](data/LICENSE). Réutilisez-les
  librement, citez Paymap, partagez vos améliorations sous la même licence.
- **Téléchargements** : fiches vérifiées en [JSON](https://paymap.africa/data/providers.json),
  couverture en [CSV](https://paymap.africa/data/coverage.csv).
- **Code** : [MIT](LICENSE).

Les noms et logos des services appartiennent à leurs propriétaires. Les fichiers
de logos (`public/logos/`) ne sont pas couverts par ces licences et sont
retirés sur demande.
