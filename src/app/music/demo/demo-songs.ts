// The only song content in this public repo.
// Spec: docs/milestones/01-song-list-and-score-viewer/03-song-types-and-demo-songs.md
import { Lang } from '../../i18n/lang';
import { Song } from '../types';
import odeToJoy from './en/ode-to-joy';
import twinkleTwinkleLittleStar from './en/twinkle-twinkle-little-star';
import enElmentemAVasarbaFelpenzzel from './hu/en-elmentem-a-vasarba-felpenzzel';
import mennybolAzAngyal from './hu/mennybol-az-angyal';
import tavasziSzelVizetAraszt from './hu/tavaszi-szel-vizet-araszt';
import tavasziSzelVizetArasztKetszolamu from './hu/tavaszi-szel-vizet-araszt-ketszolamu';

/** Old song folders: one per language, plus songs shown in every language. */
export type SongFolder = Lang | 'shared';

export const DEMO_SONGS: Readonly<Record<SongFolder, readonly Song[]>> = {
  hu: [
    enElmentemAVasarbaFelpenzzel,
    mennybolAzAngyal,
    tavasziSzelVizetAraszt,
    tavasziSzelVizetArasztKetszolamu,
  ],
  en: [odeToJoy, twinkleTwinkleLittleStar],
  shared: [],
};
