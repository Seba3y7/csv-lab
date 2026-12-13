# csv-lab

A small command line tool in Node that looks at a CSV file before you use it. It counts the rows and columns, guesses what type each column is, and shows the missing values, the duplicate rows, min/max/mean for number columns and the most common value for text columns. It can also write a cleaned copy with the duplicates removed and the empty cells filled or the rows dropped.

I wrote it because I kept opening CSV files from assignments without knowing what was in them, and because I wanted to write a real CSV parser instead of splitting every line on commas.

## How to run it

You need Node 18 or newer. There is nothing to install.

```
node bin/csv-lab.js profile tests/fixtures/people.csv
node bin/csv-lab.js clean tests/fixtures/people.csv --out cleaned.csv --fill NA
```

If you want the `csv-lab` command itself, run `npm link` once in the project folder.
