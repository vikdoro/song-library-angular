import { Routes } from '@angular/router';
import { langCanMatch } from './i18n/lang';
import { ScorePage } from './score/score-page/score-page';
import { SongList } from './song-list/song-list';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/en' },
  {
    path: ':lang',
    canMatch: [langCanMatch],
    children: [
      { path: '', component: SongList },
      { path: 'song/:key', component: ScorePage },
    ],
  },
  { path: '**', redirectTo: '/en' },
];
