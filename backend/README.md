# Wedge Litter Map — Backend

Firebase project (`litter-map-69921`) providing Firestore storage and Cloud Functions for the WEDGE Litter Tracker.

## Firestore data model

### `reports` collection

| Field       | Type               | Notes                                   |
|-------------|--------------------|-----------------------------------------|
| `latitude`  | number             | Immutable after creation                |
| `longitude` | number             | Immutable after creation                |
| `timestamp` | timestamp          | When the litter was reported            |
| `cleanedAt` | timestamp \| null  | `null` until marked cleaned; write-once |

Active (uncleaned) reports have `cleanedAt == null`. A composite index on `(cleanedAt ASC, timestamp ASC)` supports snapshot queries that filter on this field.

## Local development

Run the Firebase emulators from `backend/` (requires `firebase-tools` installed globally):

```bash
npm run dev
```

This starts the Firestore emulator on port 8080, the Auth emulator on port 9099, and the emulator UI at `http://localhost:4000`. See `frontend/README.md` for how to connect the frontend to the emulators.

## Deploying

Run from `backend/`:

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
firebase deploy --only functions
firebase deploy   # all of the above
```
