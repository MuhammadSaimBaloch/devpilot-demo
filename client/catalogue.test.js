import test from 'node:test';
import assert from 'node:assert/strict';
import { price } from './catalogue.js';
test('formats whole dollar amounts', () => assert.equal(price(48), '$48'));
