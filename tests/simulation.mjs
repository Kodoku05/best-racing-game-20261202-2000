import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { Race } from '../game/src/race.js';
import { CARS,TRACKS } from '../game/src/config.js';
const matrix=[];
for(let track=0;track<3;track++)for(let car=0;car<3;car++){
  const race=new Race(track,car,1),result=race.selftest();
  matrix.push({track:TRACKS[track].name,car:CARS[car].name,...result});
  assert.ok(result.pass,`${TRACKS[track].name} / ${CARS[car].name} must finish competitively`);
  assert.equal(result.laps,3);
  assert.ok(race.cars.every(c=>c.finished),'All eight finish times must be measured');
}
writeFileSync('tests/simulation-results.json',JSON.stringify(matrix,null,2)+'\n');
console.log(JSON.stringify(matrix,null,2));
