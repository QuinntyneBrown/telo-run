import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { GROUPS, checkReferences, fileProblems, sectionProblems, setProblems, shortSections } from '../references.check.mjs';

const COUNT = 20;
/** 100 complete entries, 5 in each of 20 sections, looking four ways. */
const manifest = () => ({
  absences: [],
  references: Array.from({ length: 100 }, (_, i) => ({
    id: `r${i}`, url: `https://example.org/${i}`, author: 'A Person', licence: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
    attribution: 'A Person, CC BY-SA 4.0', seenOn: '2027-01-01', section: 1 + Math.floor(i / 5), direction: (i * 90) % 360, directionFrom: 'estimated',
    groups: [...new Set(['water', 'sky', 'landmarks', GROUPS[i % 8]])], atChosenTime: i < 20, file: null,
  })),
});
const all = (m) => [...setProblems(m, COUNT), ...sectionProblems(m, COUNT)].join('\n');

test('the real reference set passes, with its gaps explained (L2-050, L2-051)', () => {
  assert.deepEqual(checkReferences(), []);
});

test('a good example passes', () => assert.equal(all(manifest()), ''));

describe('the set is large and even (L2-050 AC1, AC3)', () => {
  test('99 images', () => { const m = manifest(); m.references.pop(); assert.match(all(m), /99 images/); });
  test('a thin group', () => {
    const m = manifest();
    m.references.forEach((r, i) => { if (i > 8) r.groups = r.groups.filter((g) => g !== 'light'); });
    assert.match(all(m), /light has 1 images/);
  });
  test('19 pictures of the chosen time', () => { const m = manifest(); m.references[0].atChosenTime = false; assert.match(all(m), /19 images show the chosen time/); });
});

describe('each entry is complete (L2-051 AC1)', () => {
  const broken = {
    url: ['', /no source address/], author: [' ', /no author/], licence: [{}, /no licence name/], seenOn: [undefined, /no date it was seen/],
    section: [21, /no section/], groups: [['people'], /unknown one/], atChosenTime: ['yes', /chosen time/], direction: [null, /its direction/],
    directionFrom: ['guess', /its direction/], id: ['r8', /r8 is listed twice/],
  };
  for (const [field, [value, reason]] of Object.entries(broken)) {
    test(field, () => { const m = manifest(); m.references[7][field] = value; assert.match(all(m), reason); });
  }
  test('a vanished source does not break the evidence, a lost date does (F2)', () => {
    const m = manifest();
    m.references[3].url = 'https://vanished.invalid/picture';
    assert.equal(all(m), '');
    const { seenOn } = m.references[3];
    delete m.references[3].seenOn;
    assert.match(all(m), /r3 has no date it was seen/);
    m.references[3].seenOn = seenOn;
    assert.equal(all(m), '');
  });
});

describe('every section is seen from two sides (L2-050 AC2, AC4, F3)', () => {
  const here = (m) => m.references.filter((r) => r.section === 4);
  test('two images', () => {
    const m = manifest();
    here(m).slice(2).forEach((r) => { r.section = 5; });
    assert.match(all(m), /section 4 has 2 images/);
    m.absences.push({ section: 4, what: 'images', reason: 'No free picture was found' });
    assert.equal(all(m), '');
    assert.deepEqual(shortSections(m), [4]);
  });
  test('one direction', () => {
    const m = manifest();
    here(m).forEach((r, i) => { r.direction = 350 + i * 8 - (i > 1 ? 360 : 0); });
    assert.match(all(m), /section 4 is not seen from two directions/);
  });
  test('no water, with and without its absence', () => {
    const m = manifest();
    here(m).forEach((r) => { r.groups = ['sky', 'landmarks']; });
    assert.match(all(m), /section 4 shows no water and does not say so/);
    m.absences.push({ section: 4, what: 'water', reason: ' ' });
    assert.match(all(m), /no reason/);
    m.absences[0].reason = 'The path is on a dry slope';
    assert.equal(all(m), '');
  });
});

describe('only free licences become files (L2-051 AC2, AC3)', () => {
  const withFile = (name, attribution = 'A Person') => {
    const m = manifest();
    Object.assign(m.references[0], { file: 'a.jpg', attribution, licence: { name, url: 'https://example.org/' } });
    return m;
  };
  for (const name of ['CC0', 'Public domain', 'CC BY 2.0', 'CC BY-SA 3.0']) {
    test(name, () => assert.deepEqual(fileProblems(withFile(name), ['a.jpg']), []));
  }
  for (const name of ['CC BY-NC 4.0', 'CC BY-ND 4.0', 'All rights reserved', 'CC BY-NC-SA 4.0']) {
    test(`${name} is refused`, () => assert.match(fileProblems(withFile(name), ['a.jpg']).join(), /may only be linked/));
  }
  test('no attribution', () => assert.match(fileProblems(withFile('CC BY 4.0', null), ['a.jpg']).join(), /without its attribution/));
  test('an unknown image', () => assert.match(fileProblems(withFile('CC0'), ['a.jpg', 'extra.jpg']).join(), /extra\.jpg has no entry/));
  test('a missing image', () => assert.match(fileProblems(withFile('CC0'), []).join(), /a\.jpg, which is not there/));
});
