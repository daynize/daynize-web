import { FUNCTIONAL_GROUPS } from './functional-english-data.mjs?v=34';
import { FUNCTIONAL_ICONS, FUNCTIONAL_HERO_ART } from './functional-icons.mjs?v=34';
import { renderLesson } from './lesson-page.mjs?v=34';

renderLesson({ key: 'functional', title: '상황 해결 기능 영어', groups: FUNCTIONAL_GROUPS, icons: FUNCTIONAL_ICONS, heroArt: FUNCTIONAL_HERO_ART });
