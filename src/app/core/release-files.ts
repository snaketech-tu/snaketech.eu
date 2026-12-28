/** The desktop systems a release can have a file for. */
export type System = 'windows' | 'mac' | 'linux';

/** A file of a release that a visitor can download and run. */
export interface ReleaseFile {
  system: System;
  /** What the link says, the same in both languages, e.g. "macOS (Intel)". */
  label: string;
  url: string;
}

/** A file as GitHub lists it with a release. */
export interface ReleaseAsset {
  name: string;
  browser_download_url: string;
}

const ARM = /arm64|aarch64/i;
const COMMAND_LINE = /(^|[-_.])cli([-_.]|$)/i;

/**
 * Picks the file most people want for each system out of everything a release contains: the
 * installer or app, not the command line tool, signatures or packages for one distribution.
 * Windows and Linux get the build for x64. Used by tools/fetch-stats.mjs for the numbers of the
 * build and by stats.ts for releases published since.
 */
export function pickFiles(assets: readonly ReleaseAsset[]): ReleaseFile[] {
  const apps = assets.filter((a) => !COMMAND_LINE.test(a.name));
  const x64 = apps.filter((a) => !ARM.test(a.name));
  const first = (from: readonly ReleaseAsset[], ...patterns: RegExp[]) =>
    patterns.map((p) => from.find((a) => p.test(a.name))).find((a) => a !== undefined);

  const files: ReleaseFile[] = [];
  const add = (system: System, label: string, asset: ReleaseAsset | undefined) => {
    if (asset) files.push({ system, label, url: asset.browser_download_url });
  };

  add('windows', 'Windows', first(x64, /setup\.exe$/i, /\.exe$/i, /\.msi$/i));

  // a Mac app comes as one file for all Macs or as one per processor
  const images = apps.filter((a) => /\.dmg$/i.test(a.name));
  const apple = images.find((a) => ARM.test(a.name));
  const intel = images.find((a) => !ARM.test(a.name));
  if (apple && intel) {
    add('mac', 'macOS (Apple Silicon)', apple);
    add('mac', 'macOS (Intel)', intel);
  } else {
    add('mac', 'macOS', apple ?? intel);
  }

  add('linux', 'Linux', first(x64, /\.AppImage$/i, /linux.*\.tar\.gz$/i));
  return files;
}
