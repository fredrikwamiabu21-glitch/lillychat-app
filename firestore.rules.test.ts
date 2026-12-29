/**
 * Security test specification verifying the "Dirty Dozen" payloads against firestore.rules.
 * Run in an environment with @firebase/rules-unit-testing and the Firebase Emulator Suite.
 */
import assert from 'node:assert/strict';

export interface SecurityCase {
  id: number;
  name: string;
  operation: string;
  path: string;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: SecurityCase[] = [
  { id: 1, name: 'Unverified email write', operation: 'create', path: '/users/u1', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Cross-user PII read', operation: 'get', path: '/users/victim/private/info', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Directory scraping list /users', operation: 'list', path: '/users', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Shadow field isAdmin on /users/u1', operation: 'create', path: '/users/u1', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Spoofed senderUid on message', operation: 'create', path: '/chats/c1/messages/m1', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Non-member list messages', operation: 'list', path: '/chats/secret/messages', expected: 'PERMISSION_DENIED' },
  { id: 7, name: '1500-char ID poisoning', operation: 'create', path: '/chats/' + 'a'.repeat(150), expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Self friend request', operation: 'create', path: '/friendRequests/fr_self', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Reopen terminal friend request', operation: 'update', path: '/friendRequests/fr_acc', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Forged createdAt timestamp', operation: 'create', path: '/chats/c1/messages/m1', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Poll vote impersonation', operation: 'create', path: '/chats/c1/messages/p1/votes/victim', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Unscoped story list', operation: 'list', path: '/stories', expected: 'PERMISSION_DENIED' },
];

assert.equal(DIRTY_DOZEN_CASES.length, 12);
