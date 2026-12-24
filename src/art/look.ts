import type { RGB } from './pixel';

export type Hat = 'none' | 'wizard' | 'hood' | 'bandana' | 'cap' | 'helm' | 'crown' | 'kettle' | 'mask' | 'circlet' | 'coif' | 'greathelm' | 'feather';
/** A person's colours. How they are built is in figure.ts. */
export interface Look {
  hair: RGB;
  clothes: RGB;
  pants: RGB;
  skin?: RGB;
  boots?: RGB;
  accent?: RGB;
  hat?: Hat;
  hatColor?: RGB;
  staff?: RGB;
}
