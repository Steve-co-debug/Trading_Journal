# Security Specification - PNL Trading Journal

## Data Invariants
- Every trade MUST belong to a specific user (`userId`).
- Users can ONLY read and write their own data.
- Symbols must be uppercase and reasonably sized (max 20 chars).
- `createdAt` is immutable.
- `side` is restricted to 'long' or 'short'.
- `status` is restricted to 'open' or 'closed'.

## The Dirty Dozen Payloads

1. **Identity Theft (Trade)**: Create trade with `userId: "attacker_id"` while logged in as `victim_id`.
2. **Identity Theft (User)**: Update `users/victim_id` profile as `attacker_id`.
3. **Ghost Field Injection**: Add `isAdmin: true` to a trade document.
4. **Invalid Side**: Set `side: "sideways"`.
5. **Negative Quantity**: Set `quantity: -100`.
6. **Symbol Poisoning**: Set `symbol` to a 2KB string of junk.
7. **Notes Overload**: Set `notes` to 1MB of text.
8. **Immutability Breach**: Attempt to change `createdAt` on update.
9. **Relational Sync Failure**: Create trade for a user that doesn't have a profile yet (optional, depending on strictness).
10. **State Shortcut**: Close a trade without an `exitPrice`.
11. **Blanket Read (List)**: Query `trades` collection without filtering by `userId`.
12. **PII Leak**: Attempt to `get` someone else's user profile by email.

## Test Runner (Draft)
```typescript
// firestore.rules.test.ts (logic to be implemented in test environment)
// 1. Should deny create trade if userId != auth.uid
// 2. Should deny update trade if affectedKeys().has('userId')
// 3. Should deny list trades if resource.data.userId != auth.uid
```
