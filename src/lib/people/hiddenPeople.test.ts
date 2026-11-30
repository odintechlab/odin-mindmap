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
        username: "Ada",
        email: "ada@example.com",
      }),
    ).toBe(true);
  });

  it("rejects a missing username or email", () => {
    expect(
      hasClickUpDisplayName({
        username: null,
        email: "no-name@example.com",
      }),
    ).toBe(false);
    expect(hasClickUpDisplayName({ username: "Ada", email: null })).toBe(false);
    expect(hasClickUpDisplayName({ username: "Ada" })).toBe(false);
    expect(hasClickUpDisplayName({ username: "  ", email: "a@example.com" })).toBe(
      false,
    );
    expect(hasClickUpDisplayName({ username: "Ada", email: "  " })).toBe(false);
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
        id: 42,
        username: null,
        email: "no-name@example.com",
      }),
    ).toBe(true);
    expect(
      hasClickUpDisplayName({
        username: null,
        email: "no-name@example.com",
      }),
    ).toBe(false);
  });

  it("keeps members who have a username and an email", () => {
    expect(
      shouldOmitClickUpMember({
        id: 1,
        username: "Bea",
        email: "bea@example.com",
      }),
    ).toBe(false);
  });

  it("omits members who are missing an email", () => {
    expect(shouldOmitClickUpMember({ id: 2, username: "Bea" })).toBe(true);
  });
});
