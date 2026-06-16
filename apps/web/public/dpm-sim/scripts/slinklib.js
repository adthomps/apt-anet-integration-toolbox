
// -----------------------------------------------------------------------------
// slinklib.js - Legacy Authorize.net SIM cryptographic helpers
// -----------------------------------------------------------------------------

/**
 * Converts MD5's internal binary array to a byte array.
 * Used for intermediate MD5/HMAC calculations.
 * @param {Array} binarray - Array of 32-bit words
 * @returns {Array} Array of bytes
 */
function binl2byt(binarray) {
  var bytarray = new Array(binarray.length * 4);
  for (var i = 0; i < binarray.length * 4; i++) {
    bytarray[i] = ((binarray[i >> 2] >> ((i % 4) * 8 + 4)) & 0xF) << 4 |
      (binarray[i >> 2] >> ((i % 4) * 8) & 0xF);
  }
  return bytarray;
}


/**
 * Converts a byte array to an array of 32-bit words (MD5 block processing).
 * @param {Array} barray - Array of bytes
 * @returns {Array} Array of 32-bit words
 */
function bytarray2word(barray) {
  var blks = new Array(barray.length / 4);
  for (var i = 0; i < blks.length; i++) blks[i] = 0;
  for (var i = 0; i < barray.length; i++)
    blks[i >> 2] |= (barray[i] & 0xFF) << ((i % 4) * 8);
  // Padding and length assignment (legacy, not used)
  // blks[i>>2] |= 0x80 << ((i%4) * 8)
  // blks[nblk*16-2] = barray.length * 8
  return blks;
}


/**
 * Converts a byte array to MD5's internal block format (array of 32-bit words), with padding as required by MD5.
 * @param {Array} barray - Array of bytes
 * @returns {Array} Array of 32-bit words (MD5 blocks)
 */
function bytarray2binl(barray) {
  var nblk = ((barray.length + 8) >> 6) + 1; // number of 16-word blocks
  var blks = new Array(nblk * 16);
  for (var i = 0; i < nblk * 16; i++) blks[i] = 0;
  for (var i = 0; i < barray.length; i++)
    blks[i >> 2] |= (barray[i] & 0xFF) << ((i % 4) * 8);
  blks[i >> 2] |= 0x80 << ((i % 4) * 8);
  blks[nblk * 16 - 2] = barray.length * 8;
  return blks;
}


/**
 * Converts MD5's internal binary array to a hex string.
 * Used for final MD5/HMAC output.
 * Ensures global availability for legacy compatibility.
 * @param {Array} binarray - Array of 32-bit words
 * @returns {string} Hex string
 */
if (typeof window !== 'undefined' && typeof window.binl2hex !== 'function') {
  window.binl2hex = function(binarray) {
    var hex_tab = "0123456789abcdef";
    var str = "";
    for (var i = 0; i < binarray.length * 4; i++) {
      str += hex_tab.charAt((binarray[i >> 2] >> ((i % 4) * 8 + 4)) & 0xF);
      str += hex_tab.charAt((binarray[i >> 2] >> ((i % 4) * 8)) & 0xF);
    }
    return str;
  };
} else if (typeof global !== 'undefined' && typeof global.binl2hex !== 'function') {
  global.binl2hex = function(binarray) {
    var hex_tab = "0123456789abcdef";
    var str = "";
    for (var i = 0; i < binarray.length * 4; i++) {
      str += hex_tab.charAt((binarray[i >> 2] >> ((i % 4) * 8 + 4)) & 0xF);
      str += hex_tab.charAt((binarray[i >> 2] >> ((i % 4) * 8)) & 0xF);
    }
    return str;
  };
}


/**
 * Minimal MD5 hash implementation for hashing strings in HMAC and fingerprint generation.
 * @param {string} str - Input string
 * @returns {string} MD5 hex string
 */
function md5(str) {
  // Internal MD5 operations
  function cmn(q, a, b, x, s, t) {
    a = add32(add32(a, q), add32(x, t));
    return add32((a << s) | (a >>> (32 - s)), b);
  }
  function ff(a, b, c, d, x, s, t) {
    return cmn((b & c) | (~b & d), a, b, x, s, t);
  }
  function gg(a, b, c, d, x, s, t) {
    return cmn((b & d) | (c & ~d), a, b, x, s, t);
  }
  function hh(a, b, c, d, x, s, t) {
    return cmn(b ^ c ^ d, a, b, x, s, t);
  }
  function ii(a, b, c, d, x, s, t) {
    return cmn(c ^ (b | ~d), a, b, x, s, t);
  }
  function md5cycle(x, k) {
    var a = x[0], b = x[1], c = x[2], d = x[3];
    // ...existing code...
    x[0] = add32(a, x[0]);
    x[1] = add32(b, x[1]);
    x[2] = add32(c, x[2]);
    x[3] = add32(d, x[3]);
  }
  // Legacy SIM cryptographic helpers
  function md51(s) {
    var n = s.length,
      state = [1732584193, -271733879, -1732584194, 271733878],
      i;
    for (i = 64; i <= n; i += 64) {
      md5cycle(state, md5blk(s.substring(i - 64, i)));
    }
    s = s.substring(i - 64);
    var tail = Array(16).fill(0);
    for (i = 0; i < s.length; i++)
      tail[i >> 2] |= s.charCodeAt(i) << ((i % 4) << 3);
    tail[i >> 2] |= 0x80 << ((i % 4) << 3);
    if (i > 55) {
      md5cycle(state, tail);
      tail = Array(16).fill(0);
    }
    tail[14] = n * 8;
    md5cycle(state, tail);
    return state;
  }
  function md5blk(s) {
    var md5blks = [], i;
    for (i = 0; i < 64; i += 4) {
      md5blks[i >> 2] =
        s.charCodeAt(i) +
        (s.charCodeAt(i + 1) << 8) +
        (s.charCodeAt(i + 2) << 16) +
        (s.charCodeAt(i + 3) << 24);
    }
    return md5blks;
  }
  function rhex(n) {
    var s = '', j = 0;
    for (; j < 4; j++)
      s += ((n >> (j * 8 + 4)) & 0x0f).toString(16) + ((n >> (j * 8)) & 0x0f).toString(16);
    return s;
  }
  function hex(x) {
    for (var i = 0; i < x.length; i++)
      x[i] = rhex(x[i]);
    return x.join('');
  }
  function add32(a, b) {
    return (a + b) & 0xffffffff;
  }
  return hex(md51(str));
}


/**
 * Calculates MD5 hash of a byte array. Uses coreMD5 if available, otherwise uses modern md5().
 * @param {Array} barray - Array of bytes
 * @returns {string} MD5 hex string
 */
function b_calcMD5(barray) {
  if (typeof coreMD5 === 'function') {
    return coreMD5(bytarray2binl(barray));
  }
  // Convert byte array to string for modern md5()
  var str = String.fromCharCode.apply(null, barray);
  return md5(str);
}


/**
 * HMAC-MD5 implementation for Authorize.net SIM fingerprint.
 * Combines key and data, applies MD5 twice as required by HMAC.
 * @param {string} key - Secret key
 * @param {string} text - Data to hash
 * @returns {string} MD5 hex string
 */
function HMAC(key, text) {
  var hkey;
  var ipad = new Array(64);
  var opad = new Array(64);
  var idata = new Array(64 + text.length);
  var odata = new Array(64 + 16);

  // If key is longer than block size, hash it
  hkey = (key.length > 64) ? calcMD5(key) : key;

  // Prepare inner and outer pads
  for (var i = 0; i < 64; i++) {
    idata[i] = ipad[i] = 0x36;
    odata[i] = opad[i] = 0x5C;
  }
  for (var i = 0; i < hkey.length; i++) {
    ipad[i] ^= hkey.charCodeAt(i);
    opad[i] ^= hkey.charCodeAt(i);
    idata[i] = ipad[i] & 0xFF;
    odata[i] = opad[i] & 0xFF;
  }
  for (var i = 0; i < text.length; i++) {
    idata[64 + i] = text.charCodeAt(i) & 0xFF;
  }
  // Inner MD5
  var innerhashout = binl2byt(b_calcMD5(idata));
  for (var i = 0; i < 16; i++) {
    odata[64 + i] = innerhashout[i];
  }
  // Outer MD5
  return binl2hex(b_calcMD5(odata));
}


/**
 * Returns the number of seconds since Unix epoch (1970-01-01).
 * Used for timestamping SIM requests.
 * @returns {number}
 */
function GetSecondsSince1970() {
  return Math.floor(Date.now() / 1000);
}
