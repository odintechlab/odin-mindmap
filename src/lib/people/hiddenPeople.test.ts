import { describe, expect, it } from "vitest";
import {
  hasClickUpDisplayName,
  isHiddenClickUpUser,
  shouldOmitClickUpMember,
} from "./hiddenPeople";

describe("hasClickUpDisplayName", () => {
  it("accepts a username with an email", () => {
    expect(
      hasClickUpDisplayName({
        username: "Anujin",
        email: "anujin.t@odintech.mn",
      }),
    ).toBe(true);
  });

  it("rejects a missing username or email", () => {
    expect(
      hasClickUpDisplayName({
        username: null,
        email: "battulga.s@odintech.mn",
      }),
    ).toBe(false);
    expect(hasClickUpDisplayName({ username: "Anujin", email: null })).toBe(
      false,
    );
    expect(hasClickUpDisplayName({ username: "Anujin" })).toBe(false);
    expect(hasClickUpDisplayName({ username: "  ", email: "a@b.c" })).toBe(
      false,
    );
    expect(hasClickUpDisplayName({ username: "Anujin", email: "  " })).toBe(
      false,
    );
  });
});

describe("shouldOmitClickUpMember", () => {
  it("omits denylisted users even when named", () => {
    expect(
      shouldOmitClickUpMember({ id: 101619954, username: "Mirgalim Aspirant" }),
    ).toBe(true);
    expect(isHiddenClickUpUser(101619954)).toBe(true);
  });

  it("omits users with no username, even when an email is present", () => {
    expect(
      shouldOmitClickUpMember({
        id: 119413830,
        username: null,
        email: "battulga.s@odintech.mn",
      }),
    ).toBe(true);
    expect(
      hasClickUpDisplayName({
        username: null,
        email: "battulga.s@odintech.mn",
      }),
    ).toBe(false);
  });

  it("keeps members who have a username and an email", () => {
    expect(
      shouldOmitClickUpMember({
        id: 1,
        username: "Gerel",
        email: "gerel@odintech.mn",
      }),
    ).toBe(false);
  });

  it("omits members who are missing an email", () => {
    expect(shouldOmitClickUpMember({ id: 2, username: "Gerel" })).toBe(true);
  });
});
