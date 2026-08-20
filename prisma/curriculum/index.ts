import { LevelSeed } from './dsl';
import { cabaiC1 } from './cabai-c1';
import { cabaiC2 } from './cabai-c2';
import { terongT1 } from './terong-t1';
import { padiP1 } from './padi-p1';

/**
 * Seluruh Kelas Tandur yang dipublikasikan. Urutan array tidak penting --
 * yang menentukan urutan di peta adalah field `order` pada tiap level.
 */
export const CURRICULUM: LevelSeed[] = [cabaiC1, cabaiC2, terongT1, padiP1];

export * from './dsl';
