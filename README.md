# csv-lab

A small command line tool in Node that looks at a CSV file before you use it. It counts the rows and columns, guesses what type each column is, and shows the missing values, the duplicate rows, min/max/mean for number columns and the most common value for text columns. It can also write a cleaned copy with the duplicates removed and the empty cells filled or the rows dropped.

I wrote it because I kept opening CSV files from assignments without knowing what was in them, and because I wanted to write a real CSV parser instead of splitting every line on commas.

## How to run it

You need Node 18 or newer. There is nothing to install.

```
node bin/csv-lab.js profile tests/fixtures/people.csv
node bin/csv-lab.js clean tests/fixtures/people.csv --out cleaned.csv --fill NA
```

If you want the `csv-lab` command itself, run `npm link` once in the project folder, then `csv-lab profile data.csv`.

## What it prints

Profile of the people fixture:

```
tests/fixtures/people.csv
10 rows, 5 columns
2 duplicate rows

column  type    missing  unique  summary
id      number  0        8       min 1, max 10, mean 4.6
name    text    0        7       most common "Omar" (3 times)
city    text    0        5       most common "Cairo" (5 times)
joined  date    0        8       from 2018-12-05 to 2024-05-11
score   number  2        6       min 65, max 91, mean 82.38
```

Cleaning the same file:

```
Read tests/fixtures/people.csv: 10 rows, 5 columns
Removed 2 duplicate rows
Filled 2 empty cells with "NA"
Wrote cleaned.csv: 8 rows, 5 columns
```

## Options

- `--out <path>` where the cleaned file goes. Required for `clean`.
- `--fill <text>` what to put in the empty cells, for example `--fill 0` or `--fill NA`.
- `--drop-missing` drop every row that still has an empty cell.
- `--no-dedupe` keep the duplicate rows.
- `--json` print the profile as JSON instead of a table, which is easier to use from another script.
- `-h`, `--help` show the help, `-v`, `--version` show the version.

## What each file does

- `bin/csv-lab.js` reads the arguments, reads the file and prints the result.
- `lib/csv.js` the parser and the writer. It goes through the text one character at a time so a comma or a newline inside quotes stays part of the value.
- `lib/profile.js` the column types, the missing values, the duplicates and the numbers.
- `lib/clean.js` the duplicate removal and the filling.
- `lib/args.js` the argument parsing and the help text.
- `lib/report.js` turns the result into the text you see in the terminal.
- `tests/` the tests and three small fixture files.

## Tests

```
npm test
```

or `node --test` in the project folder. The tests cover the parser (commas, quotes and newlines inside values, windows line endings, a quote that never closes), the type guessing and the cleaning.

## What I learned

- Splitting a line on commas breaks as soon as a value contains a comma, so the parser has to keep track of whether it is inside quotes, and a quote inside a quoted value is written twice.
- Guessing the type of a column means looking at every value in it, not only the first one, and deciding what to do when they disagree. I treat a mixed column as text.
- Most of the work was in the error messages: no arguments, a file that does not exist, `--out` missing, a quote that never closes.
- Writing the argument parsing by hand was fine at this size, and it kept the project with zero dependencies.
