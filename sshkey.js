// "Create one for me": make an Ed25519 SSH key in the browser.
// The public half (OpenSSH one-liner) goes to Lium; the private half
// (OpenSSH "openssh-key-v1" file, unencrypted) stays in this app's storage
// on the owner's Möbius, where their agent can use it.

const enc = new TextEncoder()
// The PEM armour label of an OpenSSH private-key file. This module contains no key;
// keys are generated at runtime in the user's browser.
const ARMOR = 'OPENSSH PRIVATE KEY'

function u32(n) { return new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]) }
function cat(...parts) {
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0))
  let o = 0
  for (const p of parts) { out.set(p, o); o += p.length }
  return out
}
const str = (bytes) => cat(u32(bytes.length), bytes)
const b64 = (bytes) => btoa(String.fromCharCode(...bytes))

export function canCreateKeys() {
  return !!(globalThis.crypto?.subtle && crypto.getRandomValues)
}

export async function createSshKey(comment = 'mobius-agent@gpu-lab') {
  let pair
  try {
    pair = await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify'])
  } catch {
    throw new Error("This browser can't create SSH keys. Paste your own key instead.")
  }
  const pub = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey))
  const pkcs8 = new Uint8Array(await crypto.subtle.exportKey('pkcs8', pair.privateKey))
  const seed = pkcs8.slice(pkcs8.length - 32) // Ed25519 PKCS#8 ends with the 32-byte seed

  const type = enc.encode('ssh-ed25519')
  const pubBlob = cat(str(type), str(pub))
  const check = crypto.getRandomValues(new Uint8Array(4))
  let priv = cat(check, check, str(type), str(pub), str(cat(seed, pub)), str(enc.encode(comment)))
  const pad = []
  for (let i = 1; priv.length % 8 !== 0; i++) { pad.push(i); priv = cat(priv, new Uint8Array([i])) }
  const file = cat(
    enc.encode('openssh-key-v1\0'), str(enc.encode('none')), str(enc.encode('none')), str(new Uint8Array(0)),
    u32(1), str(pubBlob), str(priv),
  )
  const lines = b64(file).match(/.{1,70}/g).join('\n')
  return {
    publicKey: `ssh-ed25519 ${b64(pubBlob)} ${comment}`,
    privateKey: `-----BEGIN ${ARMOR}-----\n${lines}\n-----END ${ARMOR}-----\n`,
  }
}
