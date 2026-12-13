import type { Intent, ModelReading } from './model-types';

/** A whole message that only greets, thanks, leaves or asks what the assistant does, in French or English. */
const SMALL_TALK: readonly (readonly [Intent, RegExp])[] = [
  ['greet', /^(?:(?:bonjour|bonsoir|bjr|salut|slt|coucou|cc|hello|hi|hey|yo|good (?:morning|afternoon|evening))(?: (?:a (?:tous|toi|vous)|there|paymap))?(?: (?:(?:comment )?ca va|comment (?:allez vous|vas tu)|how are you))?|(?:comment )?ca va|how are you)$/],
  ['thank', /^(?:(?:ok |super |parfait |great )?(?:merci(?: beaucoup| bien)?|thanks(?: a lot)?|thank you))$/],
  ['bye', /^(?:au revoir|a bientot|a plus|bonne (?:journee|soiree)|bye|goodbye|see you)$/],
  ['help', /^(?:aide|aidez moi|aide moi|help(?: me)?|test|menu|qui (?:es tu|etes vous)|(?:tu es|vous etes) qui|(?:que|qu est ce que) (?:peux tu|tu peux|pouvez vous|vous pouvez) faire|(?:tu fais|tu sais faire|vous faites) quoi|who are you|what (?:can|do) you do)$/],
];

/** A bare reply: it asks for help, unless it answers a question on screen. */
const BARE_REPLY = /^(?:oui|non|ok|d accord|yes|no)$/;

/**
 * What a message without any request is, read here so that it costs no model reading and no person
 * check. `null` when the message says anything more: it then follows the usual path. `waiting` is
 * whether a question is on screen: "non" then answers it.
 */
export function smallTalk(message: string, waiting = false): ModelReading | null {
  const words = message
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  const bare: Intent | undefined = !waiting && BARE_REPLY.test(words) ? 'help' : undefined;
  const [intent = bare] = SMALL_TALK.find(([, pattern]) => pattern.test(words)) ?? [];

  return intent === undefined ? null : { intent, country: null, methods: [], wanted: [], services: [], terms: [], aspect: null };
}
