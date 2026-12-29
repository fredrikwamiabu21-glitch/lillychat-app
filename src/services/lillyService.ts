import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  buildDmChatId,
  buildFriendRequestId,
  getInitials,
  sanitizeHandle,
} from '../utils/chatLogic';
import type {
  ContactItem,
  FriendRequestDoc,
  LillyStreamActivityType,
  PresenceState,
  UserPublicProfile,
} from '../types/chat';

function clamp(str: string, max: number): string {
  return str.trim().slice(0, max);
}

/**
 * Ensures the signed-in Google user has public profile, private PII record, and exact @handle lookup.
 */
export async function ensureUserProfile(user: User): Promise<{
  publicProfile: UserPublicProfile;
  phone: string;
  notifOn: boolean;
}> {
  const uid = user.uid;
  const userPath = `users/${uid}`;
  const privPath = `users/${uid}/private/info`;

  let existingPublic: Record<string, unknown> | null = null;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) existingPublic = snap.data() as Record<string, unknown>;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  const displayName = clamp(
    (typeof existingPublic?.name === 'string' && existingPublic.name) ||
      user.displayName ||
      (user.email ? user.email.split('@')[0] : 'Pengguna LillyChat'),
    60
  );
  const rawHandle =
    (typeof existingPublic?.handleLower === 'string' && existingPublic.handleLower) ||
    sanitizeHandle(
      `${(user.email ? user.email.split('@')[0] : displayName).slice(0, 18)}_${uid.slice(0, 4)}`
    );
  const handleLower = sanitizeHandle(rawHandle);
  const handle = `@${handleLower}`;
  const initials = getInitials(displayName).slice(0, 3);
  const photoURL = clamp(
    (typeof existingPublic?.photoURL === 'string' && existingPublic.photoURL) ||
      user.photoURL ||
      '',
    500
  );

  if (!existingPublic) {
    const payload: Record<string, unknown> = {
      uid,
      name: displayName,
      handle,
      handleLower,
      initials,
      color: 'sage',
      presence: 'in_app',
      lillyStreamConnected: false,
      lillyStreamActivity: '',
      lillyStreamText: '',
      coverMusicLabel: 'Senja di Pantai',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (photoURL) payload.photoURL = photoURL;

    try {
      await setDoc(doc(db, 'users', uid), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }
  } else {
    try {
      await updateDoc(doc(db, 'users', uid), {
        presence: 'in_app',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  }

  // Ensure exact handle lookup record
  try {
    const handleRef = doc(db, 'handles', handleLower);
    const hSnap = await getDoc(handleRef);
    if (!hSnap.exists()) {
      const hPayload: Record<string, unknown> = {
        uid,
        handle,
        name: displayName,
        initials,
        updatedAt: serverTimestamp(),
      };
      if (photoURL) hPayload.photoURL = photoURL;
      await setDoc(handleRef, hPayload);
    }
  } catch (error) {
    // Non-fatal if another user already reserved the exact auto-handle
    console.warn('Handle lookup registration skipped:', error);
  }

  // Ensure owner-only private PII document
  let phone = '';
  let notifOn = true;
  try {
    const pSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
    if (pSnap.exists()) {
      const data = pSnap.data();
      phone = typeof data.phone === 'string' ? data.phone : '';
      notifOn = typeof data.notifOn === 'boolean' ? data.notifOn : true;
    } else {
      await setDoc(doc(db, 'users', uid, 'private', 'info'), {
        ownerUid: uid,
        email: clamp(user.email || '', 120),
        phone: '',
        notifOn: true,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, privPath);
  }

  return {
    publicProfile: {
      uid,
      name: displayName,
      handle,
      handleLower,
      initials,
      color: (existingPublic?.color as 'sage' | 'terra' | 'slate') || 'sage',
      presence: 'in_app',
      photoURL: photoURL || undefined,
      lillyStreamConnected: Boolean(existingPublic?.lillyStreamConnected),
      lillyStreamActivity: (existingPublic?.lillyStreamActivity as '' | 'live' | 'photo' | 'video') || '',
      lillyStreamText: (existingPublic?.lillyStreamText as string) || '',
      coverMusicLabel: (existingPublic?.coverMusicLabel as string) || 'Senja di Pantai',
    },
    phone,
    notifOn,
  };
}

export async function updateMyPresence(uid: string, presence: PresenceState): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      presence,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateMyProfile(
  uid: string,
  oldHandleLower: string,
  nextName: string,
  rawNextHandle: string,
  nextPhone: string,
  email: string,
  notifOn: boolean,
  photoURL?: string
): Promise<{ name: string; handle: string; handleLower: string; initials: string; phone: string }> {
  const name = clamp(nextName || 'Pengguna LillyChat', 60);
  const handleLower = sanitizeHandle(rawNextHandle);
  const handle = `@${handleLower}`;
  const initials = getInitials(name).slice(0, 3);
  const phone = clamp(nextPhone, 32);

  // If handle changed, verify availability before switching
  if (handleLower !== oldHandleLower) {
    try {
      const targetSnap = await getDoc(doc(db, 'handles', handleLower));
      if (targetSnap.exists() && targetSnap.data().uid !== uid) {
        throw new Error('USERNAME_TAKEN');
      }
    } catch (error) {
      if (error instanceof Error && error.message === 'USERNAME_TAKEN') throw error;
      handleFirestoreError(error, OperationType.GET, `handles/${handleLower}`);
    }
  }

  try {
    const publicUpdate: Record<string, unknown> = {
      name,
      handle,
      handleLower,
      initials,
      updatedAt: serverTimestamp(),
    };
    if (photoURL) publicUpdate.photoURL = clamp(photoURL, 500);
    await updateDoc(doc(db, 'users', uid), publicUpdate);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }

  try {
    await updateDoc(doc(db, 'users', uid, 'private', 'info'), {
      email: clamp(email, 120),
      phone,
      notifOn,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}/private/info`);
  }

  try {
    const hPayload: Record<string, unknown> = {
      uid,
      handle,
      name,
      initials,
      updatedAt: serverTimestamp(),
    };
    if (photoURL) hPayload.photoURL = clamp(photoURL, 500);
    if (handleLower !== oldHandleLower) {
      await setDoc(doc(db, 'handles', handleLower), hPayload);
      await deleteDoc(doc(db, 'handles', oldHandleLower)).catch(() => {});
    } else {
      await updateDoc(doc(db, 'handles', handleLower), {
        handle,
        name,
        initials,
        ...(photoURL ? { photoURL: clamp(photoURL, 500) } : {}),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `handles/${handleLower}`);
  }

  return { name, handle, handleLower, initials, phone };
}

export async function updateMyNotifPreference(
  uid: string,
  email: string,
  phone: string,
  notifOn: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid, 'private', 'info'), {
      email: clamp(email, 120),
      phone: clamp(phone, 32),
      notifOn,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}/private/info`);
  }
}

export async function sendFriendRequestByHandle(
  fromProfile: UserPublicProfile,
  targetRawHandle: string
): Promise<{ status: 'sent' | 'not_found' | 'self' | 'already_contact'; targetName?: string }> {
  const handleLower = sanitizeHandle(targetRawHandle);
  if (handleLower === fromProfile.handleLower) {
    return { status: 'self' };
  }

  let targetUid = '';
  let targetName = '';
  try {
    const hSnap = await getDoc(doc(db, 'handles', handleLower));
    if (!hSnap.exists()) return { status: 'not_found' };
    const data = hSnap.data();
    targetUid = String(data.uid);
    targetName = clamp(String(data.name || handleLower), 60);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `handles/${handleLower}`);
  }

  if (targetUid === fromProfile.uid) return { status: 'self' };

  // Check if already a contact
  try {
    const cSnap = await getDoc(doc(db, 'users', fromProfile.uid, 'contacts', targetUid));
    if (cSnap.exists()) return { status: 'already_contact', targetName };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${fromProfile.uid}/contacts/${targetUid}`);
  }

  const reqId = buildFriendRequestId(fromProfile.uid, targetUid);
  const reqPayload: Record<string, unknown> = {
    fromUid: fromProfile.uid,
    fromName: clamp(fromProfile.name, 60),
    fromInitials: clamp(fromProfile.initials, 3),
    fromHandle: clamp(fromProfile.handle, 30),
    toUid: targetUid,
    toName: targetName,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (fromProfile.photoURL) reqPayload.fromPhotoURL = clamp(fromProfile.photoURL, 500);

  try {
    await setDoc(doc(db, 'friendRequests', reqId), reqPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `friendRequests/${reqId}`);
  }

  return { status: 'sent', targetName };
}

export async function acceptFriendRequest(
  myProfile: UserPublicProfile,
  reqDoc: FriendRequestDoc
): Promise<string> {
  const chatId = buildDmChatId(myProfile.uid, reqDoc.fromUid);
  const batch = writeBatch(db);

  // 1. Ensure DM chat room exists
  const chatRef = doc(db, 'chats', chatId);
  let chatExists = false;
  try {
    const snap = await getDoc(chatRef);
    chatExists = snap.exists();
  } catch {
    chatExists = false;
  }

  if (!chatExists) {
    batch.set(chatRef, {
      id: chatId,
      isGroup: false,
      name: clamp(reqDoc.fromName, 60),
      initials: clamp(reqDoc.fromInitials, 3),
      color: 'sage',
      pinned: false,
      memberUids: [myProfile.uid, reqDoc.fromUid],
      createdBy: myProfile.uid,
      lastMessage: 'Terhubung di LillyChat',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  // 2. Add sender into recipient's own contacts subcollection
  const contactPayload: Record<string, unknown> = {
    ownerUid: myProfile.uid,
    contactUid: reqDoc.fromUid,
    name: clamp(reqDoc.fromName, 60),
    handle: clamp(reqDoc.fromHandle, 30),
    initials: clamp(reqDoc.fromInitials, 3),
    chatId,
    color: 'sage',
    createdAt: serverTimestamp(),
  };
  if (reqDoc.fromPhotoURL) contactPayload.photoURL = clamp(reqDoc.fromPhotoURL, 500);
  batch.set(doc(db, 'users', myProfile.uid, 'contacts', reqDoc.fromUid), contactPayload);

  // 3. Mark friend request accepted with chatId
  batch.update(doc(db, 'friendRequests', reqDoc.id), {
    status: 'accepted',
    chatId,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `friendRequests/${reqDoc.id}`);
  }
  return chatId;
}

export async function declineFriendRequest(requestId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'friendRequests', requestId), {
      status: 'declined',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `friendRequests/${requestId}`);
  }
}

export async function syncAcceptedOutgoingContact(
  myUid: string,
  reqDoc: FriendRequestDoc
): Promise<void> {
  const peerUid = reqDoc.toUid;
  try {
    const existingSnap = await getDoc(doc(db, 'users', myUid, 'contacts', peerUid));
    if (existingSnap.exists()) return;

    const peerSnap = await getDoc(doc(db, 'users', peerUid));
    const peerData = peerSnap.exists() ? peerSnap.data() : {};
    const name = clamp(String(peerData.name || reqDoc.toName), 60);
    const handle = clamp(String(peerData.handle || `@${sanitizeHandle(name)}`), 30);
    const initials = clamp(String(peerData.initials || getInitials(name)), 3);
    const photoURL = typeof peerData.photoURL === 'string' ? clamp(peerData.photoURL, 500) : '';
    const chatId = reqDoc.chatId || buildDmChatId(myUid, peerUid);

    const payload: Record<string, unknown> = {
      ownerUid: myUid,
      contactUid: peerUid,
      name,
      handle,
      initials,
      chatId,
      color: 'sage',
      createdAt: serverTimestamp(),
    };
    if (photoURL) payload.photoURL = photoURL;
    await setDoc(doc(db, 'users', myUid, 'contacts', peerUid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${myUid}/contacts/${peerUid}`);
  }
}

export async function createGroupChat(
  creator: UserPublicProfile,
  groupName: string,
  selectedContactUids: string[]
): Promise<string> {
  const chatId = `grp_${Date.now()}`;
  const cleanName = clamp(groupName || 'Grup Baru', 60);
  const memberUids = Array.from(new Set([creator.uid, ...selectedContactUids])).slice(0, 25);

  try {
    await setDoc(doc(db, 'chats', chatId), {
      id: chatId,
      isGroup: true,
      name: cleanName,
      initials: getInitials(cleanName).slice(0, 3),
      color: 'sage',
      pinned: false,
      subtitle: `${memberUids.length} anggota`,
      memberUids,
      createdBy: creator.uid,
      lastMessage: `${creator.name} membuat grup`,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `chats/${chatId}`);
  }
  return chatId;
}

export async function sendChatMessage(
  chatId: string,
  sender: UserPublicProfile,
  options: {
    kind: 'text' | 'ping' | 'poll' | 'voice' | 'video' | 'doc';
    text: string;
    pollQuestion?: string;
    pollOption0?: string;
    pollOption1?: string;
    attachmentName?: string;
    attachmentMeta?: string;
  }
): Promise<void> {
  const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const payload: Record<string, unknown> = {
    id: msgId,
    chatId,
    senderUid: sender.uid,
    senderName: clamp(sender.name, 60),
    senderInitials: clamp(sender.initials, 3),
    senderColor: 'sage',
    kind: options.kind,
    text: clamp(options.text, 2000),
    createdAt: serverTimestamp(),
  };
  if (options.pollQuestion) payload.pollQuestion = clamp(options.pollQuestion, 160);
  if (options.pollOption0) payload.pollOption0 = clamp(options.pollOption0, 80);
  if (options.pollOption1) payload.pollOption1 = clamp(options.pollOption1, 80);
  if (options.attachmentName) payload.attachmentName = clamp(options.attachmentName, 120);
  if (options.attachmentMeta) payload.attachmentMeta = clamp(options.attachmentMeta, 80);

  const preview =
    options.kind === 'ping'
      ? 'PING!!! · S.O.S. Flash & Getar'
      : options.kind === 'poll'
      ? `Polling: ${clamp(options.pollQuestion || options.text, 100)}`
      : options.kind === 'voice'
      ? `Voice note · ${options.attachmentMeta || '0:05'}`
      : options.kind === 'video'
      ? `Video instan · ${options.attachmentMeta || '0:06'}`
      : options.kind === 'doc'
      ? `Dokumen: ${clamp(options.attachmentName || 'Berkas', 80)}`
      : clamp(options.text, 160);

  const batch = writeBatch(db);
  batch.set(doc(db, 'chats', chatId, 'messages', msgId), payload);
  batch.update(doc(db, 'chats', chatId), {
    lastMessage: clamp(preview, 200),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `chats/${chatId}/messages/${msgId}`);
  }
}

export async function castPollVote(
  chatId: string,
  messageId: string,
  voterUid: string,
  choice: 0 | 1
): Promise<void> {
  const path = `chats/${chatId}/messages/${messageId}/votes/${voterUid}`;
  try {
    await setDoc(doc(db, 'chats', chatId, 'messages', messageId, 'votes', voterUid), {
      voterUid,
      choice,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function logCallEntry(
  ownerUid: string,
  entry: {
    peerUid?: string;
    peerName: string;
    peerInitials: string;
    peerAvatarUrl?: string;
    durationSec: number;
    meta: string;
  }
): Promise<void> {
  const callId = `call_${Date.now()}`;
  const payload: Record<string, unknown> = {
    ownerUid,
    peerName: clamp(entry.peerName, 60),
    peerInitials: clamp(entry.peerInitials, 3),
    color: 'sage',
    type: 'out',
    missed: false,
    durationSec: Math.max(0, Math.min(86400, Math.floor(entry.durationSec))),
    meta: clamp(entry.meta, 80),
    createdAt: serverTimestamp(),
  };
  if (entry.peerUid) payload.peerUid = clamp(entry.peerUid, 128);
  if (entry.peerAvatarUrl) payload.peerAvatarUrl = clamp(entry.peerAvatarUrl, 500);

  try {
    await setDoc(doc(db, 'users', ownerUid, 'calls', callId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${ownerUid}/calls/${callId}`);
  }
}

export async function publishStory(
  author: UserPublicProfile,
  contacts: ContactItem[],
  options: {
    text: string;
    mediaType: 'photo' | 'video';
    badge: string;
    music?: string | null;
    tags?: string[];
    bg: string;
    source: 'lillychat' | 'lillystream';
    isLive: boolean;
    durationSec: number;
  }
): Promise<void> {
  const storyId = `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const contactUids = contacts.map((c) => c.contactUid || c.id).filter(Boolean);
  const visibleTo = Array.from(new Set([author.uid, ...contactUids])).slice(0, 50);

  const payload: Record<string, unknown> = {
    id: storyId,
    authorUid: author.uid,
    authorName: clamp(author.name, 60),
    authorInitials: clamp(author.initials, 3),
    authorHandle: clamp(author.handle, 30),
    visibleTo,
    text: clamp(options.text || 'Pembaruan baru', 300),
    badge: clamp(options.badge, 40),
    mediaType: options.mediaType,
    bg: clamp(options.bg, 180),
    source: options.source,
    isLive: options.isLive,
    durationSec: Math.max(5, Math.min(105, Math.floor(options.durationSec))),
    createdAt: serverTimestamp(),
  };
  if (author.photoURL) payload.authorPhotoURL = clamp(author.photoURL, 500);
  if (options.music) payload.music = clamp(options.music, 120);
  if (options.tags && options.tags.length > 0) {
    payload.tags = options.tags.slice(0, 10).map((t) => clamp(t, 40));
  }

  try {
    await setDoc(doc(db, 'stories', storyId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `stories/${storyId}`);
  }
}

export async function syncLillyStreamState(
  author: UserPublicProfile,
  contacts: ContactItem[],
  connected: boolean,
  activity: LillyStreamActivityType
): Promise<void> {
  const activityKey = connected && activity ? activity : '';
  const text =
    activityKey === 'live'
      ? `Sedang Live Streaming di LillyStream (${author.handle})`
      : activityKey === 'photo'
      ? 'Mengupload Foto baru di LillyStream'
      : activityKey === 'video'
      ? 'Mengupload Video baru di LillyStream'
      : '';

  try {
    await updateDoc(doc(db, 'users', author.uid), {
      lillyStreamConnected: connected,
      lillyStreamActivity: activityKey,
      lillyStreamText: clamp(text, 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${author.uid}`);
  }

  // Delete prior lillystream stories by this author before publishing new one
  try {
    const q = query(
      collection(db, 'stories'),
      where('visibleTo', 'array-contains', author.uid),
      limit(30)
    );
    const snap = await getDocs(q);
    const deletions = snap.docs
      .filter((d) => d.data().authorUid === author.uid && d.data().source === 'lillystream')
      .map((d) => deleteDoc(d.ref));
    await Promise.all(deletions);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'stories');
  }

  if (connected && activity) {
    await publishStory(author, contacts, {
      text,
      mediaType: activity === 'photo' ? 'photo' : 'video',
      badge:
        activity === 'live'
          ? 'LIVE · LillyStream'
          : activity === 'photo'
          ? 'Foto · LillyStream'
          : 'Video · LillyStream',
      bg:
        activity === 'live'
          ? 'linear-gradient(155deg,#3A1F1D 0%,#181B19 60%,#111312 100%)'
          : 'linear-gradient(155deg,#1E332A 0%,#181B19 65%,#111312 100%)',
      source: 'lillystream',
      isLive: activity === 'live',
      durationSec: 30,
    });
  }
}

export async function fetchPublicUser(uid: string): Promise<UserPublicProfile | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: String(d.uid),
      name: String(d.name),
      handle: String(d.handle),
      handleLower: String(d.handleLower),
      initials: String(d.initials),
      color: (d.color as 'sage' | 'terra' | 'slate') || 'sage',
      presence: (d.presence as PresenceState) || 'offline',
      photoURL: typeof d.photoURL === 'string' ? d.photoURL : undefined,
      lillyStreamConnected: Boolean(d.lillyStreamConnected),
      lillyStreamActivity: (d.lillyStreamActivity as '' | 'live' | 'photo' | 'video') || '',
      lillyStreamText: typeof d.lillyStreamText === 'string' ? d.lillyStreamText : '',
      coverMusicLabel: typeof d.coverMusicLabel === 'string' ? d.coverMusicLabel : undefined,
    };
  } catch {
    return null;
  }
}
