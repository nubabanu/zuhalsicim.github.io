// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

/** Bing flags meta descriptions over 160 characters, and Google cuts them near that length. */
const DESCRIPTION_MAX = 160;

/** The text as it is if it fits, otherwise cut after the last whole word that fits, with an ellipsis. */
export function clipDescription(text: string, max = DESCRIPTION_MAX): string {
  if (text.length <= max) return text;
  const room = text.slice(0, max - 1);
  const cut = room.slice(0, room.lastIndexOf(" ")).replace(/[\s,;:]+$/, "");
  return `${cut}…`;
}
