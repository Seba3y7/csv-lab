#!/usr/bin/env node
'use strict';

// The command line part. It reads the file, calls the library and prints.

const fs = require('fs');

const { parse, stringify } = require('../lib/csv');
const { profile } = require('../lib/profile');
const { clean } = require('../lib/clean');
const { parseArgs, helpText } = require('../lib/args');
const { formatProfile, formatClean } = require('../lib/report');

function readTable(file) {
  let text;

  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (error) {
    throw new Error('I could not read ' + file + ' (' + error.message + ')');
  }

  const rows = parse(text);

  if (rows.length === 0) {
    throw new Error(file + ' has no rows in it');
  }

  return { header: rows[0], rows: rows.slice(1) };
}

function main(argv) {
  let options;

  try {
    options = parseArgs(argv);
  } catch (error) {
    console.error(error.message);
    console.error('');
    console.error(helpText());
    return 1;
  }

  if (options.help) {
    console.log(helpText());
    return 0;
  }

  if (options.version) {
    console.log('csv-lab ' + options.version);
    return 0;
  }

  let table;

  try {
    table = readTable(options.file);
  } catch (error) {
    console.error(error.message);
    return 2;
  }

  if (options.command === 'profile') {
    const result = profile(table.header, table.rows);

    if (options.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(formatProfile(result, options.file));
    }

    return 0;
  }

  if (!options.out) {
    console.error('clean needs --out <file.csv>, otherwise there is nowhere to write the result');
    return 1;
  }

  const result = clean(table.header, table.rows, options);
  const text = stringify([table.header].concat(result.rows));

  try {
    fs.writeFileSync(options.out, text);
  } catch (error) {
    console.error('I could not write ' + options.out + ' (' + error.message + ')');
    return 2;
  }

  console.log(formatClean(result, {
    input: options.file,
    out: options.out,
    rowCount: table.rows.length,
    columnCount: table.header.length,
    fill: options.fill,
    dedupe: options.dedupe,
    dropMissing: options.dropMissing
  }));

  return 0;
}

process.exitCode = main(process.argv.slice(2));
