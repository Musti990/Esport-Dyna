// Leichtgewichtige Grundeinstellungen (ohne sharp/impit), damit /session-Befehle schnell antworten.
const { getStore } = require('@netlify/blobs');

// Die beiden überwachten Clubs (team = Kürzel für /session team:1 bzw. team:2)
const CLUBS = [
  { clubId: '' /* EA-Club-ID Esports Dynastie eintragen */, label: 'Esports Dynastie', team: '1' },
];

function blobStore(name) {
  return getStore({ name, siteID: process.env.NETLIFY_SITE_ID, token: process.env.NETLIFY_BLOBS_TOKEN });
}

module.exports = { CLUBS, blobStore };
