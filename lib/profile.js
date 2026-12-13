'use strict';

// Works out what is inside a table: column types, missing values, duplicates
// and a few numbers per column.

const NUMBER = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const BOOLEAN = /^(true|false)$/i;

function typeOf(value) {
  const text = String(value).trim();

  if (text === '') return 'empty';
  if (NUMBER.test(text)) return 'number';
  if (DATE.test(text) && !isNaN(Date.parse(text))) return 'date';
  if (BOOLEAN.test(text)) return 'boolean';
  return 'text';
}

function columnType(values) {
  const kinds = new Set();

  for (const value of values) {
    const kind = typeOf(value);
    if (kind !== 'empty') kinds.add(kind);
  }

  if (kinds.size === 0) return 'empty';
  if (kinds.size === 1) return Array.from(kinds)[0];
  return 'text';
}

function mostCommon(values) {
  const counts = new Map();

  for (const value of values) {
    const text = String(value).trim();
    if (text === '') continue;
    counts.set(text, (counts.get(text) || 0) + 1);
  }

  let best = null;

  for (const [value, count] of counts) {
    if (best === null || count > best.count || (count === best.count && value < best.value)) {
      best = { value: value, count: count };
    }
  }

  return best;
}

function describeColumn(name, values) {
  const type = columnType(values);
  const filled = values
    .map(function (value) { return String(value).trim(); })
    .filter(function (value) { return value !== ''; });

  const column = {
    name: name,
    type: type,
    missing: values.length - filled.length,
    unique: new Set(filled).size,
    summary: ''
  };

  if (type === 'number') {
    const numbers = filled.map(Number);
    const sum = numbers.reduce(function (total, value) { return total + value; }, 0);
    column.min = Math.min.apply(null, numbers);
    column.max = Math.max.apply(null, numbers);
    column.mean = round(sum / numbers.length);
    column.summary = 'min ' + column.min + ', max ' + column.max + ', mean ' + round(column.mean);
  } else if (type === 'date') {
    column.min = filled.slice().sort()[0];
    column.max = filled.slice().sort()[filled.length - 1];
    column.summary = 'from ' + column.min + ' to ' + column.max;
  } else if (type === 'boolean') {
    const common = mostCommon(filled);
    column.summary = common
      ? 'mostly ' + common.value + ' (' + common.count + ' of ' + filled.length + ')'
      : '';
  } else if (type === 'text') {
    const common = mostCommon(filled);
    column.summary = common
      ? 'most common "' + common.value + '" (' + times(common.count) + ')'
      : '';
  }

  return column;
}

function times(count) {
  return count === 1 ? 'once' : count + ' times';
}

function round(value) {
  return Math.round(value * 100) / 100;
}

function profile(header, rows) {
  const columnCount = header.length;
  const normalized = rows.map(function (row) {
    if (row.length < columnCount) {
      return row.concat(new Array(columnCount - row.length).fill(''));
    }
    return row.slice(0, columnCount);
  });

  const columns = header.map(function (name, index) {
    return describeColumn(name, normalized.map(function (row) { return row[index]; }));
  });

  const seen = new Set();
  let duplicateRows = 0;

  for (const row of normalized) {
    const key = row.join('\u0000');
    if (seen.has(key)) duplicateRows++;
    else seen.add(key);
  }

  const raggedRows = rows.filter(function (row) {
    return row.length !== columnCount;
  }).length;

  return {
    rowCount: rows.length,
    columnCount: columnCount,
    duplicateRows: duplicateRows,
    raggedRows: raggedRows,
    columns: columns
  };
}

module.exports = { profile: profile, typeOf: typeOf, columnType: columnType, mostCommon: mostCommon };
