import { REPAIR_GROUPS } from './repair-english-data.mjs?v=32';
import { REPAIR_ICONS, REPAIR_HERO_ART } from './repair-icons.mjs?v=32';
import { renderLesson } from './lesson-page.mjs?v=32';

renderLesson({ key: 'repair', title: '수리·관리 영어', groups: REPAIR_GROUPS, icons: REPAIR_ICONS, heroArt: REPAIR_HERO_ART });
