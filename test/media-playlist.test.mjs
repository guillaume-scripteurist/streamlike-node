import { test } from 'node:test';
import assert from 'node:assert/strict';
import { StreamlikeClient } from '../dist/index.js';

/** Appelle setMediaPlaylist et rend la requête réellement émise. */
async function capture(...args) {
  const original = globalThis.fetch;
  let sent = null;
  globalThis.fetch = async (url, options) => {
    sent = { url: new URL(url), options };
    return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } });
  };
  try {
    await new StreamlikeClient({ apiToken: 'jeton-de-test' }).setMediaPlaylist(...args);
  } finally {
    globalThis.fetch = original;
  }
  return sent;
}

test('setMediaPlaylist : ajout dans le corps JSON, rien dans l’adresse', async () => {
  const { url, options } = await capture('m1', 'p1');
  assert.equal(options.method, 'POST');
  assert.equal(url.pathname, '/medias/m1/actions/organization/playlist');
  assert.equal(url.search, '', 'l’API répond 400 UNKNOWN_FIELDS à playlist_id dans l’adresse');
  assert.equal(options.headers['Content-Type'], 'application/json');
  assert.deepEqual(JSON.parse(options.body), { playlist_id: 'p1' });
});

test('setMediaPlaylist : le retrait envoie remove=true, booléen, dans le corps', async () => {
  const { url, options } = await capture('m1', 'p1', true);
  assert.equal(url.search, '');
  assert.deepEqual(JSON.parse(options.body), { playlist_id: 'p1', remove: true });
});
