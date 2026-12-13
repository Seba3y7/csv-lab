'use strict';

// A CSV reader and writer.
// The parser walks the text one character at a time, because a comma or a
// newline inside quotes is part of the value, not a separator.

function parse(text) {
  if (typeof text !== 'string') {
    throw new Error('parse() wants a string');
  }

  // Some editors put a byte order mark at the start of the file.
  if (text.charCodeAt(0) === 0xfeff) {
    text = text.slice(1);
  }

  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let line = 1;
  let fieldStartLine = 1;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
        continue;
      }
      if (ch === '\n') line++;
      field += ch;
      continue;
    }

    if (ch === '"' && field === '') {
      inQuotes = true;
      fieldStartLine = line;
      continue;
    }

    if (ch === ',') {
      row.push(field);
      field = '';
      continue;
    }

    if (ch === '\r') {
      continue;
    }

    if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      line++;
      continue;
    }

    field += ch;
  }

  if (inQuotes) {
    throw new Error('A quoted value starts on line ' + fieldStartLine + ' and never closes');
  }

  // The last row has no newline after it.
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  // A completely empty line is not a row.
  return rows.filter(function (candidate) {
    return !(candidate.length === 1 && candidate[0] === '');
  });
}

function needsQuotes(value) {
  return /[",\r\n]/.test(value) || value !== value.trim();
}

function escapeValue(value) {
  const text = String(value);
  if (needsQuotes(text)) {
    return '"' + text.replace(/"/g, '""') + '"';
  }
  return text;
}

function stringify(rows) {
  return rows.map(function (row) {
    return row.map(escapeValue).join(',');
  }).join('\n') + '\n';
}

module.exports = { parse: parse, stringify: stringify };
