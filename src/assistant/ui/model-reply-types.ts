import type { ModelReading } from '../model-types';

export interface ModelReply {
  readonly session: string;
  readonly reading: ModelReading;
}
