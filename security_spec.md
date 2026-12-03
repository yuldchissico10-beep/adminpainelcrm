# Security Specification — Menova CRM

## 1. Data Invariants
1. Every workspace sub-resource (`clients`, `customColumns`, `servicePlans`, `teamMembers`, `private`) is strictly owned by `{userId}` and carries an immutable `ownerId` (or `uid`) equal to `userId` and `request.auth.uid`.
2. Unauthenticated or email-unverified requests (`email_verified != true`) are rejected for all reads and writes.
3. PII (`email`, `phone`, `contactName`, `city`) is isolated per owner (`isOwner(userId)` or verified bootstrap admin) and never exposed via blanket `isSignedIn()` reads.
4. Standard users cannot self-assign `'Administrador'` role on `/users/{userId}` creation or escalate `role` on update; only verified admins can assign/modify privileged profile roles.
5. All `createdAt` and `updatedAt` fields must equal `request.time`; `createdAt` and `ownerId`/`uid` are immutable after creation.
6. Document IDs must match `^[a-zA-Z0-9_-]+$` and stay within 128 characters.

## 2. "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated read/write**: Read `/users/u1/clients/cli-01` with `auth = null`.
2. **Unverified email write**: Create `/users/u1/clients/cli-01` with `auth.token.email_verified = false`.
3. **Cross-tenant read**: User `u2` reads `/users/u1/clients/cli-01` or `/users/u1/private/info`.
4. **Cross-tenant list**: User `u2` lists `/users/u1/clients` without owning `u1`.
5. **Identity spoofing on create**: User `u1` creates `/users/u1/clients/cli-01` with `ownerId: "u2"`.
6. **Self-assigned Admin role**: Non-admin user `u2` creates `/users/u2` with `role: "Administrador"`.
7. **Privilege escalation on update**: Non-admin user `u2` updates `/users/u2` changing `role` to `"Administrador"`.
8. **Shadow/Ghost field injection**: User `u1` creates `/users/u1/servicePlans/pln-01` including an undeclared field `isFeatured: true`.
9. **Immutable field tampering**: User `u1` updates `/users/u1/clients/cli-01` changing `ownerId` or `createdAt`.
10. **Client-forged timestamp**: User `u1` creates `/users/u1/clients/cli-01` with a hardcoded past `createdAt` instead of `request.time`.
11. **Oversized string / DoW attack**: User `u1` creates `/users/u1/clients/cli-01` with a 5,000-character `name` or invalid `startDate` (`"invalid-date"`).
12. **Poisoned document ID**: User `u1` creates `/users/u1/clients/bad$id!@#` violating `^[a-zA-Z0-9_-]+$`.
