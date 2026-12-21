#!/usr/bin/env node
/* Rebuilds the cards and the streak table.
 *
 * Run by a scheduled workflow. Everything it writes is derived from public
 * GitHub data, so the profile cannot drift out of date and never states a
 * number nobody measured. */

import { writeFile, readFile } from "node:fs/promises";
import { allContributions, streaks, profile, challengeDays } from "./github.mjs";
import {
  statsCard, languageCard, challengeCard, bannerCard,
  calendarCard, rhythmCard, reposCard
} from "./svg.mjs";

const USER = process.env.PROFILE_USER || "isharmamudit";
const TARGET = 365;
const NAME = process.env.PROFILE_NAME || "Mudit Sharma";
const TAGLINE = process.env.PROFILE_TAGLINE || "Building something new every day";

const START = "<!-- CHALLENGE:START -->";
const END = "<!-- CHALLENGE:END -->";

function challengeTable(days) {
  if (days.length === 0) {
    return "_Nothing shipped yet._";
  }

  const rows = days.map((d) => {
    const link = d.homepage ? ` · [live](${d.homepage})` : "";
    const lang = d.language ? `\`${d.language}\`` : "";
    const blurb = d.blurb || "—";
    return `| \`${String(d.day).padStart(3, "0")}\` | **[${d.name}](${d.url})**${link} | ${blurb} | ${lang} |`;
  });

  const latest = days.at(-1);
  return [
    `**Day ${latest.day} of ${TARGET}** — most recently [${latest.name}](${latest.url}).`,
    "",
    "| Day | Repository | What it is | |",
    "| ---: | --- | --- | --- |",
    ...rows
  ].join("\n");
}

const main = async () => {
  process.stdout.write(`Reading public data for ${USER}\n`);

  const p = await profile(USER);
  const days = await allContributions(USER, p.user.created_at);
  const s = streaks(days);
  const challenge = challengeDays(p.repos);

  process.stdout.write(
    `  ${p.repos.length} repositories, ${p.languages.length} languages\n` +
    `  ${s.total} contributions, current streak ${s.current}, longest ${s.longest}\n` +
    `  ${challenge.length} day-tagged repositories\n`
  );

  for (const theme of ["dark", "light"]) {
    await writeFile(`assets/stats-${theme}.svg`, statsCard(s, theme));
    await writeFile(`assets/languages-${theme}.svg`, languageCard(p.languages, theme));
    await writeFile(`assets/challenge-${theme}.svg`, challengeCard(challenge, TARGET, theme));
    await writeFile(`assets/banner-${theme}.svg`, bannerCard(NAME, TAGLINE, theme));
    await writeFile(`assets/calendar-${theme}.svg`, calendarCard(days, theme));
    await writeFile(`assets/rhythm-${theme}.svg`, rhythmCard(days, theme));
    await writeFile(`assets/repos-${theme}.svg`, reposCard(p.repos, theme));
  }
  process.stdout.write("  wrote 14 cards\n");

  // Splice the generated table into the README, leaving the rest alone.
  const readme = await readFile("README.md", "utf8");
  const a = readme.indexOf(START);
  const b = readme.indexOf(END);
  if (a === -1 || b === -1) {
    throw new Error(`README is missing the ${START} / ${END} markers`);
  }
  const next =
    readme.slice(0, a + START.length) +
    "\n\n" + challengeTable(challenge) + "\n\n" +
    readme.slice(b);

  if (next !== readme) {
    await writeFile("README.md", next);
    process.stdout.write("  README streak section updated\n");
  } else {
    process.stdout.write("  README already current\n");
  }
};

main().catch((err) => {
  process.stderr.write(`generate: ${err.message}\n`);
  process.exit(1);
});
