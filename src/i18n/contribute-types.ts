import type { ErrorCode, Topic } from '../contribute/types';
import type { ExperienceStrings } from './experience-types';
import type { Family } from '../lib/catalogue-types';

/** Texts of the guided contribution forms. `{…}` parts are replaced in the browser. */
export interface ContributeStrings {
  readonly choose: {
    readonly title: string;
    readonly description: string;
    readonly heading: string;
    readonly intro: string;
    readonly start: string;
    readonly suggest: {
      readonly title: string;
      readonly text: string;
    };
    readonly report: {
      readonly title: string;
      readonly text: string;
    };
    readonly review: {
      readonly title: string;
      readonly text: string;
    };
    readonly reviewCta: string;
    readonly developer: string;
  };
  readonly report: {
    readonly title: string;
    readonly description: string;
    readonly heading: string;
    readonly intro: string;
    readonly steps: readonly [string, string, string, string];
    readonly service: string;
    readonly servicePlaceholder: string;
    readonly serviceNone: string;
    readonly topic: string;
    readonly topics: Readonly<Record<Topic, string>>;
    readonly shown: string;
    readonly shownPlaceholder: string;
    readonly shownNone: string;
    readonly value: string;
    readonly valuePlaceholder: string;
    readonly source: string;
    readonly sourcePlaceholder: string;
    readonly sourceHelp: string;
    readonly seenOn: string;
    readonly linked: string;
    readonly before: string;
    readonly after: string;
    readonly done: {
      readonly heading: string;
      readonly again: string;
    };
    readonly how: string;
    readonly change: string;
  };
  readonly suggest: {
    readonly title: string;
    readonly description: string;
    readonly heading: string;
    readonly intro: string;
    readonly steps: readonly [string, string, string, string];
    readonly name: string;
    readonly namePlaceholder: string;
    readonly website: string;
    readonly websitePlaceholder: string;
    readonly family: string;
    readonly familyHelp: Readonly<Record<Family, string>>;
    readonly unknown: {
      readonly label: string;
      readonly help: string;
    };
    readonly countries: string;
    readonly addCountry: string;
    readonly countryPlaceholder: string;
    readonly countryNone: string;
    readonly methods: string;
    readonly otherMethod: string;
    readonly links: string;
    readonly linksPlaceholder: string;
    readonly linksHelp: string;
    readonly linked: string;
    readonly listed: string;
    readonly listedText: string;
    readonly seeSheet: string;
    readonly reportIt: string;
    readonly recap: {
      readonly name: string;
      readonly website: string;
      readonly family: string;
      readonly countries: string;
      readonly methods: string;
      readonly links: string;
      readonly linked: string;
      readonly email: string;
      readonly credit: string;
    };
    readonly done: {
      readonly heading: string;
      readonly again: string;
    };
    readonly how: string;
  };
  readonly experience: ExperienceStrings;
  readonly common: {
    readonly contribute: string;
    readonly stepsLabel: string;
    readonly progress: string;
    readonly optional: string;
    readonly back: string;
    readonly next: string;
    readonly send: string;
    readonly sending: string;
    readonly retry: string;
    readonly saved: string;
    readonly edit: string;
    readonly remove: string;
    readonly no: string;
    readonly noHelp: string;
    readonly yes: string;
    readonly yesHelp: string;
    readonly email: string;
    readonly emailPlaceholder: string;
    readonly emailHelp: string;
    readonly credit: string;
    readonly creditName: string;
    readonly creditPlaceholder: string;
    readonly notLinked: string;
    readonly isLinked: string;
    readonly withEmail: string;
    readonly withoutEmail: string;
    readonly anonymous: string;
    readonly notGiven: string;
    readonly seen: string;
    readonly licence: string;
    readonly how: string;
    readonly howSend: string;
    readonly howCheck: string;
    readonly howCheckText: string;
    readonly howPublish: string;
    readonly howPublishText: string;
    readonly developer: string;
    readonly toFix: {
      readonly one: string;
      readonly other: string;
    };
    readonly toFixText: string;
    readonly failed: string;
    readonly failedText: string;
    readonly noScript: string;
    readonly received: string;
    readonly reviewed: string;
    readonly reviewedText: string;
    readonly published: string;
    readonly publishedText: string;
    readonly noMail: string;
    readonly home: string;
    readonly errors: Readonly<Record<ErrorCode, string>>;
  };
}
