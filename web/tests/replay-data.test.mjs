import assert from 'node:assert/strict';
import test from 'node:test';
import { predictions } from '../src/replay-data.ts';

const samples = [{ id: '123' }];

test('matches a scenario-qualified ID and leaves optional values blank', () => {
  const csv = 'id,pred_east_m,pred_north_m\n36/123,3,0\n';
  const pose = predictions(csv, samples, '36').get('123');
  assert.deepEqual(pose.predicted, [3, 0]);
  assert.deepEqual(pose.truth, [null, null]);
});

test('rejects invalid required prediction values with the sample ID', () => {
  for (const [header, coordinates] of [
    ['pred_east_m,pred_north_m', 'nope,4'],
    ['pred_east_m,pred_north_m', '3,'],
    ['pred_dx,pred_dy', '3,Infinity'],
  ]) {
    const csv = 'id,' + header + '\n36/123,' + coordinates + '\n';
    assert.throws(() => predictions(csv, samples, '36'), /Sample 123 needs two finite predicted/);
  }
});
