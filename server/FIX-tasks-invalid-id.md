# Fix: `GET /api/tasks` returns `{"error":"invalid id"}`

## Symptom

Every request to `GET /api/tasks` returned `400 {"error":"invalid id"}`, even with no query string.

## Root cause

In `routes/task.ts`, `listQuirySchema` is a `z.object({ done })`, so `parse()` returns an **object**, not a boolean:

```ts
const done = listQuirySchema.parse({ done: req.query.done });
// done === { done: undefined }  or  { done: true }
```

Because `done` was always an object, the `done !== undefined` guard always passed. The Mongo filter became:

```ts
{ userId: ..., done: { done: undefined } }
```

Mongoose could not cast that object to the `done` Boolean field and threw a `CastError`.

### Why the message said "invalid id"

`middlewere/errorHadler.ts` turns **every** `CastError` into `"invalid id"`, whichever field failed. Here it was the `done` field that failed, not `_id`.

## Fix

Destructure the parsed result (`routes/task.ts`):

```diff
- const done = listQuirySchema.parse({done:req.query.done});
+ const { done } = listQuirySchema.parse({done:req.query.done});
```

Now `done` is `true | false | undefined`, and the filter only includes `done` when `?done=true|false` is passed.

## Verify

- `GET /api/tasks` → 200, all of the user's tasks
- `GET /api/tasks?done=true` → only done tasks
- `GET /api/tasks?done=false` → only open tasks
- `GET /api/tasks?done=abc` → 400 `Invalid data` (ZodError)

## Optional follow-up (not applied)

Report which field failed to cast, so this kind of bug is easier to spot next time:

```ts
if (err.name === "CastError") {
    return res.status(400).json({ error: `invalid ${err.path}` })
}
```
