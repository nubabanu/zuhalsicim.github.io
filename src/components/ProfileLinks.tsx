// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { PROFILES, type ProfileId } from "../data/profile.ts";
import { LOGOS } from "./logos.ts";

interface ItemProps {
  readonly id: ProfileId;
  readonly href: string;
  readonly text: string;
  /** Left out of the printed page, which has no room for every profile. */
  readonly screenOnly: boolean;
}

/** A link with the brand logo before its text. The text names the link; readers skip the logo. */
function ProfileItem({ id, href, text, screenOnly }: ItemProps) {
  const logo = LOGOS[id];
  return (
    <li className={screenOnly ? "screen-only" : undefined}>
      <a href={href}>
        <svg
          className="logo"
          viewBox={logo.viewBox ?? "0 0 24 24"}
          width="1em"
          height="1em"
          aria-hidden="true"
          focusable="false"
        >
          <path d={logo.path} />
        </svg>
        {text}
      </a>
    </li>
  );
}

/** Every profile, as items of a contact list, in the order of PROFILES. */
export function ProfileItems() {
  return (
    <>
      {PROFILES.map((profile) => (
        <ProfileItem
          key={profile.id}
          id={profile.id}
          href={profile.href}
          text={profile.label}
          screenOnly={!profile.printed}
        />
      ))}
    </>
  );
}

/** The profiles I published something on, each followed by what it is. */
export function PublishedItems() {
  return (
    <>
      {PROFILES.map((profile) =>
        profile.published === undefined ? null : (
          <ProfileItem
            key={profile.id}
            id={profile.id}
            href={profile.href}
            text={`${profile.label} (${profile.published})`}
            screenOnly={false}
          />
        ),
      )}
    </>
  );
}
