export type Chat = {
  id: string;
  worker: string | null;
  request: string | null;
  name: string;
  about: string;
  text: string;
  mine: boolean;
  by: string;
  at: string;
  unread: number;
  locked?: boolean; // un muncitor a scris primul, iar firma încă nu îi vede contactul
};

export type ChatFilter = "all" | "unread";
export type MessagesTab = "chats" | "requests";

export type ProfileContactRequest = {
  id: string;
  direction: "incoming" | "outgoing";
  status: "pending" | "accepted" | "declined";
  profile_kind: "worker" | "company";
  profile_id: string;
  name: string;
  field: string;
  city: string;
  phone: string | null;
  created_at: string;
};

// Cu cine începe o discuție: firma, cu un muncitor sau pe o cerere acceptată; muncitorul, dintr-un anunț
// (chat: discuția pe care o are deja cu acea firmă).
export type ChatStart = {
  worker?: string;
  request?: string;
  job?: string;
  chat?: string;
  name: string;
  about: string;
};

export type Target = ChatStart & { id?: string };

export function countUnreadChats(chats: readonly Pick<Chat, "unread">[] | null | undefined): number {
  if (!chats) return 0;
  let total = 0;
  for (const chat of chats) {
    if (chat.unread > 0) total += 1;
  }
  return total;
}

export function filterChats<T extends Pick<Chat, "unread">>(chats: readonly T[], filter: ChatFilter): T[] {
  if (filter === "unread") return chats.filter((chat) => chat.unread > 0);
  return [...chats];
}

export function findExistingChat(
  chats: readonly Chat[] | null | undefined,
  target: Target | null | undefined,
): Chat | undefined {
  if (!target || !chats) return undefined;
  return chats.find((chat) =>
    target.id
      ? chat.id === target.id
      : chat.id === target.chat ||
        (Boolean(target.worker) && chat.worker === target.worker) ||
        (Boolean(target.request) && chat.request === target.request),
  );
}

export function splitContactRequests(requests: readonly ProfileContactRequest[] | null | undefined): {
  incomingPending: ProfileContactRequest[];
  history: ProfileContactRequest[];
} {
  const incomingPending: ProfileContactRequest[] = [];
  const history: ProfileContactRequest[] = [];
  if (!requests) return { incomingPending, history };
  for (const request of requests) {
    if (request.direction === "incoming" && request.status === "pending") {
      incomingPending.push(request);
    } else {
      history.push(request);
    }
  }
  return { incomingPending, history };
}
