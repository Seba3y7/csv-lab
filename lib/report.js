'use strict';

// Turns the profile object into the text the tool prints.

function pad(text, width) {
  const value = String(text);
  return value + ' '.repeat(Math.max(0, width - value.length));
}

function plural(count, one, many) {
  return count + ' ' + (count === 1 ? one : many);
}

function formatProfile(result, fileName) {
  const lines = [];

  lines.push(fileName);
  lines.push(plural(result.rowCount, 'row', 'rows') + ', ' + plural(result.columnCount, 'column', 'columns'));

  if (result.duplicateRows > 0) {
    lines.push(plural(result.duplicateRows, 'duplicate row', 'duplicate rows'));
  }

  if (result.raggedRows > 0) {
    lines.push(plural(result.raggedRows, 'row has', 'rows have') +
      ' a different number of fields than the header');
  }

  lines.push('');

  const titles = ['column', 'type', 'missing', 'unique', 'summary'];
  const body = result.columns.map(function (column) {
    return [column.name, column.type, column.missing, column.unique, column.summary];
  });

  const widths = titles.map(function (title, index) {
    let width = title.length;
    for (const row of body) {
      width = Math.max(width, String(row[index]).length);
    }
    return width;
  });

  lines.push(titles.map(function (title, index) {
    return pad(title, widths[index]);
  }).join('  ').replace(/\s+$/, ''));

  for (const row of body) {
    lines.push(row.map(function (cell, index) {
      return pad(cell, widths[index]);
    }).join('  ').replace(/\s+$/, ''));
  }

  return lines.join('\n');
}

function formatClean(result, info) {
  const lines = [];

  lines.push('Read ' + info.input + ': ' + plural(info.rowCount, 'row', 'rows') +
    ', ' + plural(info.columnCount, 'column', 'columns'));

  if (info.dedupe) {
    lines.push('Removed ' + plural(result.removedDuplicates, 'duplicate row', 'duplicate rows'));
  }

  if (info.fill !== undefined) {
    lines.push('Filled ' + plural(result.filledCells, 'empty cell', 'empty cells') +
      ' with "' + info.fill + '"');
  }

  if (info.dropMissing) {
    lines.push('Dropped ' + plural(result.droppedRows, 'row', 'rows') + ' with missing values');
  }

  lines.push('Wrote ' + info.out + ': ' + plural(result.rows.length, 'row', 'rows') +
    ', ' + plural(info.columnCount, 'column', 'columns'));

  return lines.join('\n');
}

module.exports = { formatProfile: formatProfile, formatClean: formatClean };
