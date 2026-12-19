// De ce nu e bun codul, la legarea unui telefon: cheia este încă în pagină, deci codul se
// poate căuta și la alte ore. Verificarea adevărată o face tot Supabase.
const STEP = 30; // secunde

async function codeAt(key: CryptoKey, counter: number) {
  const message = new DataView(new ArrayBuffer(8));
  message.setUint32(0, Math.floor(counter / 2 ** 32));
  message.setUint32(4, counter % 2 ** 32);
  const hash = new DataView(await crypto.subtle.sign("HMAC", key, message.buffer));
  const offset = hash.getUint8(19) & 15;
  return String((hash.getUint32(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

function base32(secret: string) {
  let bits = "";
  for (const c of secret.toUpperCase().replace(/[^A-Z2-7]/g, "")) {
    bits += "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0");
  }
  return Uint8Array.from(bits.match(/.{8}/g) ?? [], (byte) => parseInt(byte, 2));
}

// Cu câte secunde este decalat ceasul care a făcut codul (minus = în urmă);
// null dacă în ultimele și următoarele 13 ore cheia aceasta nu dă codul.
export async function clockOffset(secret: string, code: string, now = Date.now()) {
  const key = await crypto.subtle.importKey("raw", base32(secret), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const current = Math.floor(now / 1000 / STEP);
  for (let i = 0; i <= (13 * 3600) / STEP; i++) {
    for (const shift of i ? [-i, i] : [0]) {
      if ((await codeAt(key, current + shift)) === code) return shift * STEP;
    }
  }
  return null;
}
