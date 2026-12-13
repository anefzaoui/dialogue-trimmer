// Echogarden's packages without a download: the Silero voice-activity model ships with this library (models/, MIT
// licence) and is put where Echogarden looks (~/.local/share/echogarden/packages) when it is not there yet; Echogarden
// decodes with our ffmpeg (FFMPEG_PATH) instead of downloading its own 76 MB build. A machine with no network (CI, a
// fresh node) then trims like one that downloaded them once.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { FFMPEG } from './ffmpeg.js';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const SHIPPED = path.join(HERE, '..', 'models');

/** Echogarden's own data folder for this platform (dist/utilities/PathUtilities.js getAppDataDir). */
export function echogardenPackagesDir() {
  const home = os.homedir();
  if (process.platform === 'win32') return path.join(home, 'AppData', 'Local', 'echogarden', 'packages');
  if (process.platform === 'darwin') return path.join(home, 'Library', 'Application Support', 'echogarden', 'packages');
  return path.join(home, '.local', 'share', 'echogarden', 'packages');
}

let ready = null;
/** Copy each shipped package that is missing, and point Echogarden at our ffmpeg. Once per process. */
export function prepareEchogarden(echogarden) {
  if (!ready) {
    const dest = echogardenPackagesDir();
    for (const name of fs.existsSync(SHIPPED) ? fs.readdirSync(SHIPPED) : []) {
      const target = path.join(dest, name);
      if (!fs.existsSync(target)) { fs.mkdirSync(dest, { recursive: true }); fs.cpSync(path.join(SHIPPED, name), target, { recursive: true }); }
    }
    ready = true;
  }
  if (FFMPEG && FFMPEG !== 'ffmpeg' && echogarden?.setGlobalOption) echogarden.setGlobalOption('ffmpegPath', FFMPEG);
}
