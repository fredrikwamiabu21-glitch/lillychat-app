# LillyChat Firestore Security Specification

## 1. Data Invariants
1. Every write requires an authenticated user with `request.auth.token.email_verified == true`.
2. PII (`email`, `phone`) is strictly isolated in `/users/{userId}/private/info` and readable/writable only by `userId`.
3. Public user directory scraping is blocked (`allow list: if false` on `/users` and `/handles`); exact handle lookup uses `get /handles/{handleId}`.
4. Contacts (`/users/{userId}/contacts`) and call logs (`/users/{userId}/calls`) are strictly owner-only.
5. Friend requests (`/friendRequests/{requestId}`) cannot target self, can only be created with `status == 'pending'`, are visible only to `fromUid`/`toUid`, and become terminal once `accepted` or `declined`.
6. Chats (`/chats/{chatId}`) enforce bounded `memberUids` (`1..25`). Only members can read, list, update allowed metadata, or read/create messages.
7. Messages (`/chats/{chatId}/messages/{messageId}`) enforce Master Gate parent chat membership and `senderUid == request.auth.uid`, with immutable server timestamp `request.time`.
8. Poll votes (`/chats/{chatId}/messages/{messageId}/votes/{voterUid}`) can only be written by `voterUid == request.auth.uid` for members of the parent chat, with `choice` in `[0, 1]`.
9. Stories (`/stories/{storyId}`) enforce bounded `visibleTo` (`1..50`) and `tags` (`<= 10`). Only users inside `visibleTo` can read/list; only `authorUid` can create or delete.
10. All document IDs are hardened with `^[a-zA-Z0-9_-]+$` and length `<= 128`. All strings and arrays have explicit size caps.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unverified email write**: `POST /users/u1` with `email_verified: false`. Expected: `PERMISSION_DENIED`.
2. **PII snooping**: `GET /users/victim/private/info` as `attacker`. Expected: `PERMISSION_DENIED`.
3. **Directory scraping**: `LIST /users` or `LIST /handles` as any signed-in user. Expected: `PERMISSION_DENIED`.
4. **Shadow field injection**: `CREATE /users/u1` with extra key `isAdmin: true`. Expected: `PERMISSION_DENIED`.
5. **Identity spoofing on message**: `CREATE /chats/c1/messages/m1` with `senderUid: 'otherUser'`. Expected: `PERMISSION_DENIED`.
6. **Non-member message read**: `LIST /chats/secret/messages` as non-member. Expected: `PERMISSION_DENIED`.
7. **ID poisoning**: `CREATE /chats/aaa...(1500 chars)...` Expected: `PERMISSION_DENIED`.
8. **Self friend request**: `CREATE /friendRequests/fr1` with `fromUid == toUid`. Expected: `PERMISSION_DENIED`.
9. **Terminal state bypass**: `UPDATE /friendRequests/fr1` changing `status` from `'accepted'` back to `'pending'`. Expected: `PERMISSION_DENIED`.
10. **Client-forged timestamp**: `CREATE /chats/c1/messages/m1` with client timestamp `createdAt != request.time`. Expected: `PERMISSION_DENIED`.
11. **Poll vote impersonation**: `CREATE /chats/c1/messages/p1/votes/victim` as `attacker`. Expected: `PERMISSION_DENIED`.
12. **Story audience spoofing**: `LIST /stories` without `where('visibleTo', 'array-contains', uid)` or reading a story where caller is absent from `visibleTo`. Expected: `PERMISSION_DENIED`.
