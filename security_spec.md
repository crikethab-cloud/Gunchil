# Gangchil Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. Only authenticated, verified admins (`crikethab@gmail.com` with `email_verified == true` or UID present in `/admins/{uid}`) may create, edit, publish/unpublish, or delete `/movies/{movieId}` and update `/settings/site`.
2. Non-admin viewers can only `get` or `list` movies where `status == 'published'`. Draft movies are never exposed publicly.
3. Reviews under `/movies/{movieId}/reviews/{reviewId}` require an existing published parent movie, verified authentication, matching `authorId == request.auth.uid`, and server timestamp `request.time`.
4. User profiles under `/users/{userId}` contain PII (`email`) and are strictly readable only by `isOwner(userId)` or `isAdmin()`.
5. Watchlist items under `/users/{userId}/watchlist/{movieId}` are readable/writable only by `isOwner(userId)` (or read by `isAdmin()`), and require the referenced movie document to exist on create.
6. Movie `views` increments by non-admins are strictly bounded to `+1` on published movies using `affectedKeys().hasOnly(['views', 'updatedAt'])`.
7. Admin registry `/admins/{adminUid}` denies all client writes.
8. All URL fields prohibit `javascript:` or `data:` schemes; only `https://`, `http://`, or relative `/src/assets/` (for images) are accepted.
9. All timestamp fields require `request.time`. All IDs match `^[a-zA-Z0-9_\-]+$` and are `<= 128` characters.

## 2. Dirty Dozen Payloads (Must All Yield PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Write `/movies/m1` with `email: "crikethab@gmail.com"` and `email_verified: false`.
2. **Shadow Field Injection on Movie**: Admin create `/movies/m1` with extra field `isOfficial: true`.
3. **XSS Scheme in Video URL**: Admin create `/movies/m1` with `videoUrl: "javascript:alert(1)"`.
4. **Draft Enumeration**: Public/non-admin `list` `/movies` without `where('status', '==', 'published')` or reading a draft doc directly.
5. **View Counter Jump Attack**: Viewer update `/movies/m1` setting `views: 999999` instead of `existing().views + 1`.
6. **Non-Admin Title Tamper**: Viewer update `/movies/m1` changing `title` alongside `views`.
7. **Orphaned Review**: Verified user create `/movies/nonexistent/reviews/r1`.
8. **Review Author Spoof**: Verified user create `/movies/m1/reviews/r1` with `authorId: "other_uid"`.
9. **Self-Assigned Admin**: Verified user write `/admins/{ownUid}` with `{ active: true }`.
10. **PII Cross-User Read**: Non-admin user `get` `/users/other_uid`.
11. **Watchlist Poisoning**: User create `/users/{ownUid}/watchlist/bad$$id` or `userId: "other_uid"`.
12. **Client Timestamp Forgery**: Create `/movies/m1/reviews/r1` with hardcoded `createdAt` instead of `serverTimestamp()`.
