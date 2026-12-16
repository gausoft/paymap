import type { FreeAnswerStrings } from './free-answer-types';

const CONDITION: Readonly<Record<string, Readonly<Record<'yes' | 'no' | 'partial', string>>>> = {
  individuals: { yes: 'accepte les particuliers, sans entreprise enregistrée', no: 'demande une entreprise enregistrée', partial: 'accepte les particuliers sous conditions' },
  sandbox: { yes: 'propose un mode test', no: 'ne propose pas de mode test', partial: 'ouvre son mode test après validation du compte' },
  automatic_settlement: { yes: 'reverse l’argent automatiquement', no: 'reverse l’argent sur demande', partial: 'annonce des reversements différents selon ses pages' },
  public_docs: { yes: 'publie sa documentation technique', no: 'ne publie pas de documentation technique', partial: 'publie une documentation partielle' },
  signed_webhook: { yes: 'signe ses notifications (webhooks)', no: 'ne signe pas ses notifications (webhooks)', partial: 'ne signe pas ses notifications, mais les protège autrement (détail sur sa fiche)' },
  official_sdk: { yes: 'publie des SDK officiels (la liste des langages est sur sa fiche)', no: 'ne publie pas de SDK officiel', partial: 'publie un SDK partiel' },
};

const count = (n: number): string => `${n} ${n > 1 ? 'services vérifiés encaissent' : 'service vérifié encaisse'}`;

export const FREE_ANSWER_FR: FreeAnswerStrings = {
  smallTalk: {
    greet: ['Bonjour ! Je vous aide à choisir un service de paiement en Afrique : qui encaisse où, par quels moyens et à quels frais.', 'Dites-moi ce que vous vendez et dans quel pays, ou posez-moi une question.'],
    thank: ['Avec plaisir. Une autre question sur les paiements en ligne ?'],
    bye: ['À bientôt, et bonnes ventes !'],
    help: ['Je réponds à partir de fiches vérifiées sur les services de paiement en Afrique. Vous pouvez écrire par exemple :', '« Je vends au Togo et mes clients paient par Mixx »', '« CinetPay ou FedaPay, lequel est moins cher au Bénin ? »', '« C’est quoi un agrégateur ? »'],
  },
  offTopic: 'Je réponds seulement aux questions sur les paiements en ligne en Afrique : qui peut encaisser, où, à quel prix et à quelles conditions.',
  unknown: 'Nos fiches ne répondent pas à cette question. Elles disent ce que les services publient : pays, moyens de paiement, frais, conditions.',
  unknownService: (name) => `Je n’ai pas de fiche vérifiée pour ${name}.`,
  whichCountry: 'Dans quel pays ? Précisez-le et je vous réponds.',
  list: (n, inCountry) => `${count(n)} ${inCountry} :`,
  noList: (inCountry) => `Je n’ai aucune fiche vérifiée qui encaisse ${inCountry}.`,
  countries: (name, countries) => `${name} encaisse dans ces pays : ${countries}.`,
  methods: (name, methods) => `${name} encaisse par : ${methods}.`,
  works: (name, inCountry, methods) => `${name} encaisse ${inCountry} : ${methods}.`,
  notListed: (name, inCountry) => `La fiche ${name} n’indique pas d’encaissement ${inCountry}.`,
  takes: (name, method, inCountry, yes) => {
    const place = inCountry === '' ? '' : ` ${inCountry}`;

    return yes ? `Oui, ${name} encaisse par ${method}${place}.` : `La fiche ${name} n’indique pas d’encaissement par ${method}${place}.`;
  },
  varies: (name) => `Pour ${name}, la réponse change selon le pays. Précisez le pays, ou voyez sa fiche.`,
  delays: (name) => `Voici ce que dit la fiche ${name} sur les reversements :`,
  condition: (name, id, answer) => (answer === 'unknown' ? `La fiche ${name} ne le dit pas encore.` : `${name} ${CONDITION[id]?.[answer] ?? ''}.`),
  licence: (name, registers) => `D’après sa fiche, ${name} est inscrit ici : ${registers}. La fiche peut ne pas couvrir tous les registres.`,
  noLicence: (name) => `La fiche ${name} ne signale pas d’inscription à un registre officiel. Cela ne veut pas dire qu’il n’en a pas.`,
  seeSheet: (name) => `Le détail est sur la fiche ${name}, avec sa source.`,
  price: (amount, inCountry) => `Frais publiés pour ${amount} ${inCountry} :`,
  noRate: 'Tarif non publié',
  example: 'Par exemple',
};
