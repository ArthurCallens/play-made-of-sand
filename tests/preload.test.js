// The list of files in index.html has to match what the game imports.
import test from 'node:test';
import assert from 'node:assert/strict';
import { block, current } from '../tools/preload.mjs';
test('index.html preloads every file of the game', () => assert.equal(current(), block, 'run: node tools/preload.mjs'));
