import { beforeEach, describe, expect, it } from 'vitest';

import { startRooms } from '../../client/room.helper.ts';
import { FakeAnimation, pointAt, withAnimations } from '../_motion.ts';
import { find, openPage } from '../_page.ts';

describe('Given the rooms of the home', () => {
  beforeEach(() => openPage());

  it('Then pointing at a line plays its room, without the wait it had in the first play', () => {
    const [door, guest] = [
      new FakeAnimation(find('.room.security .inside'), 700),
      new FakeAnimation(find('.room.security .guest'), 900),
    ];
    const battery = new FakeAnimation(find('.room.power .cell'), 1800);
    const transition = { effect: { target: find('.room.security') } };
    withAnimations([door, guest, battery, transition]);
    startRooms();

    pointAt(find('.home li.security'));

    // Both from the moment the first one starts: the guest still comes a little later than the door.
    expect([door.plays, guest.plays]).toEqual([[{ from: 700, rate: 1 }], [{ from: 700, rate: 1 }]]);
    expect(battery.plays).toEqual([]);
  });

  it('Then a room that did not wait plays from its start', () => {
    const lamp = new FakeAnimation(find('.room.available .light'));
    withAnimations([lamp]);
    startRooms();

    pointAt(find('.home li.available'));

    expect(lamp.plays).toEqual([{ from: 0, rate: 1 }]);
  });
});
