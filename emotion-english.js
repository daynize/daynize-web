import { EMOTION_GROUPS } from './emotion-english-data.mjs?v=33';
import { EMOTION_ICONS, EMOTION_HERO_ART } from './emotion-icons.mjs?v=33';
import { renderLesson } from './lesson-page.mjs?v=33';

renderLesson({ key: 'emotion', title: '감정·성격 영어', groups: EMOTION_GROUPS, icons: EMOTION_ICONS, heroArt: EMOTION_HERO_ART });
