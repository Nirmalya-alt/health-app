# HeartPulse AI Security Specification

## Data Invariants
1. A **HealthRecord** must always be linked to a valid `userId` that matching the authenticated user.
2. A **HealthRecord** must contain all biometric fields required for clinical context.
3. Users cannot read other users' records or profiles.
4. Document IDs must be reasonably sized and sanitized.

## The "Dirty Dozen" (Attack Vectors)
1. **Identity Spoofing**: Attempting to create a `healthRecord` with a `userId` that is not mine.
2. **PII Leak**: Attempting to `list` all `users` without a specific ID filter.
3. **Ghost Field Injection**: Adding an `isVip: true` field to a user profile to gain hypothetical internal benefits.
4. **ID Poisoning**: Using a 1MB string as a `recordId`.
5. **Modification of History**: Attempting to `update` a `healthRecord` that was created in the past (health records should be immutable or strictly controlled).
6. **Self-Promotion**: Authenticated user trying to create an entry in an `/admins/` collection (if it existed) or adding `role: 'admin'` to their profile.
7. **Type Confusion**: Sending `age: "45"` (string) instead of `45` (number).
8. **Boundary Violation**: Setting `age: 1000`.
9. **Unverified Access**: Accessing data before email verification (if mandated).
10. **Query Scraping**: Attempting to `list` health records without a UID filter in the query.
11. **Orphan Record**: Creating a health record for a user profile that doesn't exist.
12. **Timestamp Spoofing**: Setting `createdAt` to a future date manually.

## Test Runner (Logic Verification)
I will implement `firestore.rules` that block all these vectors.
