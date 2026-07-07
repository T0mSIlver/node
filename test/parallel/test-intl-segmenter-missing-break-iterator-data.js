'use strict';
const common = require('../common');
const assert = require('assert');

if (!common.hasIntl)
  common.skip('missing Intl');

// Refs: https://github.com/nodejs/node/issues/51752
// When the ICU data bundle does not include break iterator data (for
// example small-icu builds, where the brkitr tree is stripped), creating
// an Intl.Segmenter must fail with a catchable RangeError instead of
// constructing a segmenter that crashes the process on first use.

for (const granularity of ['grapheme', 'word', 'sentence']) {
  let segmenter;
  try {
    segmenter = new Intl.Segmenter('en', { granularity });
  } catch (err) {
    // Construction may only fail when the build lacks break iterator
    // data; a full-icu build must always succeed.
    assert(!common.hasFullICU);
    assert(err instanceof RangeError);
    continue;
  }
  // If construction succeeded, segmentation must work end-to-end.
  const segments = [...segmenter.segment('Hello world')];
  assert.ok(segments.length > 0);
  assert.strictEqual(segments.map((s) => s.segment).join(''), 'Hello world');
}
