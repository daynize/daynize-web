import { MEDICAL_GROUPS } from './medical-english-data.mjs?v=34';
import { MEDICAL_ICONS, MEDICAL_HERO_ART } from './medical-icons.mjs?v=34';
import { renderLesson } from './lesson-page.mjs?v=34';

renderLesson({ key: 'medical', title: '증상·병원 영어', groups: MEDICAL_GROUPS, icons: MEDICAL_ICONS, heroArt: MEDICAL_HERO_ART });
