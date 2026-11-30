// Small drawn parts: icons, the hand-drawn marks, and the static posters that
// sit in each embed slot until (or instead of) the live card. No colours here:
// everything paints through classes in assets/site.css.
import { quillPeek } from './quill.mjs';

const svg = (cls, vb, body) => '<svg class="' + cls + '" viewBox="' + vb + '" aria-hidden="true" focusable="false">' + body + '</svg>';

export const icon = {
  tick: () => svg('i i-tick', '0 0 24 24', '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'),
  ring: () => svg('i i-ring', '0 0 24 24', '<circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="3.2 3.4" stroke-linecap="round"/>'),
  cross: () => svg('i i-cross', '0 0 24 24', '<path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'),
  arrow: () => svg('i i-arrow', '0 0 24 24', '<path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'),
  out: () => svg('i i-out', '0 0 24 24', '<path d="M8 16L17 7M9.5 7H17v7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'),
  play: () => svg('i i-play', '0 0 24 24', '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>'),
  // Door pictograms, one stroke weight, 32 box.
  learn: () => svg('i i-door', '0 0 32 32', '<path d="M16 9c-3-2.4-6.8-3-10.5-2.4V23c3.7-.6 7.5 0 10.5 2.4 3-2.4 6.8-3 10.5-2.400V6.600C22.8 6 19 6.6 16 9zM16 9v16.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
  parents: () => svg('i i-door', '0 0 32 32', '<path d="M16 4.500l10 3.500v7.500c0 6-4.2 10.3-10 12-5.8-1.7-10-6-10-12V8z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M11.5 16l3.3 3.3 6-6.3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
  teach: () => svg('i i-door', '0 0 32 32', '<path d="M5 13v6M10.5 8.500v15M16 5v22M21.5 10v12M27 13.500v5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'),
  contribute: () => svg('i i-door', '0 0 32 32', '<path d="M5.5 18.500h9.500v8H5.500zM17 18.500h9.500v8H17zM11.2 8.500h9.600v8h-9.600z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 2.500v3M14.5 4h3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'),
  partners: () => svg('i i-door', '0 0 32 32', '<circle cx="11" cy="16" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="21" cy="16" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/>'),
};

/** A pen underline, drawn by hand once. Stretches under whatever it wraps. */
export const scribble = (cls = '') => '<svg class="scribble ' + cls + '" viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
  + '<path d="M3 11C40 5 92 3.5 146 6.500c52 2.9 98 3.4 151-1.500M22 15.500c66-4.2 150-4.6 232-2.3" fill="none" stroke-width="3.2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';

/** A pen loop around a missed point. */
export const loop = () => '<svg class="pen-loop" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
  + '<path d="M150 5C70 3 8 14 6 31c-2 17 62 25 148 24 84-1 142-9 141-26C294 13 232 2 132 6" fill="none" stroke-width="2.6" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';

// ---------------------------------------------------------------- posters --
// Each poster is a drawn preview, not a screenshot.

const mark = (kind, text) => '<li class="pm-mark pm-mark--' + kind + '">'
  + (kind === 'ok' ? icon.tick() : icon.ring()) + '<span>' + text + '</span></li>';

function answerCard({ hero = false } = {}) {
  return '<div class="pm pm-answer' + (hero ? ' pm--hero' : '') + '">'
    + '<p class="pm-kicker">Long answer</p>'
    + '<p class="pm-q">State the Cell Theory.</p>'
    + '<div class="pm-typed"><p>All living things are made of cells. The cell is the basic unit of life.<span class="pm-caret"></span></p></div>'
    + '<p class="pm-kicker pm-kicker--coach">The coach says</p>'
    + '<ul class="pm-marks">'
    + mark('ok', 'All living things are made of cells')
    + mark('ok', 'The cell is the basic unit of life')
    + '<li class="pm-mark pm-mark--miss">' + icon.ring() + '<span>New cells come from cells that already exist' + (hero ? loop() : '') + '</span></li>'
    + '</ul>'
    + '<p class="pm-foot"><span class="pm-score"><b>2</b> of 3 points</span><span class="pm-hint">One point is missing</span></p>'
    + '</div>';
}

const step = (kind, expr, note) => '<li class="pm-step pm-step--' + kind + '"><span class="pm-expr">' + expr + '</span>'
  + '<span class="pm-check">' + (kind === 'ok' ? icon.tick() : icon.cross()) + (note ? '<em>' + note + '</em>' : '') + '</span></li>';

// The words are the real card items of the app's first screen
// (showcase/landing.json: questions/landing-mw2, blocks/landing-mm).
const lab = (text) => '<span class="pm-lab">' + text + '</span>';

const mathsCard = () => '<div class="pm pm-maths">'
  + '<p class="pm-kicker">Maths workspace</p>'
  + '<p class="pm-q pm-q--long">A right triangle has shorter sides of 4 units and 7 units. Find its longest side h as a square root, one step at a time.</p>'
  + '<p class="pm-kicker pm-kicker--coach">Which move comes next?</p>'
  + '<ul class="pm-tools"><li class="is-picked">' + icon.tick() + 'Work out each square</li><li>Double each number</li></ul>'
  + '<ol class="pm-steps">'
  + step('ok', lab('Working') + 'h&sup2; = 4&sup2; + 7&sup2;')
  + step('no', lab('Add the squares') + 'h&sup2; = 33', 'Check this line')
  + '</ol>'
  + '<p class="pm-foot"><span class="pm-hint">Each step is checked as you write it</span></p>'
  + '</div>';

const bars = (n) => '<span class="pm-bars">' + '<i></i>'.repeat(n) + '</span>';

const predictCard = () => '<div class="pm pm-predict">'
  + '<ol class="pm-poe"><li class="is-on">Predict</li><li>Observe</li><li>Explain</li></ol>'
  + '<p class="pm-lead">Imagine that every word has its own long list of numbers.</p>'
  + '<div class="pm-lists" aria-hidden="true">'
  + '<p class="pm-list"><b>cat</b>' + bars(14) + '</p>'
  + '<p class="pm-list pm-list--q"><b>?</b>' + bars(14) + '</p>'
  + '</div>'
  + '<p class="pm-q">Which word has the list nearest to cat&#39;s list?</p>'
  + '<ul class="pm-opts"><li class="is-picked">kitten</li><li>dog</li><li>tiger</li></ul>'
  + '<p class="pm-foot"><span class="pm-hint">Guess first. Then find out why.</span></p>'
  + '</div>';

const photo = (file, alt, w, h) => '<img class="pm-photo" src="/assets/img/' + file + '" alt="' + alt + '" width="' + w + '" height="' + h + '" loading="lazy" decoding="async">';

/** id -> { label, shape, poster() }. shape: card (tall), wide (16:9). */
export const EMBEDS = {
  'landing-descriptive': { label: 'Long-answer coach', shape: 'card', poster: () => answerCard() },
  'landing-maths': { label: 'Maths workspace', shape: 'card', poster: mathsCard },
  'landing-predict': { label: 'Guess first', shape: 'card', poster: predictCard },
  'flame-and-seed-trailer': {
    label: 'The Flame and the Seed', shape: 'wide slot--play',
    poster: () => photo('flame-and-seed-trailer.jpg', 'Ajji holds up a seed beside a lit lamp while Kabir watches. Title: Why is a seed alive when a flame is not?', 800, 450),
  },
  'flame-and-seed-lesson': {
    label: 'A lesson from Book I', shape: 'scene',
    poster: () => photo('flame-and-seed-lesson.jpg', 'Kabir at a table with a glass, a jar and a timer, a comic panel from a Book I lesson of The Flame and the Seed.', 800, 457),
  },
};

/** The hero piece on the home page: the marked answer, with Quill looking on. */
export const heroAnswer = () => '<div class="hero-sheet">' + quillPeek('hero-quill') + answerCard({ hero: true }) + '</div>';
