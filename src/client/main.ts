import { startClock } from './clock.helper.ts';
import { playDrawings } from './drawing.helper.ts';
import { showDurations } from './duration.helper.ts';
import { followJumps } from './jump.helper.ts';
import { keepSectionOnLanguageChange } from './language-link.helper.ts';
import { startProblems } from './problem.helper.ts';
import { startRooms } from './room.helper.ts';
import { reserveBoldWidth } from './skill.helper.ts';
import { SparePartService } from './spare-part.service.ts';

// The page can be read without this file: it keeps the dates up to date, plays the drawings and moves the spare part.
showDurations(new Date());
startClock();
keepSectionOnLanguageChange();
followJumps();
reserveBoldWidth();
startProblems();
startRooms();

const sparePart = new SparePartService();
playDrawings(tile => {
  if (tile.contains(sparePart.sheet)) {
    sparePart.tour();
  }
});
