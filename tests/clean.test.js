const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const { clean } = require('../lib/clean');
const { parse, stringify } = require('../lib/csv');

function load(name) {
  const text = fs.readFileSync(path.join(__dirname, 'fixtures', name), 'utf8');
  const rows = parse(text);
  return { header: rows[0], rows: rows.slice(1) };
}

test('removes the duplicate rows', () => {
  const table = load('people.csv');
  const result = clean(table.header, table.rows, {});

  assert.strictEqual(result.removedDuplicates, 2);
  assert.strictEqual(result.rows.length, 8);
});

test('keeps the duplicates when dedupe is off', () => {
  const table = load('people.csv');
  const result = clean(table.header, table.rows, { dedupe: false });

  assert.strictEqual(result.removedDuplicates, 0);
  assert.strictEqual(result.rows.length, 10);
});

test('fills the empty cells with the text it is given', () => {
  const table = load('people.csv');
  const result = clean(table.header, table.rows, { fill: 'NA' });

  assert.strictEqual(result.filledCells, 2);
  const sara = result.rows.find(function (row) { return row[1] === 'Sara'; });
  assert.strictEqual(sara[4], 'NA');
});

test('drops the rows that still have an empty cell', () => {
  const table = load('people.csv');
  const result = clean(table.header, table.rows, { dropMissing: true });

  assert.strictEqual(result.droppedRows, 2);
  assert.strictEqual(result.rows.length, 6);
});

test('pads a row that has too few fields', () => {
  const result = clean(['a', 'b', 'c'], [['1'], ['2', '3', '4']], { fill: 'x' });

  assert.deepStrictEqual(result.rows[0], ['1', 'x', 'x']);
  assert.strictEqual(result.filledCells, 2);
});

test('the cleaned table can be written and read again', () => {
  const table = load('messy.csv');
  const result = clean(table.header, table.rows, { fill: 'missing' });
  const text = stringify([table.header].concat(result.rows));

  assert.deepStrictEqual(parse(text), [table.header].concat(result.rows));
});
