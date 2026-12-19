# PaisaFlow Security Specification

## 1. Data Invariants
- All user data lives strictly under `/users/{userId}` and its subcollections (`transactions`, `budgets`, `goals`, `recurring`).
- No user can read, list, create, update, or delete another user's profile or financial records.
- Every document stores `ownerId == request.auth.uid`, which is immutable after creation.
- Every `create` and `update` requires a verified authenticated user (`request.auth.token.email_verified == true`) and enforces server timestamps (`request.time`).
- All numeric amounts (`amount`, `limit`, `targetAmount`, `currentAmount`) are bounded and finite; strings carry strict `.size()` limits and regex validation matching `firebase-blueprint.json`.
- Unknown ("shadow") keys are rejected via `hasOnly` on create and `affectedKeys().hasOnly(...)` on update.

## 2. The "Dirty Dozen" Attack Payloads
1. **Cross-user read**: User B attempts `get /users/userA/transactions/tx1`. → `PERMISSION_DENIED`
2. **Cross-user list**: User B attempts `list /users/userA/transactions`. → `PERMISSION_DENIED`
3. **Owner spoofing**: User A attempts `create /users/userA/transactions/tx2` with `ownerId: "userB"`. → `PERMISSION_DENIED`
4. **Shadow field on create**: User A includes `isAdmin: true` on `create /users/userA`. → `PERMISSION_DENIED`
5. **Shadow field on update**: User A includes `verified: true` on `update /users/userA/transactions/tx1`. → `PERMISSION_DENIED`
6. **Negative amount**: User A attempts `create /users/userA/transactions/tx3` with `amount: -500`. → `PERMISSION_DENIED`
7. **Oversized title**: User A sends `title` of length 200 (limit 80). → `PERMISSION_DENIED`
8. **Invalid category enum**: User A sends `category: "CryptoArbitrage"`. → `PERMISSION_DENIED`
9. **Malformed date string**: User A sends `date: "18/12/2026"` instead of `YYYY-MM-DD`. → `PERMISSION_DENIED`
10. **ID poisoning**: User A attempts `create /users/userA/transactions/invalid$id!`. → `PERMISSION_DENIED`
11. **Forged timestamp**: User A sends `createdAt: new Date("2020-01-01")` instead of `request.time`. → `PERMISSION_DENIED`
12. **Mutating immutable ownerId**: User A attempts `update /users/userA/budgets/b1` changing `ownerId`. → `PERMISSION_DENIED`
