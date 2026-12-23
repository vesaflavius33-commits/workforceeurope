import { describe, expect, it } from "vitest";
import { MESSAGES } from "../app/i18n/messages";
import { LANGUAGES, type Language } from "../app/languages";
import {
  countUnreadChats,
  filterChats,
  findExistingChat,
  splitContactRequests,
  type Chat,
  type ProfileContactRequest,
} from "../app/messages-helpers";

const sampleChats: Chat[] = [
  {
    id: "chat-1",
    worker: "worker-1",
    request: null,
    name: "Ion Popescu",
    about: "Sudor",
    text: "Bună ziua",
    mine: false,
    by: "Ion Popescu",
    at: "2026-12-23T10:00:00Z",
    unread: 2,
  },
  {
    id: "chat-2",
    worker: null,
    request: "req-1",
    name: "EuroConstruct SRL",
    about: "Zidărie",
    text: "Mulțumim",
    mine: true,
    by: "Tu",
    at: "2026-12-23T09:00:00Z",
    unread: 0,
  },
];

describe("messages organization helpers", () => {
  it("counts conversations with unread messages", () => {
    expect(countUnreadChats(null)).toBe(0);
    expect(countUnreadChats([])).toBe(0);
    expect(countUnreadChats(sampleChats)).toBe(1);
  });

  it("filters all vs unread conversations", () => {
    expect(filterChats(sampleChats, "all")).toHaveLength(2);
    expect(filterChats(sampleChats, "unread").map((c) => c.id)).toEqual(["chat-1"]);
  });

  it("matches existing conversations by id, worker, chat, or partnership request", () => {
    expect(findExistingChat(sampleChats, { id: "chat-2", name: "X", about: "" })?.id).toBe("chat-2");
    expect(findExistingChat(sampleChats, { worker: "worker-1", name: "Ion", about: "Sudor" })?.id).toBe("chat-1");
    expect(findExistingChat(sampleChats, { request: "req-1", name: "Euro", about: "Zidărie" })?.id).toBe("chat-2");
    expect(findExistingChat(sampleChats, { worker: "worker-9", name: "Nou", about: "Fierar" })).toBeUndefined();
  });

  it("separates incoming pending contact requests from sent and answered history", () => {
    const requests: ProfileContactRequest[] = [
      {
        id: "r1",
        direction: "outgoing",
        status: "pending",
        profile_kind: "worker",
        profile_id: "w1",
        name: "Vasile",
        field: "Dulgher",
        city: "Cluj",
        phone: null,
        created_at: "2026-12-23T11:00:00Z",
      },
      {
        id: "r2",
        direction: "incoming",
        status: "pending",
        profile_kind: "company",
        profile_id: "c1",
        name: "Construct Nord",
        field: "",
        city: "Milano",
        phone: null,
        created_at: "2026-12-23T10:30:00Z",
      },
      {
        id: "r3",
        direction: "incoming",
        status: "accepted",
        profile_kind: "company",
        profile_id: "c2",
        name: "Bauherr GmbH",
        field: "",
        city: "München",
        phone: null,
        created_at: "2026-12-22T15:00:00Z",
      },
    ];

    const { incomingPending, history } = splitContactRequests(requests);
    expect(incomingPending.map((r) => r.id)).toEqual(["r2"]);
    expect(history.map((r) => r.id)).toEqual(["r1", "r3"]);
  });

  it("provides non-empty translations for all new messages UI labels in every supported language", () => {
    for (const lang of Object.keys(LANGUAGES) as Language[]) {
      const copy = MESSAGES[lang];
      expect(copy.conversationsTab.length).toBeGreaterThan(0);
      expect(copy.filterAll.length).toBeGreaterThan(0);
      expect(copy.filterUnread.length).toBeGreaterThan(0);
      expect(copy.emptyUnread.length).toBeGreaterThan(0);
      expect(copy.showAllChats.length).toBeGreaterThan(0);
      expect(copy.selectChatTitle.length).toBeGreaterThan(0);
      expect(copy.selectChatHint.length).toBeGreaterThan(0);
      expect(copy.closeChat.length).toBeGreaterThan(0);
      expect(copy.requestsIncomingTitle.length).toBeGreaterThan(0);
      expect(copy.requestsHistoryTitle.length).toBeGreaterThan(0);
    }
  });
});
