'use strict';

// Reads the command line by hand. It is not much code and it keeps the
// project free of dependencies.

const VERSION = require('../package.json').version;

function helpText() {
  return [
    'csv-lab - look at a CSV file before you trust it',
    '',
    'Usage:',
    '  csv-lab profile <file.csv> [--json]',
    '  csv-lab clean <file.csv> --out <file.csv> [--fill <text>] [--drop-missing] [--no-dedupe]',
    '  csv-lab --help',
    '  csv-lab --version',
    '',
    'Commands:',
    '  profile   Count the rows and columns, guess the type of each column, and',
    '            show missing values, duplicate rows, min/max/mean for numbers',
    '            and the most common value for text.',
    '  clean     Write a cleaned copy of the file. Duplicate rows are removed,',
    '            empty cells are filled with --fill, or whole rows are dropped',
    '            with --drop-missing.',
    '',
    'Options:',
    '  --out <path>     Where to write the cleaned file. Required for clean.',
    '  --fill <text>    Text for the empty cells, for example --fill 0.',
    '  --drop-missing   Drop every row that still has an empty cell.',
    '  --no-dedupe      Keep the duplicate rows.',
    '  --json           Print the profile as JSON instead of a table.',
    '  -h, --help       Show this help.',
    '  -v, --version    Show the version.'
  ].join('\n');
}

function parseArgs(argv) {
  const options = {
    command: null,
    file: null,
    out: null,
    fill: undefined,
    dropMissing: false,
    dedupe: true,
    json: false
  };

  const positional = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (arg === '--help' || arg === '-h') {
      options.help = true;
      continue;
    }

    if (arg === '--version' || arg === '-v') {
      options.version = VERSION;
      continue;
    }

    if (arg === '--out') {
      const value = argv[++i];
      if (value === undefined) throw new Error('--out needs a file name after it');
      options.out = value;
      continue;
    }

    if (arg === '--fill') {
      const value = argv[++i];
      if (value === undefined) throw new Error('--fill needs a value after it');
      options.fill = value;
      continue;
    }

    if (arg === '--drop-missing') {
      options.dropMissing = true;
      continue;
    }

    if (arg === '--no-dedupe') {
      options.dedupe = false;
      continue;
    }

    if (arg === '--json') {
      options.json = true;
      continue;
    }

    if (arg.startsWith('-')) {
      throw new Error('I do not know the option ' + arg);
    }

    positional.push(arg);
  }

  if (options.help || options.version) {
    return options;
  }

  if (positional.length === 0) {
    throw new Error('I need a command, either profile or clean');
  }

  if (positional.length > 2) {
    throw new Error('Too many arguments: ' + positional.join(' '));
  }

  options.command = positional[0];

  if (options.command !== 'profile' && options.command !== 'clean') {
    throw new Error('I do not know the command ' + options.command + ', use profile or clean');
  }

  options.file = positional[1] || null;

  if (!options.file) {
    throw new Error('Which file? Give me a .csv file after ' + options.command);
  }

  return options;
}

module.exports = { parseArgs: parseArgs, helpText: helpText, VERSION: VERSION };
