# CodeSense Database

This directory manages database schemas, seeds, and migration scripts for CodeSense.

## Structure

- `seeds/problems.json`: Curated algorithmic problems, test suites, and optimal solutions.
- `seeds/seedProblems.js`: Database seeding script for MongoDB.
- `schemas/problem.schema.json`: JSON schema specification for Problem documents.
- `migrations/`: Place database migration scripts here when updating schemas.

## Seeding the Database

Ensure `backend/.env` contains your `MONGO_URI`, then execute:

```bash
# From repository root
npm run db:seed

# Or directly from backend
cd backend
npm run seed
```
