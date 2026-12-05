import type { SceneRender } from './kit';
import { bedroom } from './bedroom.svg';
import { bathroom } from './bathroom.svg';
import { kitchen } from './kitchen.svg';
import { street } from './street.svg';
import { classroom } from './classroom.svg';
import { schoolyard } from './schoolyard.svg';
import { cafeteria } from './cafeteria.svg';
import { park } from './park.svg';
import { community } from './community.svg';
import { dining } from './dining.svg';
import { bedroomNight } from './bedroom-night.svg';
import { library } from './library.svg';
import { gym } from './gym.svg';
import { livingRoom } from './living-room.svg';
import { market } from './market.svg';

export const SCENES: Record<string, SceneRender> = {
  bedroom,
  bathroom,
  kitchen,
  street,
  classroom,
  schoolyard,
  cafeteria,
  park,
  community,
  dining,
  'bedroom-night': bedroomNight,
  library,
  gym,
  'living-room': livingRoom,
  market,
};

export type { SceneCtx, SceneRender } from './kit';
