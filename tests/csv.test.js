const test = require('node:test');
const assert = require('node:assert');
const { parse, stringify } = require('../lib/csv');

test('reads a small table', () => {
  assert.deepStrictEqual(parse('a,b\n1,2\n3,4\n'), [['a', 'b'], ['1', '2'], ['3', '4']]);
});

test('a comma inside quotes is not a separator', () => {
  const rows = parse('name,note\nOmar,"Cairo, Egypt"\n');
  assert.deepStrictEqual(rows, [['name', 'note'], ['Omar', 'Cairo, Egypt']]);
});

test('two quotes inside a quoted value mean one quote', () => {
  const rows = parse('id,note\n1,"He said ""ok"""\n');
  assert.deepStrictEqual(rows[1], ['1', 'He said "ok"']);
});

test('a newline inside quotes stays inside the value', () => {
  const rows = parse('id,note\n1,"two\nlines"\n2,plain\n');
  assert.strictEqual(rows.length, 3);
  assert.strictEqual(rows[1][1], 'two\nlines');
  assert.deepStrictEqual(rows[2], ['2', 'plain']);
});

test('windows line endings work too', () => {
  assert.deepStrictEqual(parse('a,b\r\n1,2\r\n'), [['a', 'b'], ['1', '2']]);
});

test('empty values are kept', () => {
  assert.deepStrictEqual(parse('a,b,c\n1,,3\n')[1], ['1', '', '3']);
});

test('blank lines are skipped', () => {
  assert.deepStrictEqual(parse('a,b\n\n1,2\n'), [['a', 'b'], ['1', '2']]);
});

test('a byte order mark at the start is removed', () => {
  assert.deepStrictEqual(parse('\ufeffa,b\n1,2\n')[0], ['a', 'b']);
});

test('a quote that never closes is an error with the line number', () => {
  assert.throws(() => parse('a,b\n1,"open\n'), /line 2/);
});

test('writing puts the quotes back where they are needed', () => {
  const rows = [['name', 'note'], ['Omar', 'Cairo, Egypt'], ['Sara', 'He said "ok"']];
  const text = stringify(rows);
  assert.deepStrictEqual(parse(text), rows);
});
