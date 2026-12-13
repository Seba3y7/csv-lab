'use strict';

// Builds the cleaned copy of the table. Nothing is written here, the caller
// decides where the result goes.

function clean(header, rows, options) {
  const settings = options || {};
  const dedupe = settings.dedupe !== false;
  const fill = settings.fill;
  const dropMissing = settings.dropMissing === true;

  const columnCount = header.length;
  const kept = [];
  const seen = new Set();
  let removedDuplicates = 0;
  let droppedRows = 0;
  let filledCells = 0;

  for (const original of rows) {
    let row = original.slice();

    if (row.length < columnCount) {
      row = row.concat(new Array(columnCount - row.length).fill(''));
    } else if (row.length > columnCount) {
      row = row.slice(0, columnCount);
    }

    if (dedupe) {
      const key = row.join('\u0000');
      if (seen.has(key)) {
        removedDuplicates++;
        continue;
      }
      seen.add(key);
    }

    const emptyCells = row.filter(function (value) {
      return String(value).trim() === '';
    }).length;

    if (dropMissing && emptyCells > 0) {
      droppedRows++;
      continue;
    }

    if (fill !== undefined && emptyCells > 0) {
      row = row.map(function (value) {
        return String(value).trim() === '' ? fill : value;
      });
      filledCells += emptyCells;
    }

    kept.push(row);
  }

  return {
    rows: kept,
    removedDuplicates: removedDuplicates,
    droppedRows: droppedRows,
    filledCells: filledCells
  };
}

module.exports = { clean: clean };
