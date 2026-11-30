// Quill, drawn from the app's own shape table (quillShapes.js, copied as-is
// from the CoAuthor engine: src/core/quill/quillShapes.js). Same pieces as the
// app's brandSvg.js, as plain strings. Paint comes from the .q-* classes in
// assets/site.css, so no colour is written here. Do not add shapes to him.
import { QUILL_PATHS as P, QUILL_PARTS as R } from './quillShapes.js';

let seq = 0;
const uid = () => 'q' + (++seq);
export const resetQuillIds = () => { seq = 0; };

const defs = (id) => '<defs>'
  + '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="q-c-hi"/><stop offset=".55" class="q-c-mid"/><stop offset="1" class="q-c-lo"/></linearGradient>'
  + '<linearGradient id="' + id + 'y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="q-c-belly"/><stop offset="1" class="q-c-belly-lo"/></linearGradient>'
  + '<radialGradient id="' + id + 'c"><stop offset="0" class="q-c-cheek"/><stop offset="1" class="q-c-cheek" stop-opacity="0"/></radialGradient>'
  + '</defs>';

const eye = (e, i, g) => '<g class="q-eye"><ellipse cx="' + e[0] + '" cy="' + e[1] + '" rx="' + e[2] + '" ry="' + e[3] + '" class="q-f-belly"/>'
  + '<g class="q-pupil"><circle cx="' + i[0] + '" cy="' + i[1] + '" r="' + i[2] + '" class="q-f-iris"/><circle cx="' + g[0] + '" cy="' + g[1] + '" r="' + g[2] + '" class="q-f-belly"/></g></g>';

const face = (id) => '<circle cx="' + R.cheekL[0] + '" cy="' + R.cheekL[1] + '" r="' + R.cheekL[2] + '" fill="url(#' + id + 'c)"/>'
  + '<circle cx="' + R.cheekR[0] + '" cy="' + R.cheekR[1] + '" r="' + R.cheekR[2] + '" fill="url(#' + id + 'c)"/>'
  + '<path d="' + P.browL + '" class="q-f-limb"/><path d="' + P.browR + '" class="q-f-limb"/>'
  + eye(R.eyeL, R.irisL, R.glintL) + eye(R.eyeR, R.irisR, R.glintR)
  + '<path d="' + P.beak + '" class="q-f-beak"/>'
  + '<path d="' + P.beakLine + '" class="q-s-beak" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
  + '<path d="' + P.tuft + '" class="q-f-hi"/>';

const torso = (id) => '<path d="' + P.body + '" fill="url(#' + id + 'b)"/>'
  + '<ellipse cx="' + R.belly[0] + '" cy="' + R.belly[1] + '" rx="' + R.belly[2] + '" ry="' + R.belly[3] + '" fill="url(#' + id + 'y)"/>';

const scarf = (tail) => '<path d="' + P.scarf + '" class="q-f-scarf"/>'
  + '<path d="' + P.scarfStripes + '" class="q-s-stripe" stroke-width="2.4" stroke-linecap="round" fill="none"/>'
  + (tail ? '<path class="q-f-scarf-tail" d="' + P.scarfTail + '"/>' : '');

// The feather pen: nib at (0, 0), feather pointing straight up, 90 units tall.
export const PEN = '<path d="M0-14C-15-30-19-58-3-86C3-72 15-54 11-34 9-25 5-19 0-14Z" class="q-f-feather"/>'
  + '<path d="M-1-22L-11-34M-2-36L-13-48M-2-50L-12-62M1-30L8-38M1-46L9-52" class="q-s-feather" stroke-width="2" stroke-linecap="round" fill="none"/>'
  + '<path d="M0-4V-80" class="q-s-feather" stroke-width="2.4" stroke-linecap="round"/>'
  + '<path d="M-4-15L0 2 4-15Z" class="q-f-iris"/>';

const headParts = (id) => torso(id)
  + '<path d="' + P.wingL + '" class="q-f-limb"/><path d="' + P.wingR + '" class="q-f-limb"/>'
  + scarf(false) + face(id);

/** Quill from the shoulders up, cut at the scarf (a peeking cameo). */
export function quillPeek(cls = '') {
  const id = uid();
  return '<svg class="quill quill-peek ' + cls + '" viewBox="24 0 192 204" aria-hidden="true" focusable="false">'
    + defs(id) + headParts(id) + '</svg>';
}

/** Whole Quill, standing. held: the feather pen in his right wing. */
export function quillFull({ held = false, cls = '' } = {}) {
  const id = uid();
  const [lx, ly, lw, lh, lr] = R.legL;
  const [rx, ry, rw, rh, rr] = R.legR;
  return '<svg class="quill quill-full ' + cls + '" viewBox="0 0 250 300" aria-hidden="true" focusable="false">' + defs(id)
    + '<ellipse class="q-f-shadow" cx="' + R.shadow[0] + '" cy="' + R.shadow[1] + '" rx="' + R.shadow[2] + '" ry="' + R.shadow[3] + '"/>'
    + '<rect x="' + lx + '" y="' + ly + '" width="' + lw + '" height="' + lh + '" rx="' + lr + '" class="q-f-limb"/>'
    + '<ellipse cx="' + R.footL[0] + '" cy="' + R.footL[1] + '" rx="' + R.footL[2] + '" ry="' + R.footL[3] + '" class="q-f-foot"/>'
    + '<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="' + rr + '" class="q-f-limb"/>'
    + '<ellipse cx="' + R.footR[0] + '" cy="' + R.footR[1] + '" rx="' + R.footR[2] + '" ry="' + R.footR[3] + '" class="q-f-foot"/>'
    + torso(id)
    + '<path class="q-f-limb" d="' + P.wingL + '"/>'
    + '<g><path d="' + P.wingR + '" class="q-f-limb"/>'
    + (held ? '<g transform="translate(206 214) rotate(28)">' + PEN + '</g>' : '') + '</g>'
    + scarf(true) + face(id) + '</svg>';
}

/** The app's logo mark: Quill's head rising inside a sunny rounded tile. */
export function logoMark(cls = '') {
  const id = uid();
  return '<svg class="logo-mark ' + cls + '" viewBox="0 0 96 96" aria-hidden="true" focusable="false">' + defs(id)
    + '<clipPath id="' + id + 't"><rect width="96" height="96" rx="24"/></clipPath>'
    + '<g clip-path="url(#' + id + 't)"><rect width="96" height="96" class="q-f-tile"/>'
    + '<circle cx="48" cy="40" r="34" class="q-f-ring"/>'
    + '<g transform="translate(-2 10) scale(.42)">' + headParts(id) + '</g></g></svg>';
}

/** The app's loader (pen circling Quill's head). Used only inside embed slots. */
export function quillLoader() {
  const id = uid();
  return '<svg class="quill-loader" viewBox="0 0 140 140" width="72" height="72" role="img" aria-label="Loading">' + defs(id)
    + '<circle cx="70" cy="70" r="58" class="ql-track" stroke-width="7" fill="none"/>'
    + '<circle class="ql-ring" cx="70" cy="70" r="58" stroke-width="7" stroke-linecap="round" fill="none"/>'
    + '<g class="ql-orbit"><g transform="translate(128 70) rotate(200) scale(.62)">' + PEN + '</g></g>'
    + '<g transform="translate(34 30) scale(.3)">' + headParts(id) + '</g></svg>';
}

/** Standalone favicon SVG. A file cannot read the page's CSS, so the build
 *  passes in colours it read from the token block of assets/site.css. */
export function faviconSvg(c) {
  const [bx, by, brx, bry] = R.belly;
  const e = (v, i) => '<ellipse cx="' + v[0] + '" cy="' + v[1] + '" rx="' + v[2] + '" ry="' + v[3] + '" fill="' + c.belly + '"/>'
    + '<circle cx="' + i[0] + '" cy="' + i[1] + '" r="' + i[2] + '" fill="' + c.iris + '"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">'
    + '<clipPath id="t"><rect width="96" height="96" rx="24"/></clipPath>'
    + '<g clip-path="url(#t)"><rect width="96" height="96" fill="' + c.tile + '"/>'
    + '<circle cx="48" cy="40" r="34" fill="' + c.ring + '"/>'
    + '<g transform="translate(-2 10) scale(.42)">'
    + '<path d="' + P.body + '" fill="' + c.body + '"/>'
    + '<ellipse cx="' + bx + '" cy="' + by + '" rx="' + brx + '" ry="' + bry + '" fill="' + c.belly + '"/>'
    + '<path d="' + P.scarf + '" fill="' + c.scarf + '"/>'
    + e(R.eyeL, R.irisL) + e(R.eyeR, R.irisR)
    + '<path d="' + P.beak + '" fill="' + c.beak + '"/>'
    + '<path d="' + P.tuft + '" fill="' + c.hi + '"/>'
    + '</g></g></svg>';
}
