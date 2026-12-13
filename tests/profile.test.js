const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const { profile, typeOf, columnType } = require('../lib/profile');
const { parse } = require('../lib/csv');

function load(name) {
  const text = fs.readFileSync(path.join(__dirname, 'fixtures', name), 'utf8');
  const rows = parse(text);
  return { header: rows[0], rows: rows.slice(1) };
}

function column(result, name) {
  return result.columns.find(function (entry) { return entry.name === name; });
}

test('guesses the type of one value', () => {
  assert.strictEqual(typeOf('12'), 'number');
  assert.strictEqual(typeOf('-3.25'), 'number');
  assert.strictEqual(typeOf('1e-3'), 'number');
  assert.strictEqual(typeOf('2024-01-02'), 'date');
  assert.strictEqual(typeOf('true'), 'boolean');
  assert.strictEqual(typeOf('Cairo'), 'text');
  assert.strictEqual(typeOf(''), 'empty');
});

test('a column of numbers is a number column', () => {
  assert.strictEqual(columnType(['1', '2.5', '-3']), 'number');
});

test('a column that mixes numbers and words is text', () => {
  assert.strictEqual(columnType(['1', 'two', '3']), 'text');
});

test('empty cells do not change the type of a column', () => {
  assert.strictEqual(columnType(['1', '', '3']), 'number');
});

test('counts the rows, the columns and the duplicates', () => {
  const table = load('people.csv');
  const result = profile(table.header, table.rows);

  assert.strictEqual(result.rowCount, 10);
  assert.strictEqual(result.columnCount, 5);
  assert.strictEqual(result.duplicateRows, 2);
});

test('works out missing values, min, max and mean', () => {
  const table = load('people.csv');
  const score = column(profile(table.header, table.rows), 'score');

  assert.strictEqual(score.type, 'number');
  assert.strictEqual(score.missing, 2);
  assert.strictEqual(score.unique, 6);
  assert.strictEqual(score.min, 65);
  assert.strictEqual(score.max, 91);
  assert.strictEqual(score.mean, 82.38);
});

test('finds the most common value of a text column', () => {
  const table = load('people.csv');
  const name = column(profile(table.header, table.rows), 'name');

  assert.strictEqual(name.type, 'text');
  assert.match(name.summary, /Omar/);
});

test('recognises dates and keeps the smallest and the largest', () => {
  const table = load('sales.csv');
  const day = column(profile(table.header, table.rows), 'day');

  assert.strictEqual(day.type, 'date');
  assert.strictEqual(day.min, '2024-01-02');
  assert.strictEqual(day.max, '2024-01-05');
});

test('a quoted value with a comma stays one value', () => {
  const table = load('messy.csv');
  const note = column(profile(table.header, table.rows), 'note');

  assert.strictEqual(note.type, 'text');
  assert.strictEqual(note.missing, 1);
  assert.strictEqual(note.unique, 3);
});

test('a row with too few fields is counted and padded', () => {
  const result = profile(['a', 'b', 'c'], [['1', '2', '3'], ['4']]);

  assert.strictEqual(result.raggedRows, 1);
  assert.strictEqual(result.columns[2].missing, 1);
});
