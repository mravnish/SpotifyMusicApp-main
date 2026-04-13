const fs = require('fs');
const path = require('path');

const songsDir = path.join(__dirname, '..', 'public', 'songs');

/**
 * Script to automatically update all info.json files under public/songs/
 * so that the "songs" array reflects the actual .mp3 files on disk.
 *
 * Usage:  node scripts/update-info-json.js
 *
 * For every subdirectory that contains an info.json:
 *   1. Reads the actual .mp3 filenames from the filesystem.
 *   2. Reads the existing info.json (preserving title & description).
 *   3. Replaces the "songs" array with the real filenames found on disk.
 *   4. Reports any additions or removals.
 */

function getAlbumDirs() {
  return fs.readdirSync(songsDir, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => path.join(songsDir, entry.name));
}

function getActualSongs(dir) {
  return fs.readdirSync(dir)
    .filter(file => file.toLowerCase().endsWith('.mp3'))
    .sort();
}

function updateInfoJson(dir) {
  const infoPath = path.join(dir, 'info.json');
  const albumName = path.basename(dir);

  if (!fs.existsSync(infoPath)) {
    console.log(`[SKIP]  ${albumName} — no info.json found`);
    return;
  }

  const actualSongs = getActualSongs(dir);

  let info;
  try {
    info = JSON.parse(fs.readFileSync(infoPath, 'utf-8'));
  } catch (err) {
    console.error(`[ERROR] ${albumName} — could not parse info.json: ${err.message}`);
    return;
  }

  const previousSongs = info.songs || [];

  // Compute differences
  const added = actualSongs.filter(s => !previousSongs.includes(s));
  const removed = previousSongs.filter(s => !actualSongs.includes(s));

  if (added.length === 0 && removed.length === 0) {
    console.log(`[OK]    ${albumName} — already up to date (${actualSongs.length} songs)`);
    return;
  }

  // Update the songs array
  info.songs = actualSongs;

  fs.writeFileSync(infoPath, JSON.stringify(info, null, 4) + '\n', 'utf-8');

  console.log(`[FIXED] ${albumName}`);
  if (added.length > 0) {
    added.forEach(s => console.log(`        + ${s}`));
  }
  if (removed.length > 0) {
    removed.forEach(s => console.log(`        - ${s}`));
  }
}

// Main
console.log('Scanning song directories…\n');

const dirs = getAlbumDirs();
dirs.forEach(updateInfoJson);

console.log('\nDone.');
