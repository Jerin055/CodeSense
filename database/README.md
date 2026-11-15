# CodeSense Database

This directory manages database schemas, seeds, and migration scripts for CodeSense.

## Structure

- `seeds/problems.json`: Exactly 100 curated C algorithmic problems across 12 domains with comprehensive testcases and optimal solutions.
- `seeds/seedProblems.js`: Idempotent bulk upsert script for MongoDB using unique problem keys.
- `schemas/problem.schema.json`: JSON schema specification for Problem documents (including domain category validation).
- `migrations/`: Place database migration scripts here when updating schemas.

## Problem Dataset (100 Problems)

The seeded dataset contains 100 benchmark C programming problems across 12 target domains:
- **Basic Math and Conditionals** (12)
- **Number Theory** (10)
- **Loops and Iteration** (8)
- **Arrays and Sorting** (12)
- **Strings and Text Processing** (12)
- **Pointers and Structures** (8)
- **Recursion and Functions** (8)
- **Data Structures** (10)
- **Matrix Operations** (5)
- **File Handling** (5)
- **Bit Manipulation** (5)
- **Miscellaneous Algorithms** (5)

## Seeding the Database

The seeder uses MongoDB `bulkWrite` with `upsert: true` on `{ key: problem.key }` to guarantee safe and idempotent execution without duplicating records.

Ensure `backend/.env` contains your `MONGO_URI`, then execute:

```bash
# From repository root
npm run db:seed

# Or directly from backend
cd backend
npm run seed
```

## Verifying MongoDB Integrity

Run the verification script to audit document counts, unique keys, intent labels, and required schema fields:

```bash
node scripts/verify_mongodb.js
```
