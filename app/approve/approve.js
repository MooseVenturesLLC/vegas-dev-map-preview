/* Vegas Dev Map approval screen: the owner and his partner (whose list this is) answer what the sweeps propose.
 *
 * Reads and sends ONLY what app/approve/CONTRACT.md describes, on the site's own origin:
 *   GET  /api/approve/index                 what is waiting (the token lives in memory only, never stored)
 *   GET  /api/approve/run?key=<key>         one run, or the standing review set (key "review"), with its groups
 *   POST /api/approve/decide                one answer (an empty answer is Undo, only before applying)
 *   POST /api/approve/preview, /apply       weekly runs only: see what would change, then apply it
 *   POST /api/approve/ruling                a candidate's answer as a ruling for the standard (preview, then commit)
 *   GET  /api/approve/picture?...           a photo item's picture (only the address the item gives)
 * When the index does not answer as a server would, a static copy's ./data/index.json and its run files are read,
 * read-only. ?data=example reads ./example/index.json and its run files, read-only, with a bar saying so.
 * After every POST, and on coming back to the page, the run is read again, so an answer made elsewhere shows.
 * Groups, their lines, folding, read-only, the button words and what each answer does all come from the data;
 * an item's id is sent back exactly as it was read, with the key of the set it was read from.
 *
 * The two tabs (contract section 7, read from the review set's "categories"): "New, for your approval" (opens first)
 * and "On your site today". Under "New" sits one closed line, "More we looked at and are not recommending"; under
 * both sits "The sweeps behind this", where every run can be opened and where a weekly run is previewed and applied.
 * A server with no categories yet is bridged by placeOf below.
 *
 * ONE RECORD OF EACH ANSWER: an item can be on the page more than once (a weekly proposal on its project's card and
 * in the weekly run; a daily find in the review set and in the daily run). Its answer is kept once, in LIVE, keyed by
 * uidOf(key, item); every copy on the page carries data-uid and is drawn again from LIVE after any answer, undo,
 * preview, apply or read. Every count (tab, group, closed line, run head, foot, the map's count) is worked out from
 * LIVE by one rule, isOpen: a thing that takes an answer and has none, items and proposals alike.
 *
 * What the screen never does: add or remove a project, push, undo an applied change, show a proposal as a fact, hide
 * a group (folded is fine), keep the token across page loads, call any other address.
 *
 * As the map's layer (index.html?layer=1 inside the map page's frame, same origin) it paints nothing behind its
 * cards and talks to the map page: to it { vdmApprove: 'ready' | 'close' } and { vdmApprove: 'count', waiting: n };
 * from it { vdmApprove: 'shown' | 'hidden' }.
 *
 * Switches: ?kind=<a tab's key> (the older words changes and bulletin open "site"), ?test=<case> (only on the test page
 * test/index.html, which loads the stand-in first), ?data=example, ?layer=1, ?motion=1 (play the entrance in a test
 * browser too).
 *
 * THE TABS (contract section 9): one per entry of the review set's "categories", in the data's order (today "New",
 * "On your site today" and "Daily sweep"); each tab's one number is what still waits in it, by the one rule below.
 * THE ONE TOTAL near the top: every tab's number added up, with the split ("171 waiting for your approval: ...").
 * THE ONE GREEN BUTTON: the yes of every card is "Approve"; the no, the typed value and the note are quiet links.
 *
 * THE ONLINE COPY (window.VDM_PUBLIC === true, set by the copy's own tool before this script; nothing in an address
 * turns it on): nothing is asked of the server's addresses; ./data/index.json and its run files are read. When that
 * index says "answers_by_message", answers work as here but are kept in this browser only (localStorage, one key per
 * page set, named from the index's "made"), and "Send my answers" hands them over as plain text: share, copy or an
 * email link with no address in it. No Preview, Apply, ruling or "Answering as" there.
 *
 * THE ANSWERS SERVICE (backend/CONTRACT.md; window.VDM_ANSWERS_URL, set by the online copy's tool, never in this file):
 * on the online copy the answers then live in the service, not in the browser. "Enter the access code" asks once
 * (POST /check), the code is kept in this browser until Lock and travels only in the Authorization header; GET
 * /answers on opening and on coming back (both people see each other's answers and one total); each Approve, Decline,
 * typed value and Undo is one POST /answers, shown only once the service said ok. No "Send my answers" there;
 * answers kept in this browser before are offered once in the foot. ./data/pending.json's "wait" sentence shows
 * under an Approve. Not set: exactly as before.
 *
 * SAVED NOTES, THE PARKING LOT AND "APPROVE ALL" (contract section 10; the partner's notes of 2026-12-22): on the online
 * copy only. A note can be saved without an answer ("note.<item>"), a new project can be parked ("park.<item>", the tab
 * "Parking lot"), and every open card of a tab can be approved in one go, at most 100 at a time, with one Undo for all.
 */
(function () {
  'use strict';

  var Q = new URLSearchParams(location.search);
  var $ = function (id) { return document.getElementById(id); };
  var HTML = document.documentElement;
  var LAYER = Q.get('layer') === '1' && window.parent && window.parent !== window;
  var TEST = typeof window.VDM_APPROVE_TEST === 'string' ? window.VDM_APPROVE_TEST : '';
  var PUBLIC = window.VDM_PUBLIC === true;
  /* THE ANSWERS SERVICE (backend/CONTRACT.md): its address is set by the online copy's own tool before this script;
     nothing in this file names one. Not set = the answers stay in this browser, as before. */
  var SVC = (function () { var u = window.VDM_ANSWERS_URL; return PUBLIC && typeof u === 'string' && /^https?:\/\/[^\s"'<>]+$/i.test(u.trim()) ? u.trim().replace(/\/+$/, '') : ''; })();
  var CODE_K = 'vdm-answers-code';
  var EXAMPLE = Q.get('data') === 'example';
  /* with ?data=example: &index=nothing-waiting|failed-sweep reads that made-up index, &run=applied the made-up applied weekly run */
  var EX_INDEX = /^[a-z-]+$/.test(Q.get('index') || '') ? 'index-' + Q.get('index') + '.json' : 'index.json';
  var EX_RUN = /^[a-z-]+$/.test(Q.get('run') || '') ? 'run-' + Q.get('run') + '.json' : '';
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var FULLM = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var KEY_RE = /^(\d{4}-\d{2}-\d{2}\/(daily|weekly)|review)$/;
  /* the contract's own sentences, word for word */
  var LINE_APPLIED = 'The list on this computer is changed. It reaches the in-house computer and the map online only when it is pushed, which a person does after the checks.';
  var LINE_READONLY = 'This copy can only be read. Approving works on the computer that keeps the list.';
  var LINE_REVIEW = 'Your answers here are recorded. Adding, taking off and putting back are then done with the proof steps and shown on the change log.';
  var LINE_ELSEWHERE = 'Applying happens on the computer that keeps the list.';
  /* the online copy (brief approve-3): one voice, "you" */
  var LINE_NOSTORE = 'This browser is not keeping your answers: they will be gone when you close this page, so send them before you close it.';

  /* THE TABS' OWN WORDS where the data gives none (the owner, 2026-12-21 and 2026-12-22): the short word for a phone,
     and the words for the one total's split */
  var KINDS = [
    { k: 'wait', label: 'Waiting for approval', short: 'Approvals', in: 'waiting for approval', lead: '' },
    { k: 'daily', label: 'Daily sweep', short: 'Daily', in: 'from the daily sweep', lead: '', view: true },
    { k: 'lot', label: 'Parking lot', short: 'Parked', in: 'parked', lead: '', view: true },
    { k: 'log', label: 'Change log', short: 'Changes', in: 'changed', lead: '', view: true }
  ];
  /* THE HEADERS (the owner, 2026-12-22: "Just say waiting for approval as one section and daily sweep as the other").
     Everything that takes an answer is under the first, whatever it is about; the second shows what each morning found, the
     same cards, so it adds nothing to the count. Site controls is a button on the map's menu, not a header here: it was one
     for an hour, and "it looks silly that just clicking that header takes you back to the home page". */
  var SHOWN_AS = { 'A change is waiting for your answer': ['Changes to projects', 'What the sweeps found new about projects on the map.'],
    'Added by us, on the map now': ['On the map now: keep or take off', 'Added since your original list. Each one stays on the map unless you say otherwise.'],
    'We recommend adding': ['New projects we recommend', ''],
    'For your yes or no': ['Need your call', 'We were not sure these fit your map. Each one says why.'],
    'Left out by your standard': ['Not your usual kind of project', 'Left out so far. Add any you want on the map.'],
    'Still waiting for a second source': ['Waiting for a second source', 'Leads the daily search keeps watching. Nothing to answer.'],
    'We are still checking': ['Being checked', 'A sweep saw something new about these. Each comes to you once we have confirmed it.'],
    'No change': ['No change so far', 'Projects on the map exactly as your list had them.'],
    'Taken off as finished': ['Taken off as finished', 'Approve leaves it off the map.'] };
  function shape(c) {   // the data's categories as the two lists above
    if (c.some(function (x) { return x && x.key === 'wait'; })) return c;
    var by = {}; c.forEach(function (x) { if (x && x.key) by[x.key] = x; });
    var site = by.site || {}, nw = by['new'] || {}, dy = by.daily || {}, ask = 'A change is waiting for your answer', yn = 'For your yes or no', off = 'Taken off as finished';
    var sg = arr(site.groups), mg = arr(nw.more && nw.more.groups), has = function (g) { return sg.indexOf(g) >= 0; };
    // MAYBES (the owner, 2026-12-22: "its own section with a new header above it ... so he knows it's a different category
    // from the top ones ... they should both be open"): not counted in the number at the top, open under a header of their own
    var aside = arr(dy.more && dy.more.groups), lo = 'Left out by your standard', sec = 'Still waiting for a second source', ch = 'Changed on our copy';
    var may = 'These may not fit your map, or still need a second source. None is added unless you say so.';
    var out = [{ key: 'wait', title: 'Waiting for approval', about: '', line: '',
      groups: [].concat(arr(nw.groups), arr(dy.groups), has(ask) ? [ask] : [], has(off) ? [off] : []),
      maybes: { title: 'Maybes', about: may, groups: [yn].concat(aside, [lo]).filter(function (g) { return mg.indexOf(g) >= 0 || aside.indexOf(g) >= 0; }) } }];
    if (by.daily) out.push({ key: 'daily', title: dy.title, about: dy.about, line: dy.line, groups: arr(dy.groups), maybes: aside.length ? { title: 'Maybes', about: may, groups: aside } : null });
    if (S.local) out.push({ key: 'lot', title: 'Parking lot', about: '', line: '', groups: [] });
    out.push({ key: 'log', title: 'Change log', about: '', line: '', groups: [ch].concat(sg.indexOf('We are still checking') >= 0 ? ['We are still checking'] : [], mg.indexOf(sec) >= 0 ? [sec] : [], has('No change') ? ['No change'] : []) });
    return out;
  }
  var KIND_BY = {}; KINDS.forEach(function (k) { KIND_BY[k.k] = k; });
  /* the tabs as the data lists them (section 9: read whatever categories there are, in their order); before the data
     is read, and for a server with no categories, the two first tabs (a third tab only comes from the data) */
  function kindList() {
    var c = cats();
    if (c) return c.filter(function (x) { return x && typeof x.key === 'string'; }).map(function (x) {
      var K = KIND_BY[x.key] || {};
      return { k: x.key, label: str(x.title) || K.label || cap(x.key), short: K.short || str(x.title) || cap(x.key), in: K.in || str(x.title).toLowerCase(), lead: K.lead || '', view: !!K.view };
    });
    return S && S.built ? KINDS.slice(0, 1) : KINDS.filter(function (k) { return k.k !== 'lot' || PUBLIC; });
  }
  function kindOf(k) { return kindList().filter(function (x) { return x.k === k; })[0] || null; }
  function hasReview() { return !!(S.idx && S.idx.runs.some(function (e) { return e.sweep === 'review'; })); }

  /* ==================================================================== WHERE EACH THING GOES
     placeOf decides the first level: which tab ('site' or 'new'), whether it sits under the closed line "More we
     looked at and are not recommending" (more), and whether it is the foot of its tab (foot). This is the page's
     interim split; WHEN THE CONTRACT WRITES THE SPLIT, change only the body of this function to read it (for example
     return { category: g.category, more: !!g.more, foot: !!g.foot } from the run's "groups"). */
  function placeOf(run, group, item) {
    var sw = run && run.sweep;
    if (sw === 'review') {
      if (group === 'Taken off as finished') return { category: 'wait', more: false, foot: false };
      if (group === 'Added by us, on the map now' || group === 'For your yes or no') return { category: 'wait', more: false, foot: false };
      return { category: 'wait', more: true, foot: false };
    }
    if (sw === 'daily') return { category: 'wait', more: false, foot: false };     // read only when there is no review set
    return { category: 'wait', more: false, foot: false };                        // the weekly runs, and the partner's own set when it comes
  }
  /* a project's change notes, when the partner's own set brings them: today no field carries them. WHEN THE FIELD
     IS KNOWN, return its list here as [{ label, before, after }]. */
  function notesOf(item) { return arr(item.changes); }
  /* THE CATEGORIES FROM THE DATA (contract section 7): the review run's "categories", else its index entry's; when
     neither carries them the page falls back on placeOf above (the bridge) */
  function reviewEntry() { return S.idx ? S.idx.runs.filter(function (e) { return e.sweep === 'review'; })[0] || null : null; }
  var SH = { from: null, to: null };
  function cats() {
    var rv = reviewEntry(); if (!rv) return null;
    var run = S.runs[rv.key], c = run && arr(run.categories).length ? run.categories : arr(rv.categories).length ? rv.categories : null;
    if (!c || !run) return null;
    if (SH.from !== c) { SH.from = c; SH.to = shape(c); }
    return SH.to;
  }
  /* the project's own type for the card: "category" (Transportation, Tourism ...); while a copy of the data still
     carries the screen's split in it ("site" or "new"), the fact labelled Category or Group is used instead */
  function typeOf(it) {
    var c = str(it.category); if (c && c !== 'site' && c !== 'new' && c !== 'daily') return c;
    var f = arr(it.facts).filter(function (x) { return x && /^(category|group)$/i.test(str(x.label)); })[0];
    return f ? str(f.text) : '';
  }
  function catOf(k) { var c = cats(); return c ? c.filter(function (x) { return x && x.key === k; })[0] || null : null; }
  /* is this the partner's own set of projects? (not yet in the data) */
  function isSiteSet(e) { return !!e && e.sweep !== 'review' && e.sweep !== 'daily' && e.sweep !== 'weekly'; }
  var KIND_WORD = { 'candidate': 'New project', 'change': 'Change', 'bulletin change': 'Bulletin line', 'bulletin candidate': 'In the bulletin, not on your list', 'photo': 'Picture' };
  var FOUND = {
    'found word for word': { c: 'ok', t: 'Found word for word on the page', i: '<path d="m3.5 8.5 3 3 6-7"/>' },
    'numbers only': { c: 'amber', t: 'Only the numbers found on the page', i: '<path d="M4 6h8M4 10h8M6.5 3.5 5.5 12.5M10.5 3.5l-1 9"/>' },
    'not found': { c: 'warn', t: 'Not found on the page', i: '<path d="M8 3.5v5.5M8 12v.5"/>' },
    'not checked': { c: 'mute', t: 'Not checked against the page', i: '<circle cx="8" cy="8" r="4.5"/>' }
  };
  var STRENGTH = { record: 'public record', own: 'their own words', press: 'news report' };

  /* ==================================================================== the words of an answer
     The button's words come from the item's "answer_labels" and what each does from "answer_does" (both in the
     contract). The plain fallback below is only for an item that carries none. The foot bar counts each answer by a
     short word: the label's own word where one is known below, else the label itself, lower case. */
  var ANSWER_FALLBACK = { yes: 'Yes', no: 'No', edit: 'Edit' };
  var TALLY = { 'keep it on the map': 'kept', 'take it off': 'taken off', 'add this': 'to add', 'leave it out': 'left out',
    'you were right to leave it out': 'left out', 'add this after all': 'to add', 'right, leave it off': 'left off', 'put it back': 'to put back',
    'yes': 'yes', 'no': 'no', 'edit': 'edited', 'type the right value': 'with your value', 'approve': 'approved',
    'no, leave it': 'said no', 'no, leave it out': 'said no' };
  function answerText(item, answer) {
    var L = item.answer_labels && typeof item.answer_labels === 'object' ? item.answer_labels : {};
    var D = item.answer_does && typeof item.answer_does === 'object' ? item.answer_does : {};
    // ONE WORD FOR EVERY YES (the owner, 2026-12-22): "Approve", whatever an older copy of the data says
    var label = answer === 'yes' ? 'Approve' : String(L[answer] || ANSWER_FALLBACK[answer] || answer);
    var does = String(D[answer] || (answer === 'yes' && !item.answer_does ? item.on_yes || '' : ''));
    // the online copy lays an answer over the map at once (ui/data.js): it says so
    if (S.src === 'static') does = does.replace(/^The list takes the proposed value once we carry out your answers\.$/, 'It changes on the map right away.').replace(/^The list takes the value you type once we carry out your answers\.$/, 'The map shows what you type.');
    var low = label.toLowerCase();
    return { label: label, does: does, tally: TALLY[low] || low.replace(/^it /, '').replace(/,.*$/, '') };
  }

  /* -------------------------------------------------------------- small helpers */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* text for the page: escaped, the last two words held together (never one word alone on a last line), and never
     broken at a hyphen between letters. The pair is held only while it is short enough to fit the narrowest place
     text sits in (a fact's cell, at least 150 px), so a held pair never forces a word to be cut in two; a longer pair
     is left to the browser's own even wrapping (text-wrap: pretty). */
  var HOLD = 20;
  function T(s) {
    // a long code or address at the end (a path, a web address) is held to the word before it too: it is the one
    // thing that may break inside itself, and only where it would otherwise not fit
    var t = String(s == null ? '' : s).trim().replace(/(\S+)\s+(\S+)$/, function (m, a, b) { return a.length + b.length + 1 <= HOLD || (b.length > HOLD && /[\/._-]/.test(b) && a.length <= 12) ? a + '\u00a0' + b : a + ' ' + b; });
    return esc(t).replace(/(\S*\w-\w\S*)/g, function (w) { return w.length <= 30 ? '<span class="nb">' + w + '</span>' : w; });
  }
  /* a note's words with each web address printed as a short link: its site's name, opening in a new tab */
  var URL_RE = /https?:\/\/[^\s<>"]+/g;
  function TL(s) {
    var urls = [];
    var t = String(s == null ? '' : s).replace(URL_RE, function (u) {
      var tail = /[.,;:)\]]+$/.exec(u); tail = tail ? tail[0] : ''; if (tail) u = u.slice(0, -tail.length);
      urls.push(u); return '\u0001' + (urls.length - 1) + '\u0001' + tail;
    });
    return T(t).replace(/\u0001(\d+)\u0001/g, function (m, i) {
      var u = urls[+i], host = u.replace(/^https?:\/\//i, '').split(/[\/?#]/)[0].replace(/^www\./i, '');
      return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(host) + '<span class="sr"> (opens in a new tab)</span></a>';
    });
  }
  function str(v) { return v == null ? '' : String(v).trim(); }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function plural(n, one, many) { return n + '\u00a0' + (n === 1 ? one : (many || one + 's')); }
  function dmy(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? MONTHS[+m[2] - 1] + '\u00a0' + (+m[3]) + ', ' + m[1] : String(s || ''); }
  function dm(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? MONTHS[+m[2] - 1] + '\u00a0' + (+m[3]) : String(s || ''); }
  function clock(s) { var m = /(\d{1,2}):(\d{2})/.exec(String(s || '').split(/[ T]/)[1] || ''); if (!m) return ''; var h = +m[1]; return (h % 12 || 12) + ':' + m[2] + '\u00a0' + (h < 12 ? 'am' : 'pm'); }
  function when(s) { var c = clock(s); return dm(s) + (c ? ' at ' + c : ''); }
  function cid(key, item) { return 'it-' + String(key + '-' + item).replace(/[^A-Za-z0-9_-]/g, '-'); }
  function sweepName(e) { return e.sweep === 'daily' ? 'Daily sweep' : e.sweep === 'weekly' ? 'Weekly sweep' : e.sweep === 'review' ? (e.title || 'Everything that was not on your original list') : cap(e.sweep || 'Sweep'); }
  function isOK(e) { return /^SWEEP OK/i.test(String(e.result || '')); }
  function isFailed(e) { return /^SWEEP FAILED/i.test(String(e.result || '')); }
  function answered(it) { return !!(it.decision && it.decision.answer); }
  function mapLink(id) { return '../site/?sel=' + encodeURIComponent(id); }
  function mapTarget() { return LAYER ? ' target="_top"' : ''; }
  function safeURL(u) { return /^https?:\/\//i.test(String(u || '')) ? String(u) : ''; }
  function arr(a) { return Object.prototype.toString.call(a) === '[object Array]' ? a : []; }
  var ICON = {
    out: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5H3.5v9h9V10M9 3.5h3.5V7M12.5 3.5 7 9"/></svg>',
    chev: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>',
    arrow: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
    info: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M8 7.5V11M8 5v.5"/></svg>',
    warn: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5 14 13H2z"/><path d="M8 6.5v3M8 11.2v.3"/></svg>',
    x: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg>',
    pin: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14s4.5-4.2 4.5-7.5a4.5 4.5 0 0 0-9 0C3.5 9.8 8 14 8 14z"/><circle cx="8" cy="6.5" r="1.6"/></svg>',
    done: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>',
    park: '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11" rx="2.5"/><path d="M6.5 11.5v-7h2.2a2.1 2.1 0 0 1 0 4.2H6.5"/></svg>'
  };

  /* -------------------------------------------------------------- talking to the server */
  function getJSON(url) {
    return fetch(url, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) {
      return r.text().then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) { /* not JSON */ } return { ok: r.ok, status: r.status, j: j }; });
    });
  }
  function post(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) {
        return r.text().then(function (t) {
          var j = null; try { j = JSON.parse(t); } catch (e) { /* not JSON */ }
          if (r.ok && j && j.ok === true) return { ok: true, j: j };
          return { ok: false, why: (j && j.why) || 'The server did not take this. Please try again.' };
        });
      }, function () { return { ok: false, why: 'The server did not answer. Nothing was saved. Please try again.' }; });
  }
  function hasRuns(j) { return j && j.ok !== false && Object.prototype.toString.call(j.runs) === '[object Array]'; }
  function loadIndex() {
    function fromFiles(base, src, why) {
      return getJSON(base + (src === 'example' ? EX_INDEX : 'index.json')).then(function (b) { if (b.ok && hasRuns(b.j)) return { src: src, d: b.j }; throw { why: why }; },
        function () { throw { why: why }; });
    }
    if (EXAMPLE) return fromFiles('./example/', 'example', '');
    if (PUBLIC) return fromFiles('./data/', 'static', 'This copy of the approvals could not be read. Please try again in a moment.');   // the online copy: never the server's addresses
    return getJSON('/api/approve/index').then(function (a) {
      if (a.ok && hasRuns(a.j)) return { src: 'server', d: a.j };
      if (a.j && a.j.ok === false) throw { why: a.j.why || '' };      // the server answered, with its reason
      return fromFiles('./data/', 'static', '');                      // no server here: a static copy, if it was made with its files
    }, function () { return fromFiles('./data/', 'static', ''); });
  }
  function runURL(key) {
    if (S.src === 'server') return '/api/approve/run?key=' + encodeURIComponent(key);
    if (!KEY_RE.test(key)) return '';
    if (S.src === 'example' && EX_RUN && /\/weekly$/.test(key)) return './example/' + EX_RUN;
    return (S.src === 'example' ? './example/' : './data/') + 'run-' + key.replace('/', '-') + '.json';
  }
  function loadRun(key) {
    var u = runURL(key);
    if (!u) return Promise.reject({ why: 'This set is not in this copy.' });
    return getJSON(u).then(function (a) {
      if (a.ok && a.j && a.j.ok !== false && Object.prototype.toString.call(a.j.items) === '[object Array]') { S.runs[key] = a.j; delete S.runErr[key]; ingest(key, a.j); mergeEntry(a.j); return a.j; }
      throw { why: (a.j && a.j.why) || 'This set could not be read.' };
    }, function () { throw { why: 'The server did not answer. Please try again.' }; });
  }
  /* a run's entry as it now stands (from a run read or a decision's answer) goes into the index too */
  function mergeEntry(r) {
    if (!S.idx || !r || !r.key) return;
    S.idx.runs.forEach(function (e, i) {
      if (e.key !== r.key) return;
      var n = {}; for (var k in e) n[k] = e[k];
      for (var k2 in r) if (k2 !== 'items' && k2 !== 'ok' && k2 !== 'groups') n[k2] = r[k2];
      S.idx.runs[i] = n;
    });
  }

  /* -------------------------------------------------------------- state */
  var S = {
    src: '', idx: null, token: '', canWrite: false, canApply: false,
    runs: {}, runErr: {}, cur: {}, open: {}, opening: {}, runOpen: {},
    kind: (function () {
      var q = Q.get('kind'); if (/^(changes|bulletin|site|new)$/.test(q || '')) q = 'wait';
      if (/^[a-z]{1,20}$/.test(q || '')) return q;                      // checked against the data's tabs once read
      try { var s = sessionStorage.getItem('vdm-approve-kind'); if (/^(wait|daily|lot|log)$/.test(s || '')) return s; } catch (e) { /* this visit only */ }
      return 'wait';
    })(),
    busy: {}, err: {}, edit: {}, note: {}, rul: {}, exp: {}, fold: {}, ev: {}, desc: {}, lim: {},
    inView: null, pv: null, built: false, state: '', more: {},
    local: false, store: null, setKey: '', older: [], olderAsk: false, sheet: '', clearAsk: false, copied: 0,
    ask: null, batch: null,
    svc: false, code: '', gate: { msg: '', busy: false, down: false }, fail: {}, offer: { list: [], busy: false, saved: 0, why: '' },
    by: (function () { try { return sessionStorage.getItem('vdm-approve-by') === 'partner' ? 'partner' : 'owner'; } catch (e) { return 'owner'; } })()
  };
  var WHO = { owner: 'the owner', partner: 'the partner' };
  function entry(key) { var r = null; (S.idx ? S.idx.runs : []).forEach(function (e) { if (e.key === key) r = e; }); return r; }
  /* the entry of a set, or a plain stand-in for a proposal's weekly run that the index does not list */
  function entryOr(key) { return entry(key) || { key: key, sweep: /\/weekly$/.test(key) ? 'weekly' : /\/daily$/.test(key) ? 'daily' : 'review' }; }

  /* ---- THE ONE RECORD OF EACH ANSWER (tester's fault 1) ----
     uidOf names one stored decision: a review item "2026-12-21/daily/D-004" is the daily run's "D-004" (contract
     section 6), a proposal is its weekly run's item. LIVE[uid] = { decision, applied }, written by every read and every
     answer, newest last; every copy is drawn from it. */
  var LIVE = {};
  function uidOf(key, id) {
    var m = /^(\d{4}-\d{2}-\d{2}\/(?:daily|weekly))\/(.+)$/.exec(String(id));
    return key === 'review' && m ? m[1] + '|' + m[2] : key + '|' + id;
  }
  function note1(key, it) {
    if (!it || it.item == null) return;
    var u = uidOf(key, it.item), L = S.local ? LOCAL[u] : null;
    // an answer taken back on the service (answer "") is open again, whatever this copy was made with
    LIVE[u] = liveOf(key, it.item, L ? (L.answer ? localDec(L, u) : NONE()) : it.decision || {}, !!it.applied);
  }
  function NONE() { return { answer: '', value: '', note: '', by: '', when: '' }; }
  /* parked or answered: the newer of the two stands (contract section 10) */
  function liveOf(key, item, dec, applied) {
    var P = S.local && !applied ? xRec('park', key, item) : null, L = LOCAL[uidOf(key, item)];
    if (P && dec.answer && !(atOf(P) > atOf(L && L.answer ? L : dec))) P = null;
    return { decision: P ? NONE() : dec, applied: applied, parked: P };
  }
  /* after an answer, a park or their undo: this one line again from what is stored */
  function relive(key, item) { var u = uidOf(key, item), L = LOCAL[u]; var d = (LIVE[u] || {}).decision; LIVE[u] = liveOf(key, item, L && L.answer ? localDec(L, u) : d && d.answer && !d.local ? d : NONE(), false); }

  /* ---- A NOTE OF ITS OWN, AND THE PARKING LOT (contract section 10; the partner's notes, 2026-12-22) ----
     Both are kept beside the project's own answer, as items of their own: "note.<item>" and "park.<item>", answer "yes",
     the words in "note". Taken back: the same item with an empty answer. They are never counted as answers. */
  function xOf(item) { var m = /^(note|park)\.(.+)$/.exec(String(item)); return m ? { w: m[1], item: m[2] } : null; }
  function xUid(w, key, item) { var pk = printKey(key, item); return uidOf(pk.key, w + '.' + pk.item); }
  function xRec(w, key, item) { var L = LOCAL[xUid(w, key, item)]; return L && L.answer === 'yes' ? L : null; }
  function xSave(w, key, item, answer, note) { var pk = printKey(key, item); return ansSave(pk.key, w + '.' + pk.item, answer, '', note); }
  /* when it was stored, as one sortable text (a browser's older answers carry only the minute, in local time) */
  function atOf(L) { if (L.at) return String(L.at); var d = new Date(String(L.when || '').replace(' ', 'T')); return isNaN(d.getTime()) ? '' : d.toISOString(); }
  function takesRec(it, L, x) { var A = arr(it.answers); return x ? (x.w === 'park' ? A.indexOf('yes') >= 0 : A.length > 0) : A.indexOf(L.answer) >= 0; }
  /* THE WORDS OF A NOTE are private: the service says only that there is one. They are kept in the browser that wrote
     them (MINE) and shown there while the stored note is still that one; elsewhere "A note is saved". DRAFT holds what is
     typed and not saved yet, so closing or reloading the page loses nothing. */
  var MINE_K = 'vdm-approve-mynotes', DRAFT_K = 'vdm-approve-drafts', MINE = boxGet(MINE_K), DRAFT = boxGet(DRAFT_K);
  function boxGet(k) { try { var o = JSON.parse(window.localStorage.getItem(k) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function boxSet(k, o) { try { if (Object.keys(o).length) window.localStorage.setItem(k, JSON.stringify(o)); else window.localStorage.removeItem(k); } catch (e) { /* for this visit only */ } }
  function mineKeep(u, v, at) { if (v) MINE[u] = { v: v, at: at }; else delete MINE[u]; boxSet(MINE_K, MINE); }
  function wordsOf(L, u) { if (!L) return ''; if (L.note) return L.note; var m = MINE[u]; return m && m.at === L.at ? str(m.v) : ''; }
  function draftKeep(u, v) { if (!PUBLIC) return; if (str(v)) DRAFT[u] = v; else delete DRAFT[u]; boxSet(DRAFT_K, DRAFT); }
  function draftDrop(u) { delete S.note[u]; draftKeep(u, ''); }
  /* the box for a card's note: what is typed in it now, tidied */
  function typed(u) { var n = S.note[u]; return n && n.open ? n.v.replace(/\s+/g, ' ').trim() : ''; }
  /* WHAT CAN BE PARKED: a project new to the partner's list, found by a sweep or added by us; never one of the partner's own */
  function canPark(e, it) { return S.local && !!it && !it.applied && !e.applied && /^(candidate|bulletin candidate|listed)$/.test(it.kind) && arr(it.answers).indexOf('yes') >= 0; }

  /* parked, or an added one taken off: the map does not show it, so its card has no "See it on the map" */
  function offMap(it) { return !!S.local && (!!it.parked || it.kind === 'listed' && !!it.decision && it.decision.answer === 'no'); }

  /* ---- THE ONLINE COPY'S ANSWERS, KEPT IN THIS BROWSER (brief approve-3, part 1) ----
     LOCAL[uid] = { answer, value, note, when, key, item, title, field, label }: the one stored decision, written to
     localStorage under one key per page set ("vdm-approve-answers|" + the index's "made", or its date and the list's
     as_of). key and item are the data's own, sent back in the text; title, field and label let an earlier set's answers
     be shown even when this set no longer holds them. When storage is blocked they live for this visit only. */
  var LOCAL = {}, STORE_P = 'vdm-approve-answers|';
  function localDec(L, u) { var w = wordsOf(L, u); return { answer: L.answer, value: L.value || '', note: w, noted: !w && !!L.noted, by: '', when: L.when || '', local: true }; }
  function storeOpen(idx) {
    S.setKey = STORE_P + (str(idx.made) || (str(idx.date) || '') + '/' + str(idx.list && idx.list.as_of));
    S.store = null; S.older = []; LOCAL = {};
    try {
      var ls = window.localStorage, probe = STORE_P + 'probe';
      ls.setItem(probe, '1'); ls.removeItem(probe); S.store = ls;
      var raw = ls.getItem(S.setKey), j = raw ? JSON.parse(raw) : null;
      if (j && typeof j === 'object') Object.keys(j).forEach(function (u) { var v = j[u]; if (v && /^(yes|no|edit)$/.test(v.answer)) LOCAL[u] = v; });
      for (var i = 0; i < ls.length; i++) {
        var k = ls.key(i); if (!k || k.indexOf(STORE_P) !== 0 || k === S.setKey || k === probe) continue;
        var o = null; try { o = JSON.parse(ls.getItem(k)); } catch (e) { /* not ours to read */ }
        if (o && typeof o === 'object' && Object.keys(o).length) S.older.push(k);
      }
    } catch (e) { S.store = null; }
  }
  function storeSave() {
    if (!S.store || S.svc) return;                     // with the service, LOCAL is the service's record, never stored here
    try { if (Object.keys(LOCAL).length) S.store.setItem(S.setKey, JSON.stringify(LOCAL)); else S.store.removeItem(S.setKey); }
    catch (e) { S.store = null; bars(); }
  }
  function olderAnswers() {
    var all = [];
    S.older.forEach(function (k) { var o = null; try { o = JSON.parse(S.store.getItem(k)); } catch (e) { /* skip */ } if (o) Object.keys(o).forEach(function (u) { all.push({ uid: u, L: o[u] }); }); });
    return all;
  }
  /* CARRY-OVER (the lead, 2026-12-22): an answer stored for an earlier page set whose key and item are still in this
     set and still take that answer (not applied) counts here as if given here, with its own time; it is moved into
     this set's store. Only what is gone, no longer takes that answer or is applied stays behind "an earlier version". */
  function carryOver() {
    if (!S.local || S.svc || !S.store || !S.older.length) return 0;
    var moved = 0, keep = [];
    S.older.forEach(function (k) {
      var o = null; try { o = JSON.parse(S.store.getItem(k)); } catch (e) { /* not readable: left alone */ }
      if (!o || typeof o !== 'object') { keep.push(k); return; }
      Object.keys(o).forEach(function (u) {
        var L = o[u]; if (!L || !/^(yes|no|edit)$/.test(L.answer)) return;
        var key = L.key || u.split('|')[0], item = L.item || u.split('|').slice(1).join('|');
        var x = xOf(item), it = findItem(key, x ? x.item : item), nu = uidOf(key, item);
        if (!it || it.applied || !takesRec(it, L, x)) return;
        if (!LOCAL[nu]) { LOCAL[nu] = L; moved++; }
        delete o[u];                                     // carried, or already answered here: nothing left behind
      });
      try { if (Object.keys(o).length) { S.store.setItem(k, JSON.stringify(o)); keep.push(k); } else S.store.removeItem(k); } catch (e) { keep.push(k); }
    });
    S.older = keep;
    if (moved) { storeSave(); Object.keys(S.runs).forEach(function (k) { ingest(k, S.runs[k]); }); }
    return moved;
  }
  function olderClear() { S.older.forEach(function (k) { try { S.store.removeItem(k); } catch (e) { /* gone */ } }); S.older = []; S.olderAsk = false; }

  /* ---- THE ANSWERS: EVERY READ AND WRITE OF AN ANSWER ON THE ONLINE COPY GOES THROUGH THESE THREE ----
     ansLoad() reads them all, ansSave() keeps one, ansUndo() takes one back. Two backings: this browser's store (no
     service set: LOCAL, written to localStorage) and the answers service (window.VDM_ANSWERS_URL: GET and POST
     <base>/answers, backend/CONTRACT.md; LOCAL is then the service's record, newest per key and item, never stored
     here). The code travels only in the Authorization header; it is kept in this browser until Lock. */
  function stamp(d) { var p = function (x) { return (x < 10 ? '0' : '') + x; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  function localWhen(s) { var d = new Date(String(s || '')); return isNaN(d.getTime()) ? '' : stamp(d); }
  function svcCall(method, path, body, code) {
    var ctl = typeof AbortController === 'function' ? new AbortController() : null, tm = ctl ? setTimeout(function () { ctl.abort(); }, 15000) : 0;
    var h = {}; if (code || S.code) h.Authorization = 'Bearer ' + (code || S.code); if (body) h['Content-Type'] = 'application/json';
    var o = { method: method, headers: h, cache: 'no-store', credentials: 'omit', mode: 'cors', referrerPolicy: 'no-referrer' };
    if (body) o.body = JSON.stringify(body); if (ctl) o.signal = ctl.signal;
    return fetch(SVC + path, o).then(function (r) {
      return r.text().then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) { /* not JSON */ } return { ok: r.ok && !!j && j.ok === true, status: r.status, j: j }; });
    }, function () { return { ok: false, status: 0, j: null }; }).then(function (x) { clearTimeout(tm); return x; });
  }
  /* one plain sentence for each refusal */
  var SVC_DOWN = 'The service cannot answer just now. Please try again in a few minutes.';
  function svcWhy(r, at) {
    if (r.status === 401) return at === 'gate' ? 'That code is not right. Try again.' : 'The access code is no longer right. Press Lock and enter it again.';
    if (r.status === 429) return S.code || at === 'gate' ? 'Too many wrong tries. Please wait 15 minutes, then try again.' : 'Too many answers at once. Please wait 15 minutes, then try again.';
    if (r.status === 400) return str(r.j && r.j.why) || 'The service did not take this answer.';
    return SVC_DOWN;
  }
  function ansLoad() {
    if (!S.svc) return Promise.resolve({ ok: true });
    return svcCall('GET', '/answers').then(function (r) {
      if (!r.ok || !arr(r.j.answers)) return { ok: false, status: r.status, why: svcWhy(r, 'load') };
      var n = {};
      r.j.answers.forEach(function (a) {
        if (!a || typeof a.key !== 'string' || a.item == null) return;
        var u = uidOf(a.key, String(a.item)), at = str(a.when);
        if (n[u] && n[u].at > at) return;                // the newest for a key and item counts
        n[u] = { answer: /^(yes|no|edit)$/.test(a.answer) ? a.answer : '', value: str(a.value), note: str(a.note), noted: !!(a.noted || str(a.note)), when: localWhen(at), at: at, key: a.key, item: String(a.item) };
      });
      LOCAL = n;
      Object.keys(S.runs).forEach(function (k) { ingest(k, S.runs[k]); });
      return { ok: true };
    });
  }
  /* this browser's backing, at once (no wait: the page works exactly as before the service) */
  function ansKeep(key, item, answer, value, note) {
    var uid = uidOf(key, item), x = xOf(item), it = findItem(key, x ? x.item : item), pk = printKey(key, item);
    if (answer) LOCAL[uid] = { answer: answer, value: value, note: note, when: stamp(new Date()), at: new Date().toISOString(), key: pk.key, item: pk.item, title: str(it && it.title), field: str(it && it.field),
      label: x ? (x.w === 'park' ? 'Parking lot' : 'A note') : str(((it && it.answer_labels) || {})[answer]) || answerText(it || {}, answer).label };
    else delete LOCAL[uid];
    storeSave();
    return { ok: true };
  }
  function ansSave(key, item, answer, value, note) {
    if (!S.svc) return Promise.resolve(ansKeep(key, item, answer, value, note));
    var uid = uidOf(key, item), pk = printKey(key, item);
    var body = { key: pk.key, item: pk.item, answer: answer, value: answer === 'edit' ? value : '', note: answer ? note : '' };
    return svcCall('POST', '/answers', body).then(function (r) {
      if (!r.ok) return { ok: false, status: r.status, why: svcWhy(r, 'save') };
      var a = r.j.answer && typeof r.j.answer === 'object' ? r.j.answer : body, at = str(a.when) || new Date().toISOString();
      LOCAL[uid] = { answer: /^(yes|no|edit)$/.test(a.answer) ? a.answer : '', value: str(a.value), note: str(a.note), noted: !!str(a.note), when: localWhen(at), at: at, key: pk.key, item: pk.item };
      mineKeep(uid, str(a.note), at);
      return { ok: true };
    });
  }
  function ansUndo(key, item) { return ansSave(key, item, '', '', ''); }

  /* THE CODE: asked once, checked with POST /check, kept in this browser (localStorage) until Lock */
  function codeGet() { try { return window.localStorage.getItem(CODE_K) || ''; } catch (e) { return ''; } }
  function codeKeep(c) { try { window.localStorage.setItem(CODE_K, c); } catch (e) { /* kept for this visit only */ } }
  function codeForget() { try { window.localStorage.removeItem(CODE_K); } catch (e) { /* nothing kept */ } }
  /* after the data is read: the code kept, else the box; then the answers */
  function svcOpen() {
    /* no code needed (the owner, 2026-12-22: five clicks on the logo is enough): asked without one first; the box shows
       only if the service still wants a code */
    S.code = '';
    return ansLoad().then(function (r) {
      if (r.ok || r.status !== 401) return r;
      S.code = codeGet(); return S.code ? ansLoad() : { ok: false, status: 0, ask: true };
    }).then(function (r) {
      if (r.ask) { S.gate = { msg: '', busy: false, down: false }; build('gate'); return; }
      if (r.ok) { offerFind(); build(''); return; }
      if (r.status === 401) { codeForget(); S.code = ''; S.gate = { msg: 'The access code has changed. Enter the new one.', busy: false, down: false }; }
      else S.gate = { msg: r.why, busy: false, down: true };
      build('gate');
    });
  }
  function gateTry(code) {
    if (S.gate.busy) return;
    code = String(code || '').trim();
    if (!code) { S.gate.msg = 'Type the code first.'; gateDraw(true); return; }
    S.gate = { msg: '', busy: true, down: false }; gateDraw();
    svcCall('POST', '/check', null, code).then(function (r) {
      if (!r.ok) { S.gate = { msg: svcWhy(r, 'gate'), busy: false, down: false }; gateDraw(true); return; }
      S.code = code; codeKeep(code);
      return ansLoad().then(function (a) {
        if (!a.ok) { S.gate = { msg: a.why, busy: false, down: false }; gateDraw(true); return; }
        offerFind(); S.gate.busy = false; build('');
      });
    });
  }
  function lock() {
    codeForget(); S.code = ''; LOCAL = {}; S.batch = null; S.fail = {}; S.err = {}; S.busy = {};
    Object.keys(S.runs).forEach(function (k) { ingest(k, S.runs[k]); });
    S.gate = { msg: '', busy: false, down: false };
    build('gate');
  }
  function gateDraw(focus) {
    var G = S.gate, h = '<section class="gate" aria-labelledby="gate-h"><h2 id="gate-h">Enter the access code</h2>';
    if (G.down) h += '<p class="gate-m is-err" role="alert">' + T(G.msg) + '</p><button type="button" class="btn ok" data-act="gate-again">Try again</button>';
    else h += '<p class="gate-l">' + T('It opens your list. This browser keeps it until you press Lock.') + '</p>' +
      '<form class="gate-f" id="gate-f" novalidate><label class="sr" for="gate-c">Access code</label>' +
      '<input id="gate-c" name="code" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"' + (G.busy ? ' disabled' : '') + (G.msg ? ' aria-describedby="gate-m" aria-invalid="true"' : '') + '>' +
      '<button type="submit" class="btn ok"' + (G.busy ? ' disabled' : '') + '>' + (G.busy ? 'Checking...' : 'Open') + '</button></form>' +
      '<p class="gate-m' + (G.msg ? ' is-err' : '') + '" id="gate-m" role="alert">' + (G.msg ? T(G.msg) : '') + '</p>';
    $('list').innerHTML = h + '</section>';
    var f = focus !== false && $('gate-c'); if (f && !f.disabled && (focus || !('ontouchstart' in window))) { try { f.focus({ preventScroll: true }); } catch (x) { f.focus(); } }
  }
  /* the small Lock in the header, with the service on and the code given */
  function lockDraw() {
    var hr = document.querySelector('.hr'); if (!hr) return;
    var b = $('lock'), on = S.svc && !!S.code && S.state === '';
    if (!on) { if (b) b.parentNode.removeChild(b); return; }
    if (b) return;
    b = document.createElement('button'); b.type = 'button'; b.className = 'lock'; b.id = 'lock'; b.setAttribute('data-act', 'lock');
    b.innerHTML = '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5"/><path d="M5.5 7V5.2a2.5 2.5 0 0 1 5 0V7"/></svg><span>Lock</span>';
    b.setAttribute('aria-label', 'Lock: this browser forgets the access code');
    hr.insertBefore(b, hr.firstChild);
    hdrFit();
  }

  /* EARLIER ANSWERS ON THIS BROWSER (kept before the service, or by a page set before this one): offered once, in one
     line with one button; never dropped and never sent without that press. Only those whose line is still here, still
     takes that answer and has no answer on the service are offered; one the service already holds word for word is
     simply tidied away; the rest stay where they are. */
  var DEV = [];
  function devCollect() {
    DEV = [];
    if (!S.store) return;
    [S.setKey].concat(S.older).forEach(function (sk) {
      var o = null; try { o = JSON.parse(S.store.getItem(sk) || 'null'); } catch (e) { /* not ours to read */ }
      if (o && typeof o === 'object') Object.keys(o).forEach(function (u) { var L = o[u]; if (L && /^(yes|no|edit)$/.test(L.answer)) DEV.push({ sk: sk, u: u, L: L }); });
    });
  }
  function devRemove(sk, u) {
    try { var o = JSON.parse(S.store.getItem(sk) || 'null'); if (!o) return; delete o[u]; if (Object.keys(o).length) S.store.setItem(sk, JSON.stringify(o)); else S.store.removeItem(sk); } catch (e) { /* left as it was */ }
  }
  function offerFind() {
    var list = [];
    DEV.forEach(function (d) {
      var L = d.L, key = L.key || d.u.split('|')[0], item = L.item || d.u.split('|').slice(1).join('|');
      var x = xOf(item), it = findItem(key, x ? x.item : item), S1 = LOCAL[uidOf(key, item)];
      if (!it || it.applied || !takesRec(it, L, x) || x && x.w === 'park' && answered(it)) return;
      if (S1 && S1.answer) { if (S1.answer === L.answer && (S1.value || '') === (L.value || '')) devRemove(d.sk, d.u); return; }
      list.push({ sk: d.sk, u: d.u, key: key, item: item, L: L });
    });
    S.offer = { list: list, busy: false, saved: 0, why: '' };
  }
  function offerSave() {
    var O = S.offer; if (O.busy || !O.list.length) return;
    O.busy = true; O.why = ''; footDraw();
    var left = [], saved = 0;
    O.list.reduce(function (p, d) {
      return p.then(function () {
        return ansSave(d.key, d.item, d.L.answer, d.L.answer === 'edit' ? str(d.L.value) : '', str(d.L.note).slice(0, MAXL)).then(function (r) {
          if (r.ok) { saved++; devRemove(d.sk, d.u); } else { left.push(d); O.why = r.why; }
        });
      });
    }, Promise.resolve()).then(function () {
      S.offer = { list: left, busy: false, saved: saved, why: left.length ? O.why : '' };
      Object.keys(S.runs).forEach(function (k) { ingest(k, S.runs[k]); });
      listKeep(function () { listDraw(); }); afterChange();
      var f = $('foot').querySelector('[data-act="offer-save"]'); if (f) { try { f.focus({ preventScroll: true }); } catch (x) { f.focus(); } }
    });
  }
  /* THE WAIT SENTENCE (pending.json, backend/CONTRACT.md): why a yes cannot show on the map yet, by its Approve */
  var PENDING = null;
  function loadPending() {
    if (S.src !== 'static') return Promise.resolve();
    return getJSON('./data/pending.json').then(function (a) {
      var j = a.ok && a.j; PENDING = j && j.changes && typeof j.changes === 'object' && (!str(j.made) || !str(S.idx.made) || str(j.made) === str(S.idx.made)) ? j.changes : null;
    }, function () { PENDING = null; });
  }
  function waitOf(key, item) {
    if (!PENDING) return '';
    var pk = printKey(key, item), c = PENDING[pk.key + '|' + pk.item] || PENDING[key + '|' + item];
    return c && c.yes && typeof c.yes.wait === 'string' ? str(c.yes.wait) : '';
  }
  function ingest(key, run) {
    arr(run.items).forEach(function (it) {
      note1(key, it);
      arr(it.proposals).forEach(function (p) { if (p && p.key) note1(p.key, p); });
    });
  }
  /* an item as it now stands: its own words, with the answer from the one record */
  function cur(key, it) {
    if (!it) return it;
    var L = LIVE[uidOf(key, it.item)]; if (!L) return it;
    var n = {}; for (var k in it) n[k] = it[k];
    n.decision = L.decision; if (L.applied) n.applied = true; if (L.parked) n.parked = L.parked;
    return n;
  }
  function findItem(key, id) {
    var run = S.runs[key], r = null; (run ? run.items : []).forEach(function (it) { if (it.item === id) r = it; });
    if (!r) Object.keys(S.runs).forEach(function (k) { S.runs[k].items.forEach(function (it) { arr(it.proposals).forEach(function (p) { if (p.key === key && p.item === id) r = p; }); }); });
    return cur(key, r);
  }
  /* a proposal on one of your projects: the weekly run's own copy when it has been read, with the one record's answer */
  function liveProp(p) { var run = S.runs[p.key], r = null; (run ? run.items : []).forEach(function (it) { if (it.item === p.item) r = it; }); return cur(p.key, r || p); }
  function canAct(e) { return (S.local || S.canWrite && !!S.token) && e && !e.applied && !isFailed(e); }
  /* answers can be given here: on the server, or kept in this browser on the online copy */
  function writable() { return S.canWrite || S.local; }

  /* ---- THE ONE RULE FOR "STILL OPEN" (tester's faults 2, 3 and 7) ----
     a thing takes an answer when it is not applied, not in a read-only group and has answers to give (in a copy that
     can only be read: the answers its labels name); it is open while it takes one and has none. */
  function takes(e, it, g) {
    if (!it || (e && e.applied) || it.applied || (g && g.read_only)) return false;
    if (arr(it.answers).length) return true;
    return !writable() && !!it.answer_labels && Object.keys(it.answer_labels).length > 0;
  }
  function isOpen(e, it, g) { return takes(e, it, g) && !answered(it) && !it.parked; }
  var OPEN_W = function () { return writable() ? 'to answer' : 'open'; };
  function setIndex(r) {
    S.src = r.src; S.idx = r.d;
    S.token = r.src === 'server' && typeof r.d.token === 'string' ? r.d.token : '';
    S.canWrite = r.src === 'server' && r.d.can_write === true && !!S.token;
    S.canApply = S.canWrite && r.d.can_apply === true;
    // the online copy: answers kept in this browser and sent as a message (never with a server, never without the flag)
    var was = S.local;
    S.local = PUBLIC && r.src === 'static' && r.d.answers_by_message === true && r.d.can_write !== true;
    S.svc = S.local && !!SVC;
    if (S.local && (!was || S.setKey !== STORE_P + (str(r.d.made) || (str(r.d.date) || '') + '/' + str(r.d.list && r.d.list.as_of)))) {
      storeOpen(r.d);
      // with the service, what this browser kept is only offered (devCollect); the record is the service's
      if (S.svc) { devCollect(); LOCAL = {}; }
      Object.keys(DRAFT).forEach(function (u) { if (!S.note[u]) S.note[u] = { open: true, v: str(DRAFT[u]) }; });
    }
  }
  /* the sets read at once: the review set, the newest run of each sweep, and if that one did not finish, the one
     before it too. With a review set, the daily candidates are read there (the same items), not again. */
  function firstKeys() {
    var seen = {}, keys = [], rev = hasReview();
    (S.idx.runs || []).forEach(function (e) {
      var s = e.sweep || '?';
      if (rev && s === 'daily') return;
      if (seen[s] === 'done') return;
      keys.push(e.key);
      seen[s] = isFailed(e) && !seen[s] ? 'again' : 'done';
    });
    return keys;
  }
  function open(e, it) { return isOpen(e, it, null); }
  /* the runs a tab shows: the ones read at once and the older ones opened */
  function shownRuns() { return (S.idx ? S.idx.runs : []).filter(function (e) { return (S.cur[e.key] || S.open[e.key]) && S.runs[e.key]; }); }
  /* every thing of a tab that can take an answer or be counted, with its place: the items and, on a project, its
     proposals (each once, by its uid); `pj` names the project it sits on. An applied run's items are not counted. */
  function tabItems(kind) {
    var out = [], seen = {};
    function add(key, e, it, g, pl, pj, prop) { var u = uidOf(key, it.item); if (seen[u]) return; seen[u] = true; out.push({ key: key, e: e, it: it, g: g, pl: pl, pj: pj, uid: u, prop: !!prop }); }
    if (cats()) {
      var rv = reviewEntry(), run = S.runs[rv.key];
      var inTab = {}, inMore = {}, C = catOf(kind);
      if (C && C.maybes) arr(C.maybes.groups).forEach(function (g) { inMore[g] = true; });
      if (C) arr(C.groups).concat(C.maybes ? arr(C.maybes.groups) : []).forEach(function (g) { inTab[g] = true; });
      run.items.forEach(function (raw) {
        if (!inTab[raw.group]) return;                                       // the split comes from "categories", matched by heading
        var it = cur(rv.key, raw), pl = { category: kind, more: !!inMore[raw.group] };
        add(rv.key, rv, it, groupFor(rv.key, it), pl, raw.item);
        if (it.parked) return;                                               // its changes wait with it
        arr(raw.proposals).forEach(function (p) { var lp = liveProp(p); add(p.key, entryOr(p.key), lp, groupFor(p.key, lp), pl, raw.item, true); });
      });
      return out;
    }
    shownRuns().forEach(function (e) {
      if (e.applied) return;
      S.runs[e.key].items.forEach(function (raw) { var it = cur(e.key, raw), pl = placeOf(e, it.group, it); if (pl.category === kind) add(e.key, e, it, groupFor(e.key, it), pl, it.project_id || it.item); });
    });
    return out;
  }
  function openList(kind, more) { return tabItems(kind).filter(function (x) { return !!x.pl.more === !!more && isOpen(x.e, x.it, x.g); }); }
  function waitingIn(kind, more) { return openList(kind, more).length; }
  function countIn(kind, more) { return tabItems(kind).filter(function (x) { return !!x.pl.more === !!more && !x.prop; }).length; }
  /* everything still open, for the map's menu button, by the same rule: each stored decision once; a run not read
     yet adds its own "waiting" (a daily run is read inside the review set, so it is not added twice) */
  function totalWaiting() {
    if (!S.idx) return 0;
    var rev = hasReview(), seen = {}, n = 0;
    Object.keys(S.runs).forEach(function (k) {
      var e = entryOr(k), run = S.runs[k];
      if (e.applied || isFailed(e)) return;
      run.items.forEach(function (raw) {
        var it = cur(k, raw), u = uidOf(k, it.item);
        if (!seen[u]) { seen[u] = true; if (isOpen(e, it, groupFor(k, it))) n++; }
        arr(raw.proposals).forEach(function (p) { var lp = liveProp(p), up = uidOf(p.key, lp.item); if (!seen[up]) { seen[up] = true; if (isOpen(entryOr(p.key), lp, groupFor(p.key, lp))) n++; } });
      });
    });
    S.idx.runs.forEach(function (e) { if (!S.runs[e.key] && !e.applied && !isFailed(e) && !(rev && e.sweep === 'daily')) n += Math.max(0, +e.waiting || 0); });
    return n;
  }
  /* THE ONE TOTAL (contract section 9): what waits for an approval, each thing once, by tab; the closed lines' ones are
     not in it. Worked out from the one record by the same rule as every other count, so it moves with each answer; at
     load it is the index's waiting_total and waiting_by (checked against the real data and the online export). */
  function countedKinds() { return kindList().filter(function (k) { return !k.view; }); }   // the daily sweep shows the same cards again
  function waitSplit() { return countedKinds().map(function (k) { return { k: k.k, w: k.in, n: waitingIn(k.k, false) }; }); }
  function oneTotal() { return cats() ? waitSplit().reduce(function (s, x) { return s + x.n; }, 0) : totalWaiting(); }
  /* THE ONE COUNT PANEL (the owner, 2026-12-22: "a cool way to present the number of waiting for my approval"): the big
     number is everything still waiting, and ONE bar in a part per tab, each sized by its share, with its own number and
     name; a part is a button that opens its tab. Each part fills with green as its answers are given. The parts always
     add up to the big number (the one rule; at load the index's waiting_total and waiting_by). Drawn once, then moved in
     place, so the fill slides and the big number counts down (a plain change under reduced motion). */
  function tabNums(k) {
    var d = 0, o = 0;
    tabItems(k).forEach(function (x) { if (x.pl.more) return; if (isOpen(x.e, x.it, x.g)) o++; else if (answered(x.it) && !x.it.applied && takes(x.e, x.it, x.g)) d++; });
    return { d: d, o: o };
  }
  var CNT = { shown: null, raf: 0 };
  function totalDraw() {
    var el = $('count'), sr = $('total'); if (!el) return;
    if (!S.idx || S.state || !cats()) { el.hidden = true; if (sr) sr.hidden = true; return; }
    var d = 0, total = 0, who = writable() ? 'your approval' : 'an approval';
    countedKinds().forEach(function (k) { var n = tabNums(k.k); d += n.d; total += n.o; });
    var all = d + total;
    if (!el.firstChild) {
      el.innerHTML = '<div class="cnt-n"><b class="cnt-b num" id="cnt-b" aria-hidden="true"></b><span class="cnt-l" id="cnt-l"></span></div>' +
        '<div class="cnt-bar"><span class="cb-tr"><span class="cb-f"></span></span></div>' +
        '<div class="cnt-ft"><span class="cnt-d" id="cnt-d"></span><div class="cnt-ann" id="cnt-ann" hidden></div><button type="button" class="all-b" id="all-b" data-act="all" hidden>Approve all</button></div>';
    }
    annDraw();
    var ab = $('all-b'), an = S.local && /^(wait|daily)$/.test(S.kind) ? allList(S.kind).yes.length : 0;
    ab.hidden = an < 2; ab.disabled = !!(S.batch && S.batch.run); ab.setAttribute('aria-label', 'Approve all in ' + (kindOf(S.kind) || {}).label);
    el.querySelector('.cb-f').style.width = (all ? Math.round(d / all * 1000) / 10 : 100) + '%';
    $('cnt-d').innerHTML = d ? T(d + ' of ' + all + ' answered') : '';
    $('cnt-l').textContent = total ? 'waiting for ' + who : 'Nothing is waiting for ' + who;
    countTo(total);
    el.classList.toggle('is-0', !total);
    el.hidden = false;
    if (sr) { sr.hidden = false; sr.textContent = total + ' waiting for ' + who + ', ' + d + ' answered.'; }
  }
  /* the big number: counts to its new value in about a third of a second */
  function countTo(n) {
    var b = $('cnt-b'); if (!b) return;
    cancelAnimationFrame(CNT.raf);
    var from = CNT.shown;
    CNT.shown = n;
    if (from === null || from === n || RM.matches || PICTURE || Math.abs(from - n) > 40) { b.textContent = n; return; }
    var t0 = performance.now(), dur = 360;
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      b.textContent = Math.round(from + (n - from) * e);
      if (k < 1) CNT.raf = requestAnimationFrame(step);
    })(t0);
  }
  /* AT MOST ONE ANNOUNCEMENT: news from the newest morning's sweep, when it ran today or yesterday ("This morning's
     sweep found 2 projects"); pressing it opens the Daily sweep tab at that morning. Otherwise nothing. */
  function newsLine() {
    var C = catOf('daily'), rv = reviewEntry(), run = rv && S.runs[rv.key]; if (!C || !run) return null;
    var g = str(arr(C.groups)[0]); if (!g) return null;
    var m = /(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2}), (\d{4})/.exec(g); if (!m) return null;
    var day = new Date(+m[3], FULLM.indexOf(m[1]), +m[2]), today = new Date(); today.setHours(0, 0, 0, 0);
    var ago = Math.round((today - day) / 864e5); if (ago < 0 || ago > 1) return null;
    var n = run.items.filter(function (it) { return it.group === g; }).length; if (!n) return null;
    return { text: (ago ? 'Yesterday\u2019s sweep found ' : 'This morning\u2019s sweep found ') + plural(n, 'project'), group: g };
  }
  function goNews(g) {
    if (S.kind !== 'daily') setKind('daily');
    var h = Array.prototype.filter.call(document.querySelectorAll('.grp h3'), function (x) { return x.textContent.replace(/\u00a0/g, ' ') === g; })[0];
    var sec = h && h.closest('.grp'); if (!sec) return;
    sec.setAttribute('tabindex', '-1');
    var y = sec.getBoundingClientRect().top + window.pageYOffset - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 96);
    window.scrollTo({ top: y, behavior: RM.matches ? 'auto' : 'smooth' });
    try { sec.focus({ preventScroll: true }); } catch (x) { /* old browsers */ }
  }

  /* -------------------------------------------------------------- start */
  if (LAYER) HTML.classList.add('is-layer');
  var waitT = 0;
  function start() {
    $('wait').hidden = true; clearTimeout(waitT);
    kindsDraw();
    waitT = setTimeout(function () { if (!S.built) $('wait').hidden = false; }, 500);
    loadIndex().then(function (r) {
      setIndex(r);
      S.cur = {}; firstKeys().forEach(function (k) { S.cur[k] = true; });
      return Promise.all(Object.keys(S.cur).map(function (k) { return loadRun(k).catch(function (e) { S.runErr[k] = (e && e.why) || 'This set could not be read.'; }); }).concat([loadPending()]));
    }).then(function () { if (S.svc) return svcOpen(); carryOver(); build(''); }, function (e) { build('down', e && e.why); });
  }

  function build(state, why) {
    clearTimeout(waitT); $('wait').hidden = true;
    S.built = true;
    bars();
    var main = $('main');
    main.hidden = false;
    if (state === 'down' || !S.idx) { S.state = 'down'; downDraw(why); }
    else if (state === 'gate') { S.state = 'gate'; kindsDraw(); gateDraw(); }
    else if (!S.idx.runs.length) { S.state = 'empty'; emptyDraw(); }
    else { S.state = ''; kindFix(); kindsDraw(); topDraw(); listDraw(); }
    batchBack(); whoDraw(); totalDraw(); lockDraw(); batchLine();
    main.setAttribute('aria-busy', 'false');
    HTML.classList.remove('is-load');
    HTML.setAttribute('data-ready', '1');
    pickView(); footDraw();
    entranceStart();
    requestAnimationFrame(function () { requestAnimationFrame(function () { HTML.classList.add('is-live'); }); });
    tell({ vdmApprove: 'ready' });
    postCount();
  }
  /* the tab asked for must be one the data lists; the list of tabs is kept for the next visit's first moment */
  function kindFix() {
    var L = kindList();
    if (!L.some(function (k) { return k.k === S.kind; })) S.kind = L[0] ? L[0].k : 'wait';
    try { sessionStorage.setItem('vdm-approve-tabs', JSON.stringify(L.map(function (k) { return k.k; }))); } catch (e) { /* this visit only */ }
  }
  function bars() {
    var tb = $('testbar');
    if (EXAMPLE) { tb.hidden = false; tb.textContent = 'Example data, read only'; }
    else if (TEST) { tb.hidden = false; tb.innerHTML = T('Test data (' + TEST + '). Nothing here is real.'); }
    // AT MOST ONE announcement line: a copy that can only be read says so (the contract); else the morning's news
    var b = $('banner');
    if (S.idx && !S.local && !S.canWrite && !EXAMPLE) { b.hidden = false; b.innerHTML = ICON.info + '<span>' + T(LINE_READONLY) + '</span>'; }
    else b.hidden = true;
    annDraw(); notesDraw();
  }
  /* the morning's news sits in the count panel, under the bar (never beside the read-only line: one line at most) */
  function annDraw() {
    var a = $('cnt-ann'); if (!a) return;
    var nw = S.idx && S.state === '' && $('banner').hidden ? newsLine() : null;
    a.hidden = !nw;
    a.innerHTML = nw ? '<button type="button" class="ann" data-act="news" data-group="' + esc(nw.group) + '"><i class="ann-d" aria-hidden="true"></i><span>' + T(nw.text) + '</span>' + ICON.chev + '</button>' : '';
  }
  /* the online copy's quiet lines: storage blocked; answers from an earlier version of the page */
  function notesDraw() {
    var el = $('notes'); if (!el) return;
    var h = '';
    if (S.idx && S.local && !S.store) h += '<p class="note-l">' + ICON.warn + '<span>' + T(LINE_NOSTORE) + '</span></p>';
    if (S.idx && S.local && S.store && S.older.length) {
      h += '<div class="note-l is-older">' + ICON.info + '<span>' + T(S.olderAsk ? 'Clear the answers from the earlier version? This cannot be undone.' : 'You have answers from an earlier version of this page.') + '</span>' +
        '<span class="note-a">' + (S.olderAsk ? '<button type="button" class="lk" data-act="older-clear-yes">Yes, clear them</button><button type="button" class="lk" data-act="older-clear-no">Keep them</button>'
          : '<button type="button" class="lk" data-act="older-show">Show them</button><button type="button" class="lk" data-act="older-clear">Clear them</button>') + '</span></div>';
    }
    el.innerHTML = ''; el.hidden = true;               // never at the top (the owner, 2026-12-22): in the send window
    return h;
  }

  /* -------------------------------------------------------------- the header's tabs */
  function kindsDraw() {
    var nav = $('kinds'), on = !!(S.idx && S.idx.runs.length && S.state === '');
    if (!S.built) {
      // while the list is read: the header's tabs at once (last visit's, else the usual three), without their numbers
      // and with the same height as when drawn (no empty band and no jump on a phone)
      var pre = kindList();
      nav.hidden = false; $('hdr').classList.remove('no-kinds'); HTML.classList.remove('no-kinds');
      $('kinds-in').style.setProperty('--nk', pre.length);
      $('kinds-in').innerHTML = pre.map(function (k) { return '<button type="button" class="kb" data-kind="' + esc(k.k) + '" aria-pressed="' + (S.kind === k.k) + '" disabled><span class="kb-r"><span class="l">' + esc(k.label) + '</span><span class="s">' + esc(k.short) + '</span></span></button>'; }).join('');
      hdrFit(); return;
    }
    nav.hidden = !on; $('hdr').classList.toggle('no-kinds', !on); HTML.classList.toggle('no-kinds', !on);
    if (!on) return;
    var L = kindList(), nl = S.local ? lotItems().length : 0;
    $('kinds-in').style.setProperty('--nk', L.length);
    $('kinds-in').innerHTML = L.map(function (k) {
      // no number here (the owner, 2026-12-22): the numbers are in the one count panel under the header
      return '<button type="button" class="kb" data-kind="' + esc(k.k) + '" aria-pressed="' + (S.kind === k.k) + '"><span class="kb-r"><span class="l">' + esc(k.label) + '</span><span class="s">' + esc(k.short) + '</span>' + (k.k === 'lot' && nl ? '<b>' + nl + '</b>' : '') + '</span></button>';
    }).join('');
    hdrFit();
  }
  /* who is answering: one small switch, remembered for this visit only */
  function whoDraw() {
    var el = $('who'); if (!el) return;
    var on = !!(S.idx && S.idx.runs.length && S.state === '' && S.canWrite && !S.local && !PUBLIC);
    el.hidden = !on; if (!on) { el.innerHTML = ''; return; }
    el.innerHTML = '<span class="who-k" id="who-k">Answering as</span><div class="seg" role="group" aria-labelledby="who-k">' +
      [['owner', 'The owner'], ['partner', 'The partner']].map(function (x) { return '<button type="button" data-by="' + x[0] + '" aria-pressed="' + (S.by === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
  }
  function setBy(b) {
    if (b !== 'owner' && b !== 'partner' || b === S.by) return;
    S.by = b; try { sessionStorage.setItem('vdm-approve-by', b); } catch (e) { /* for this page only */ }
    whoDraw(); var f = $('who').querySelector('[data-by="' + b + '"]'); if (f) f.focus();
  }
  function setKind(k) {
    if (!kindOf(k) || k === S.kind) return;
    S.kind = k;
    try { sessionStorage.setItem('vdm-approve-kind', k); } catch (e) { /* this page only */ }
    if (!LAYER) { try { var u = new URL(location.href); u.searchParams.set('kind', k); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (e) { /* the address stays */ } }
    kindsDraw(); topDraw(); listDraw();
    window.scrollTo(0, 0);
    S.inView = null; pickView(); footDraw(); totalDraw();
  }

  /* -------------------------------------------------------------- the opening */
  function topDraw(title, lead) {
    var C = catOf(S.kind);
    if (C && !title) {
      $('top-e').innerHTML = T(reviewEntry().as_of ? 'As of ' + dmy(reviewEntry().as_of) : 'Dev mode'); $('top-e').hidden = false;
      $('top-h').innerHTML = T(str(C.title) || (kindOf(S.kind) || {}).label || 'Dev mode');
      $('top-l').innerHTML = (str(C.about) ? T(C.about) : '') + (str(C.line) ? '<span class="top-n">' + T(C.line) + '</span>' : '');
      $('top-l').hidden = !str(C.about) && !str(C.line);
      return;
    }
    var K = kindOf(S.kind) || KINDS[1], rev = S.kind === 'wait' ? S.idx.runs.filter(function (e) { return e.sweep === 'review'; })[0] : null;
    var L = S.idx && S.idx.list;
    var eb = rev && rev.as_of ? 'As of ' + dmy(rev.as_of) : L && L.count ? 'Your list: ' + L.count + ' projects' + (L.as_of ? ', as of ' + dmy(L.as_of) : '') : 'Dev mode';
    $('top-e').innerHTML = T(eb); $('top-e').hidden = false;
    $('top-h').innerHTML = T(title || K.label);
    var l = lead === undefined ? (rev && str(rev.line) ? str(rev.line) : S.kind === 'wait' && !rev ? 'Projects the sweeps found that are not on the list. An answer here is your opinion and is kept; it does not put a project on the map.' : K.lead) : lead;
    $('top-l').innerHTML = T(l || ''); $('top-l').hidden = !l;
  }

  /* -------------------------------------------------------------- the list */
  function listDraw() {
    GW = [];
    if (cats()) { $('list').innerHTML = catsHTML(); loadPics($('list')); clampCheck($('list')); return; }
    var k = S.kind, h = '';
    var cur = S.idx.runs.filter(function (e) { return S.cur[e.key]; });
    var mine = function (e) { var run = S.runs[e.key]; if (!run) return placeOf(e, '', null).category === k; return groupsOf(run).some(function (g) { return placeOf(e, g.group, null).category === k; }) || placeOf(e, '', null).category === k; };
    {
      cur.filter(function (e) { return mine(e); }).forEach(function (e) { h += runHTML(e); });
      var olderD = hasReview() ? [] : S.idx.runs.filter(function (e) { return !S.cur[e.key] && e.sweep === 'daily'; });
      if (olderD.length) h += olderBlock(olderD);
    }
    if (!h || h.indexOf('class="soon"') === 0 && h.indexOf('<section') < 0) h += msgHTML('Nothing here yet', 'Nothing waits for your approval right now.', '', 'is-sm');
    $('list').innerHTML = h;
    loadPics($('list')); clampCheck($('list'));
  }
  /* a description held to about three lines offers "More" only when it is longer than that */
  function clampCheck(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('.desc.is-clamp'), function (p) {
      var b = p.parentNode.querySelector('[data-act="desc"]'); if (!b) return;
      b.hidden = !(p.scrollHeight > p.clientHeight + 2);
    });
  }
  /* the first level from the data: the tab's groups in order, then (New) the one closed line, then the sweeps */
  function catsHTML() {
    var C = catOf(S.kind), rv = reviewEntry(), run = S.runs[rv.key], h = '';
    if (!C) return msgHTML('Nothing here yet', '', '', 'is-sm') + sweepsHTML();
    var G = {}; groupsOf(run).forEach(function (g) { G[g.group] = g; });
    if (S.kind === 'lot') return sectionHTML(rv, lotHTML());
    // a parked project has left the approvals: it is in the Parking lot
    var items = function (name) { return run.items.filter(function (it) { return it.group === name && !(S.kind === 'wait' && cur(rv.key, it).parked); }); };
    if (S.kind === 'log') return sectionHTML(rv, logHTML(run) + arr(C.groups).slice(1).filter(function (n) { return items(n).length; }).map(function (n) { return groupHTML(rv, Object.assign({ about: '', read_only: false }, G[n], { group: n, folded: true }), items(n)); }).join('')) + sweepsHTML();
    var full = function (name) { return S.kind !== 'wait' || items(name).length; };   // no empty headings among the approvals
    var one = function (name) { return groupHTML(rv, Object.assign({ group: name, about: '', read_only: false }, G[name], { folded: false }), items(name)); };
    h += arr(C.groups).filter(full).map(one).join('');
    var M = C.maybes, mg = M ? arr(M.groups).filter(function (n) { return items(n).length; }) : [];
    if (mg.length) h += '<section class="maybes" aria-labelledby="maybes-h"><header class="mb-h"><h2 id="maybes-h">' + T(M.title) + '</h2><p>' + T(M.about) + '</p></header>' + mg.map(one).join('') + '</section>';
    return sectionHTML(rv, h);
  }
  /* THE PARKING LOT: every parked project, those with new information first, then the newest parked */
  function lotItems() {
    var out = [], seen = {};
    (S.idx ? S.idx.runs : []).forEach(function (e) {
      arr((S.runs[e.key] || {}).items).forEach(function (raw) { var it = cur(e.key, raw), u = uidOf(e.key, raw.item); if (it.parked && !seen[u]) { seen[u] = true; out.push({ e: e, it: it }); } });
    });
    return out.sort(function (a, b) { return freshOf(b.it).length - freshOf(a.it).length || atOf(b.it.parked).localeCompare(atOf(a.it.parked)); });
  }
  /* what a later sweep found on a parked project (contract section 10, "news"): only what is newer than its parking */
  function freshOf(it) { return it.parked ? arr(it.news).filter(function (n) { return n && str(n.text) && str(n.when) >= localWhen(atOf(it.parked)).slice(0, 10); }) : []; }
  function lotHTML() {
    var L = lotItems(), gone = Object.keys(LOCAL).filter(function (u) { var x = LOCAL[u].answer === 'yes' && xOf(LOCAL[u].item); return x && x.w === 'park' && !findItem(LOCAL[u].key, x.item); }).length;
    var h = '<section class="grp"><div class="gh"><h3>Parking lot</h3></div><p class="gl">' + T('Projects that need more information first. None of them is on the map while it is here.') + '</p>';
    if (L.length) h += '<div class="cards">' + L.map(function (x) { return itemHTML(x.e, x.it, groupFor(x.e.key, x.it)); }).join('') + '</div>';
    else h += '<p class="none">' + T('Nothing is parked. Press Parking lot on a new project to keep it here until you know more.') + '</p>';
    if (gone) h += '<p class="gl">' + T(plural(gone, 'more project') + ' you parked ' + (gone === 1 ? 'is' : 'are') + ' not in this version of the page.') + '</p>';
    return h + '</section>';
  }
  /* what is still open about a project, from its own facts only */
  function missingOf(e, it) {
    var pk = printKey(e.key, it.item), c = PENDING && (PENDING[pk.key + '|' + pk.item] || PENDING[e.key + '|' + it.item]), w = waitOf(e.key, it.item);
    var m = [], f = function (re) { return factText(it, re); }, no = function (v) { return !v || /^(not (disclosed|set|given|known)|dnd|tbd|none)\b/i.test(v); };
    if (w ? /place/i.test(w) : !str(it.project_id) && !(c && c.yes && c.yes.add) && no(str(it.place) || f(/^place$/i))) m.push('a proven place');
    if (no(str(it.cost) || f(/^cost$/i))) m.push('a cost');
    if (no(str(it.finish) || f(/^(finish|expected finish)$/i))) m.push('a finish date');
    if (arr(it.sources).filter(Boolean).length < 2) m.push('a second source');
    return m.length > 1 ? m.slice(0, -1).join(', ') + ' and ' + m[m.length - 1] : m[0] || '';
  }
  /* THE CHANGE LOG: what was answered here, then what we updated from the partner's original data, newest first: the
     project, what changed, before and after, the source and the date, one row each. */
  function srcLink(x) {
    var u = safeURL(x && x.url), n = str(x && x.site) || u; if (!n) return '';
    return (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(n) + '<span class="sr"> (opens in a new tab)</span></a>' : esc(n)) + (x.published ? ', ' + esc(dmy(x.published)) : '');
  }
  function logHTML(run) {
    var rows = [], said = [];
    run.items.forEach(function (it) { notesOf(it).forEach(function (c) { rows.push({ it: it, c: c }); }); });
    rows.sort(function (a, b) { return str(b.c.when).localeCompare(str(a.c.when)); });
    var seen = {};
    tabItems('wait').forEach(function (x) { var u = uidOf(x.key || x.e.key, x.it.item); if (answered(x.it) && !seen[u]) { seen[u] = true; said.push(x.it); } });
    said.sort(function (a, b) { return str(b.decision.when).localeCompare(str(a.decision.when)); });
    var tb = function (head, body) { return '<div class="log" role="table"><div class="log-r log-h" role="row">' + head.map(function (t) { return '<span role="columnheader">' + t + '</span>'; }).join('') + '</div>' + body + '</div>'; };
    var cell = function (l, t, cls) { return '<div role="cell" class="' + (cls || '') + '"><span class="lbl">' + l + '</span>' + t + '</div>'; };
    var name = function (it) { return it.project_id ? '<a class="log-n" href="' + esc(mapLink(it.project_id)) + '"' + mapTarget() + '>' + T(it.title) + '</a>' : '<span class="log-n">' + T(it.title) + '</span>'; };
    var h = '<section class="grp"><div class="gh"><h3>Answered here</h3></div>' + (said.length ? tb(['Project', 'Answer', 'Source', 'Date'], said.map(function (it) {
      return '<div class="log-r is-4" role="row">' + cell('Project', name(it)) + cell('Answer', T((it.field ? cap(it.field) + ': ' : '') + decShort(it, it.decision))) + cell('Source', srcLink(arr(it.sources)[0]) || 'Not given') + cell('Date', it.decision.when ? T(dmy(it.decision.when)) : 'Today') + '</div>';
    }).join('')).replace('log-r log-h', 'log-r log-h is-4') : '<p class="none">' + T('Nothing answered yet. Each approval shows here as soon as it is given.') + '</p>') + '</section>';
    h += '<section class="grp"><div class="gh"><h3>Updated from your original data</h3></div><p class="gl">' + T('What we changed on your own projects, newest first.') + '</p>' + (rows.length ? tb(['Project', 'What changed', 'Before', 'Now', 'Source', 'Date'], rows.map(function (r) {
      var c = r.c; return '<div class="log-r" role="row">' + cell('Project', name(r.it)) + cell('What changed', T(cap(c.field || 'A change'))) + cell('Before', T(str(c.before) || 'Empty'), 'is-was') + cell('Now', T(str(c.after) || 'Empty'), 'is-now') + cell('Source', srcLink(c.source) || 'Not given') + cell('Date', T(dmy(c.when))) + '</div>';
    }).join('')) : '<p class="none">Nothing changed yet.</p>') + '</section>';
    return h;
  }
  /* the sweeps behind the two tabs: one quiet closed line at the foot, every run reachable, built only when opened */
  var ALL_GROUPS = false;
  function sweepsHTML() {
    var runs = S.idx.runs.filter(function (e) { return e.sweep !== 'review'; });
    if (!runs.length) return '';
    var on = S.fold.sweeps === false, body = '';
    if (on) {
      ALL_GROUPS = true;
      try { body = runs.map(function (e) { return (S.cur[e.key] || S.open[e.key]) && S.runs[e.key] ? runHTML(e) : olderHTML(e); }).join(''); } finally { ALL_GROUPS = false; }
    }
    return '<details class="sweeps" data-fold="sweeps"' + (on ? ' open' : '') + '><summary>' + ICON.chev + '<span>' + T('The sweeps behind this: ' + plural(runs.length, 'run')) + '</span></summary><div class="sweeps-in">' + body + '</div></details>';
  }
  function olderBlock(older) {
    return '<section class="older" aria-labelledby="older-h"><h2 id="older-h">Earlier sweeps</h2>' + older.map(function (e) { return S.open[e.key] && S.runs[e.key] ? runHTML(e) : olderHTML(e); }).join('') + '</section>';
  }
  function sectionHTML(e, body) {
    return '<section class="run is-review" data-key="' + esc(e.key) + '" aria-labelledby="' + cid(e.key, 'h') + '"><h2 class="sr" id="' + cid(e.key, 'h') + '">' + esc(sweepName(e)) + '</h2>' + body + '</section>';
  }
  function msgHTML(head, text, extra, cls) {
    return '<div class="msg ' + (cls || '') + '"><h2>' + T(head) + '</h2>' + (text ? '<p>' + T(text) + '</p>' : '') + (extra || '') + '</div>';
  }
  function emptyDraw() {
    kindsDraw(); topDraw('Dev mode', '');
    $('top-e').hidden = true;
    $('list').innerHTML = msgHTML('Nothing is waiting', 'The sweeps have left nothing to decide in the last 30 days.');
  }
  function downDraw(why) {
    kindsDraw();
    $('top-e').hidden = true; $('top-h').textContent = 'Dev mode'; $('top-l').hidden = true;
    $('list').innerHTML = msgHTML('Dev mode is not answering', why || 'The program that serves them may be off. Please try again in a moment.',
      '<button type="button" class="btn pri" data-act="retry">Try again</button>', 'is-warn');
  }

  function runHTML(e) {
    var run = S.runs[e.key], body;
    if (isFailed(e)) body = msgHTML('This sweep did not finish', e.message || 'It gave no reason.', '', 'is-warn is-sm');
    else if (S.runErr[e.key] || !run) body = msgHTML('This could not be read', S.runErr[e.key] || '', '<button type="button" class="btn" data-act="open-run" data-key="' + esc(e.key) + '">Try again</button>', 'is-sm');
    else if (e.applied && !S.runOpen[e.key]) body = '<div class="shut"><p>' + T('Its approved lines were applied' + (e.applied_when ? ' ' + when(e.applied_when) : '') + '. Nothing here takes an answer now.') + '</p>' +
      '<button type="button" class="btn sm" data-act="show-run" data-key="' + esc(e.key) + '">' + T('Show its ' + run.items.length + ' lines') + '</button></div>';
    else body = groupsHTML(e, run, 'main');
    return '<section class="run' + (e.sweep === 'review' ? ' is-review' : '') + '" data-key="' + esc(e.key) + '" aria-labelledby="' + cid(e.key, 'h') + '">' + headHTML(e) + body + '</section>';
  }
  function resultTag(e) {
    if (isOK(e)) return '<span class="tag ok"><i></i>Finished well</span>';
    if (isFailed(e)) return '<span class="tag warn"><i></i>Did not finish</span>';
    return e.result ? '<span class="tag mute"><i></i>' + T('Result: ' + e.result) + '</span>' : '';
  }
  /* a run's own numbers: worked out from the one record when the run has been read, else as its entry says */
  function runNums(e) {
    var run = S.runs[e.key]; if (!run) return { w: +e.waiting || 0, d: +e.decided || 0 };
    var w = 0, d = 0;
    run.items.forEach(function (raw) { var it = cur(e.key, raw), g = groupFor(e.key, it); if (isOpen(e, it, g)) w++; else if (answered(it)) d++; });
    return { w: w, d: d };
  }
  function numsHTML(e) {
    var N = runNums(e);
    return '<div class="rh-n"><div><b>' + N.w + '</b><span>' + OPEN_W() + '</span></div><div><b>' + N.d + '</b><span>answered</span></div></div>';
  }
  function headHTML(e) {
    if (e.sweep === 'review') {
      // the set's name is the page's heading; here only its numbers, with the name kept for a screen reader
      if (!str(e.message)) return '<h2 class="sr" id="' + cid(e.key, 'h') + '">' + esc(sweepName(e)) + '</h2>';   // nothing to show: no empty block
      return '<header class="rh is-review" id="' + cid(e.key, 'rh') + '"><h2 class="sr" id="' + cid(e.key, 'h') + '">' + esc(sweepName(e)) + '</h2>' +
        '<p class="rh-msg">' + T(e.message) + '</p></header>';
    }
    var m = [resultTag(e)];
    if (isFailed(e)) { var step = String(e.result).replace(/^SWEEP FAILED\s*(at\s*)?/i, ''); if (step) m.push('<span>' + T('Stopped at: ' + step) + '</span>'); }
    if (e.finished) { var c = clock(e.finished), d = String(e.finished).slice(0, 10); m.push('<span>' + T((d === e.date && c ? 'Finished at ' + c : 'Finished ' + when(e.finished)) + (e.from ? ' on ' + e.from : '')) + '</span>'); }
    if (e.sweep === 'weekly' && e.bulletin) m.push(e.bulletin === 'read' ? '<span class="tag mute"><i></i>Bulletin read</span>' : e.bulletin === 'not read' ? '<span class="tag amber"><i></i>Bulletin not read</span>' : '<span class="tag mute"><i></i>No bulletin this week</span>');
    if (e.applied) m.unshift('<span class="tag done">' + ICON.done + T('Applied' + (e.applied_when ? ' ' + when(e.applied_when) : '')) + '</span>');
    else if (partWords(e)) m.unshift('<span class="tag mute">' + ICON.done + esc(partWords(e)) + '</span>');
    var lines = '';
    if (e.message && !isFailed(e)) lines += '<p class="rh-msg">' + T(e.message) + '</p>';
    if (e.bulletin_note) lines += '<p class="rh-msg">' + T(e.bulletin_note) + '</p>';
    return '<header class="rh" id="' + cid(e.key, 'rh') + '"><div><h2 class="rh-t" id="' + cid(e.key, 'h') + '">' + (str(e.title) ? T(e.title) : esc(sweepName(e)) + ' <small class="nb">' + esc(dmy(e.date)) + '</small>') + '</h2>' +
      '<p class="rh-m">' + m.filter(Boolean).join('') + '</p>' + lines + pvActs(e, 'head') + '</div>' + (isFailed(e) ? '' : numsHTML(e)) + '</header>';
  }
  function olderHTML(e) {
    var busy = S.opening[e.key], err = S.runErr[e.key];
    return '<div class="orow"><div><b>' + T(str(e.title) || sweepName(e) + ', ' + dmy(e.date)) + '</b><p class="rh-m">' + resultTag(e) + (e.applied ? '<span class="tag done">' + ICON.done + 'Applied</span>' : partWords(e) ? '<span class="tag mute">' + ICON.done + esc(partWords(e)) + '</span>' : '') + '</p>' +
      (err ? '<p class="err" role="alert">' + T(err) + '</p>' : '') + '</div>' +
      (isFailed(e) ? '<span class="on">' + T(e.message || '') + '</span>' : '<span class="on">' + T(runNums(e).w + ' ' + OPEN_W() + ', ' + runNums(e).d + ' answered') + '</span>') +
      '<button type="button" class="btn sm" data-act="open-run" data-key="' + esc(e.key) + '"' + (busy ? ' disabled' : '') + '>' + (busy ? 'Opening...' : 'Open') + '</button></div>';
  }

  /* the groups as the data gives them, in its order, with its line, folded and read-only by its flags. In a weekly
     run a tab shows the groups whose items belong to it; an empty group is never dropped. */
  function groupsOf(run) {
    var G = arr(run.groups).filter(function (g) { return g && typeof g.group === 'string'; });
    var have = {}; G.forEach(function (g) { have[g.group] = true; });
    run.items.forEach(function (it) { if (!have[it.group]) { have[it.group] = true; G.push({ group: it.group, about: '', folded: false, read_only: false }); } });
    return G;
  }
  /* a run's groups in a tab. part 'main': the groups of this tab (the weekly runs' items gathered by project); then,
     in the New tab, the groups under the closed line; part 'foot': the groups placed at the foot of this tab */
  function groupsHTML(e, run, part) {
    var k = S.kind, G = groupsOf(run);
    if (ALL_GROUPS) return G.map(function (g) { return groupHTML(e, g, run.items.filter(function (it) { return it.group === g.group; })); }).join('');
    var placed = G.map(function (g) { return { g: g, pl: placeOf(e, g.group, null) }; }).filter(function (x) { return x.pl.category === k && (part === 'foot' ? x.pl.foot : !x.pl.foot); });
    if (part === 'foot') return placed.map(function (x) { return groupHTML(e, x.g, run.items.filter(function (it) { return it.group === x.g.group; })); }).join('');
    if (e.sweep === 'weekly') return projectsHTML(e, run, placed.map(function (x) { return x.g.group; }));
    var main = placed.filter(function (x) { return !x.pl.more; }), more = placed.filter(function (x) { return x.pl.more; });
    var h = main.map(function (x) { return groupHTML(e, x.g, run.items.filter(function (it) { return it.group === x.g.group; })); }).join('');
    if (more.length) {
      var n = more.reduce(function (s, x) { return s + run.items.filter(function (it) { return it.group === x.g.group; }).length; }, 0), fk = e.key + '|more';
      h += '<details class="morex" data-fold="' + esc(fk) + '"' + (S.fold[fk] === false ? ' open' : '') + '><summary>' + ICON.chev + '<span>' + T('More we looked at and are not recommending: ' + n) + '</span></summary><div class="morex-in">' +
        (S.fold[fk] === false ? more.map(function (x) { return groupHTML(e, x.g, run.items.filter(function (it) { return it.group === x.g.group; })); }).join('') : '') + '</div></details>';
    }
    return h;
  }
  /* the weekly run's proposals gathered on the project they touch, the project's name as the head */
  function projectsHTML(e, run, groups) {
    var order = []; groups.forEach(function (g) { run.items.forEach(function (it) { if (it.group === g) order.push(it); }); });
    var by = {}, keys = [];
    order.forEach(function (it) { var pk = it.project_id ? 'p:' + it.project_id : 't:' + (it.title || it.item); if (!by[pk]) { by[pk] = []; keys.push(pk); } by[pk].push(it); });
    if (!keys.length) return '<p class="none">Nothing waits on your projects from this sweep.</p>';
    return keys.map(function (pk) { var its = by[pk]; return groupHTML(e, { group: its[0].title || 'A project', about: '', folded: false, read_only: false, project: true }, its); }).join('');
  }
  /* a group's "N to answer", from the one record: the things in it (its items and, on a project, its proposals) */
  function groupThings(e, g, items) {
    var out = [];
    items.forEach(function (it) {
      out.push({ key: e.key, item: it.item, ro: !!(g && g.read_only) });
      arr(it.proposals).forEach(function (p) { out.push({ key: p.key, item: p.item, ro: false }); });
    });
    return out;
  }
  function gwText(things) {
    var w = 0, d = 0, t = 0, ro = things.length && things.every(function (x) { return x.ro; });
    things.forEach(function (x) {
      var e = entryOr(x.key), it = findItem(x.key, x.item); if (!it) return;
      var g = x.ro ? { read_only: true } : groupFor(x.key, it);
      if (!takes(e, it, g) && !answered(it)) return;
      t++; if (isOpen(e, it, g)) w++; else if (answered(it)) d++;
    });
    if (!things.length) return '';
    if (ro) return 'Nothing to decide yet';
    return t ? (d === t ? 'All ' + t + ' answered' : d + ' of ' + t + ' answered') : d ? d + ' answered' : '';
  }
  var GW = [];
  function gwDraw() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-gw]'), function (el) {
      var r = GW[+el.getAttribute('data-gw')]; if (!r) return;
      el.hidden = true;
    });
  }
  /* the group's own "on_yes", printed once at its top when every item that takes an answer says the same */
  function sharedOnYes(items) {
    var ans = items.filter(function (it) { return it.answer_labels && Object.keys(it.answer_labels).length; });
    if (!ans.length) return '';
    var s = str(ans[0].on_yes);
    return s && items.every(function (it) { return str(it.on_yes) === s; }) ? s : '';
  }
  function groupOnYes(key, name) {
    var run = S.runs[key]; if (!run || !name) return '';
    return sharedOnYes(run.items.filter(function (it) { return it.group === name; }));
  }
  /* AFTER AN APPLY (tester's fault 4): one of your projects that sat in a group only for the weekly sweep's lines on
     it, and whose lines now all take no answer (applied, or the run is done), has nothing left to answer here. When
     every project of a group is like that, the group says so in its calm line, and the projects stay one click away. */
  function spentItem(e, it) {
    if (e.sweep !== 'review' || !it.project_id || answered(it) || takes(e, it, groupFor(e.key, it)) || arr(it.proposals).length) return false;
    var lines = 0, open = 0;
    Object.keys(S.runs).forEach(function (k) {
      var we = entryOr(k); if (we.sweep !== 'weekly') return;
      S.runs[k].items.forEach(function (raw) { if (raw.project_id !== it.project_id) return; var l = cur(k, raw); lines++; if (takes(we, l, groupFor(k, l))) open++; });
    });
    return lines > 0 && open === 0;
  }
  function groupHTML(e, g, items) {
    items = items.map(function (it) { return cur(e.key, it); });
    if (e.sweep === 'review' && / set aside$/.test(g.group)) { g = Object.assign({}, g, { show: 'From the daily sweep, ' + g.group.replace(/^Found on /, '').replace(/, set aside$/, ''), about: 'Not your usual kind of project, or not confirmed by a second reading.' }); }
    if (e.sweep === 'review' && SHOWN_AS[g.group]) { var sa = SHOWN_AS[g.group]; g = Object.assign({}, g, { key: g.group, about: sa[1] }); g.show = sa[0]; }
    if (!g.project && !g.read_only && items.length && items.every(function (it) { return spentItem(e, it); })) return spentHTML(e, g, items);
    var fk = e.key + '|' + (g.project ? 'p|' : '') + g.group;
    var things = groupThings(e, g, items), gn = GW.push(things) - 1, gw = gwText(things);
    // the group's title and ONE short sentence (the owner, 2026-12-22); its count only where it is folded
    var head = '<h3>' + T(g.show || g.group || 'Other') + '</h3>' + (g.folded ? '<span class="cnt">' + items.length + '</span>' : '') + '<span class="gw" data-gw="' + gn + '" hidden></span>';
    var line = g.about ? '<p class="gl">' + T(g.about) + '</p>' : '';
    // the undecided first, so the eye goes to what is left; the answered ones follow, smaller
    var order = items.filter(function (it) { return !answered(it) && !it.parked; }).concat(items.filter(function (it) { return !!it.parked; }), items.filter(answered));
    // a long group comes twenty at a time; a project with proposals is a compact block of answerable lines
    var lim = S.lim[fk] || 20, cut = order.length > 25 ? order.slice(0, lim) : order, isBlk = function (it) { return arr(it.proposals).length > 0; };
    var left = order.length - cut.length, unit = cut.some(isBlk) ? 'projects' : 'lines';
    var body = order.length ? '<div class="cards" data-gfk="' + esc(fk) + '">' + cut.map(function (it) { return isBlk(it) ? (arr(it.answers).length ? itemHTML(e, it, g) : '') + (it.parked ? '' : blockHTML(e, it, g)) : itemHTML(e, it, g.project ? groupFor(e.key, it) || g : g); }).join('') + '</div>' +
      (left > 0 ? '<button type="button" class="btn next" data-act="next" data-fk="' + esc(fk) + '">' + T('Show the next ' + Math.min(20, left) + ' ' + unit + ' (' + left + ' more)') + '</button>' : '') : '<p class="none">Nothing here right now.</p>';
    var folded = S.fold[fk] !== undefined ? S.fold[fk] : !!g.folded;
    if (g.folded && folded) body = '';                                          // built only when opened
    if (g.folded) return '<details class="grp" data-fold="' + esc(fk) + '"' + (folded ? '' : ' open') + '><summary>' + '<span class="gh">' + ICON.chev + head + '</span>' + line + '</summary>' + body + '</details>';
    return '<section class="grp"><div class="gh">' + head + '</div>' + line + body + '</section>';
  }

  function spentHTML(e, g, items) {
    var fk = e.key + '|spent|' + g.group, on = S.fold[fk] === false;
    var head = '<h3>' + T(g.show || g.group || 'Other') + '</h3><span class="cnt">0</span>';
    return '<section class="grp"><div class="gh">' + head + '</div>' + (g.about ? '<p class="gl">' + T(g.about) + '</p>' : '') + '<p class="none">Nothing here right now.</p>' +
      '<details class="spent" data-fold="' + esc(fk) + '"' + (on ? ' open' : '') + '><summary>' + ICON.chev + '<span>' + T('The ' + plural(items.length, 'project') + ' that were here: nothing on ' + (items.length === 1 ? 'it' : 'them') + ' takes an answer now') + '</span></summary>' +
      (on ? '<div class="cards">' + items.map(function (it) { return itemHTML(e, it, g); }).join('') + '</div>' : '') + '</details></section>';
  }

  /* -------------------------------------------------------------- one card
     Every copy of an item carries data-uid (its one stored decision), data-key and data-item (the set it was read
     from, sent back with an answer) and data-nest when it sits on a project's card. cardDraw draws EVERY copy again. */
  var CN = 0;
  function itemHTML(e, it, g, nest) {
    it = cur(e.key, it);
    var uid = uidOf(e.key, it.item), id = 'c' + (++CN), ans = answered(it), dec = ans || !!it.parked && S.kind !== 'lot', big = !dec || S.exp[uid], line = isLine(it);
    var inner = line ? lineHTML(e, it, id, uid, g, nest) : big ? mainHTML(e, it, id, uid, nest) : doneMainHTML(e, it, id);
    // a project that takes no answer (one of your own, with nothing waiting on the card itself) has no answer panel;
    // an answered line carries its Undo in its one row
    var none = line && !big || !dec && !arr(it.answers).length && !Object.keys(it.answer_labels || {}).length && !(g && g.read_only) && !e.applied && !it.applied && !S.err[uid];
    return '<article class="it' + (line ? ' is-line' : '') + (dec ? ' is-dec' : '') + (it.parked ? ' is-park' : '') + (big ? '' : ' is-sm') + (none ? ' no-side' : '') + '" id="' + id + '" data-uid="' + esc(uid) + '" data-key="' + esc(e.key) + '" data-item="' + esc(it.item) + '"' + (nest ? ' data-nest="1"' : '') + ' aria-labelledby="' + id + '-t">' +
      inner + (none ? '' : '<div class="it-side"><div class="side-in">' + sideHTML(e, it, id, uid, g, nest) + '</div></div>') + '</article>';
  }
  /* ---- A PROPOSED CHANGE AS ONE TIDY LINE (the real weekly run: 136 lines on 64 of your projects) ----
     the field, "Now on your site" beside "Proposed" (or, where the two readings did not agree word for word, what
     each reading says), the quoted words with their found mark, the source and date; the rest behind "Show".
     Answered, it settles to one calm row: the field, the answer in its word, who and when, Undo. */
  function isLine(it) { return !!it && (it.kind === 'change' || it.kind === 'bulletin change') && ('proposed' in it || 'ours' in it); }
  function factText(it, re) { var f = arr(it.facts).filter(function (x) { return x && re.test(str(x.label)); })[0]; return f ? str(f.text) : ''; }
  function readings(it) {
    var a = factText(it, /^first reader$/i), b = factText(it, /^second reader$/i);
    return [a, b].filter(Boolean);
  }
  function lineHTML(e, it, id, uid, g, nest) {
    var dec = answered(it), field = cap(str(it.field) || 'A change'), grpw = it.group ? it.group : '';
    var head = nest ? '<p class="it-k"><span>' + esc(grpw) + '</span>' + (cameOn(e, it) ? '<span class="came">' + esc(cameOn(e, it)) + '</span>' : '') + (it.applied ? '<span class="tag done">' + ICON.done + 'Applied</span>' : '') + '</p><h4 class="it-t ln-f" id="' + id + '-t">' + T(field) + '</h4>'
      : '<p class="it-k"><span>' + esc(field + (grpw ? ', ' + grpw.charAt(0).toLowerCase() + grpw.slice(1) : '')) + '</span>' + (it.applied ? '<span class="tag done">' + ICON.done + 'Applied</span>' : '') + '</p><h4 class="it-t" id="' + id + '-t">' + T(it.title || 'No name given') + '</h4>';
    if (dec && !S.exp[uid]) {
      var d = it.decision || {}, t = answerText(it, d.answer);
      var who = byLine(d);
      var can = canAct(e) && !it.applied, busy = S.busy[uid];
      return '<div class="ln-row"><header class="it-h">' + head + '</header><p class="ln-a' + (d.answer === 'no' ? ' is-no' : '') + '">' + (d.answer === 'no' ? ICON.x : ICON.done) + '<span>' + T(decShort(it, d)) + '</span></p>' +
        '<p class="dec-w">' + T(who + (d.note ? '. Note: ' + d.note : d.noted || S.local && xRec('note', e.key, it.item) ? '. A note is saved.' : '')) + '</p><div class="ln-b">' +
        (!e.applied && !it.applied && !isFailed(e) && undoable(d) ? '<button type="button" class="lk" data-act="undo"' + (can && !busy ? '' : ' disabled') + '>' + (busy === 'undo' ? 'Undoing...' : 'Undo') + '</button>' : '') +
        '<button type="button" class="lk" data-act="expand" aria-expanded="false">' + ICON.chev + 'Show</button></div>' +
        (S.err[uid] ? '<p class="err" role="alert"><b>Not saved</b>' + T(S.err[uid]) + '</p>' : '') + '</div>';
    }
    var h = ['<header class="it-h">' + head + '</header>'];
    var ours = str(it.ours), prop = str(it.proposed), R = readings(it), dd = /^(description|details)$/i.test(str(it.field)) ? [T(ours), T(prop)] : diff(ours, prop);   // two whole texts read better side by side, unmarked
    var now = '<div class="cmp-b"><p class="lbl">On the map now</p>' + (ours ? '<p>' + (prop ? dd[0] : T(ours)) + '</p>' : '<p class="is-empty">Nothing yet</p>') + '</div>';
    if (prop) h.push('<div class="cmp"><div class="cmp-g">' + now + '<div class="cmp-a">' + ICON.arrow + '</div><div class="cmp-b is-new"><p class="lbl">Proposed</p><p>' + dd[1] + '</p></div></div></div>');
    else h.push('<div class="cmp"><div class="cmp-g">' + now + '<div class="cmp-a">' + ICON.arrow + '</div><div class="cmp-b is-read"><p class="lbl">' + (R.length > 1 ? 'What the two readings say' : 'What the reading says') + '</p>' +
      (R.length ? R.map(function (r) { return '<p>' + T(r) + '</p>'; }).join('') : '<p class="is-empty">' + T(factText(it, /^proposed/i) || 'No single value') + '</p>') + '</div></div></div>');
    var words = str(it.words).replace(/^["\u201c]+/, '').replace(/["\u201d]+$/, '').trim(), f = FOUND[it.words_found];
    var src = arr(it.sources).filter(Boolean);
    var srcl = src.slice(0, 1).map(function (s) {
      var u = safeURL(s.url), name = s.site || u || 'A source', meta = [s.published ? dmy(s.published) : '', STRENGTH[s.strength] || ''].filter(Boolean).join(', ');
      return (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(name) + ICON.out + '<span class="sr"> (opens in a new tab)</span></a>' : '<span>' + esc(name) + '</span>') + (meta ? '<span class="st">' + esc(meta) + '</span>' : '');
    }).join('');
    if (words || srcl) h.push('<div class="ln-q">' + (words ? '<blockquote>' + T('\u201c' + words + '\u201d') + '</blockquote>' : '') +
      '<p class="ln-s">' + (f && words ? '<span class="wf ' + f.c + '"><svg class="i" viewBox="0 0 16 16" aria-hidden="true">' + f.i + '</svg>' + esc(f.t) + '</span>' : '') + srcl + '</p></div>');
    // behind "Show": why it is here, the other sources and the readers' own notes (each thing once)
    var shown = {}; R.forEach(function (r) { shown[r.toLowerCase()] = true; });
    var rest = splitFacts(e, it).rest.filter(function (r) { return !shown[r[1].toLowerCase()] && !/^(first|second) reader$/i.test(r[0]); });
    var more = [];
    if (str(it.why)) more.push('<div class="why"><p class="lbl">Why it is here</p><p>' + T(it.why) + '</p></div>');
    if (src.length > 1) more.push('<div class="src"><p class="lbl">Other sources</p><ul>' + src.slice(1).map(function (s) { var u = safeURL(s.url), name = s.site || u || 'A source'; return '<li>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(name) + ICON.out + '<span class="sr"> (opens in a new tab)</span></a>' : '<span>' + esc(name) + '</span>') + (s.published ? '<span class="st">' + esc(dmy(s.published)) + '</span>' : '') + '</li>'; }).join('') + '</ul></div>');
    if (rest.length) more.push('<dl class="more-f">' + rest.map(function (r) { return '<div><dt class="lbl">' + T(r[0]) + '</dt><dd>' + T(r[1]) + '</dd></div>'; }).join('') + '</dl>');
    if (more.length) h.push('<details class="ev ln-ev" data-ev="' + esc(uid) + '"' + (S.ev[uid] ? ' open' : '') + '><summary><span class="ev-s">' + T(str(it.why) || 'Why it is here') + '</span><span class="ev-o">' + ICON.chev + '</span></summary><div class="ev-in">' + more.join('') + '</div></details>');
    if (dec) h.push('<button type="button" class="lk" data-act="expand" aria-expanded="true">' + ICON.chev + 'Hide</button>');
    return '<div class="it-main">' + h.join('') + '</div>';
  }
  /* a project in "A change is waiting for your answer": a compact block, its lines one under another, the project's
     own facts and description behind one opener */
  function blockHTML(e, it, g) {
    var uid = uidOf(e.key, it.item), id = 'c' + (++CN), props = arr(it.proposals);
    var FX = splitFacts(e, it), desc = str(it.description), notes = notesOf(it);
    var about = (FX.grid.length ? '<dl class="facts">' + FX.grid.map(function (r) { return '<div' + (r[1].length > HOLD - 4 ? ' class="w2"' : '') + '><dt>' + T(r[0]) + '</dt><dd>' + T(r[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
      (desc ? '<p class="desc">' + T(desc) + '</p>' : '') +
      (notes.length ? '<p class="chg-note">' + T('Changed on our copy: ' + notes.map(function (c) { return str(c.field).toLowerCase(); }).filter(Boolean).join(', ')) + '</p>' : '');
    var links = [];
    if (it.project_id && str(it.dot) !== 'none' && !offMap(it)) links.push('<a class="go" href="' + esc(mapLink(it.project_id)) + '"' + mapTarget() + '>' + ICON.pin + 'See it on the map</a>');
    if (about) links.push('<details class="about" data-ev="' + esc(uid + '|about') + '"' + (S.ev[uid + '|about'] ? ' open' : '') + '><summary class="chg-o ab-o">' + ICON.chev + '</summary><div class="about-in">' + about + '</div></details>');
    return '<article class="blk" id="' + id + '" data-blk="' + esc(uid) + '" aria-labelledby="' + id + '-t"><header class="blk-h"><div class="it-h">' + kindLine(e, it) + '<h4 class="it-t" id="' + id + '-t">' + T(it.title || 'No name given') + '</h4></div>' +
      '<div class="golinks">' + links.join('') + '</div></header>' +
      '<div class="lines">' + props.map(function (p) { var lp = liveProp(p); return itemHTML(entryOr(p.key), lp, groupFor(p.key, lp) || { group: lp.group || '', read_only: false }, true); }).join('') + '</div></article>';
  }
  /* the small line above the name: the project's own type on the review set, else what kind of line it is */
  function headType(e, it) { return e.sweep === 'review' ? typeOf(it) : (KIND_WORD[it.kind] || cap(it.kind)) + (e.sweep === 'weekly' && it.group ? ', ' + it.group.charAt(0).toLowerCase() + it.group.slice(1) : ''); }
  /* when it came to us, where the data says it */
  function cameOn(e, it) {
    var m = /^(\d{4}-\d{2}-\d{2})\/(daily|weekly)/.exec(str(it.from_run) || e.key); if (m) return 'Found ' + dmy(m[1]);
    m = /added it on (\d{4}-\d{2}-\d{2})/.exec(str(it.why)); return m ? 'Added ' + dmy(m[1]) : '';
  }
  /* the sources on the card's face, each a link with its date; all of them are under "More about this" too */
  function srcFace(it) {
    var L = arr(it.sources).filter(Boolean); if (!L.length) return '';
    return '<p class="srcs"><span class="lbl">' + (L.length > 1 ? 'Sources' : 'Source') + '</span>' + L.slice(0, 3).map(function (x) { return '<span class="src-1">' + srcLink(x) + '</span>'; }).join('') + (L.length > 3 ? '<span class="src-1">' + T('and ' + (L.length - 3) + ' more') + '</span>' : '') + '</p>';
  }
  function kindLine(e, it) {
    var w = headType(e, it), d = cameOn(e, it);
    var bits = (w ? '<span>' + esc(w) + '</span>' : '') + (d ? '<span class="came">' + esc(d) + '</span>' : '') + (it.applied ? '<span class="tag done">' + ICON.done + 'Applied</span>' : '');
    return bits ? '<p class="it-k">' + bits + '</p>' : '';
  }
  function doneMainHTML(e, it, id) {
    return '<div class="it-main"><header class="it-h">' + kindLine(e, it) + '<h4 class="it-t" id="' + id + '-t">' + T(it.title || 'No name given') + '</h4></header>' +
      '<button type="button" class="lk" data-act="expand" aria-expanded="false">' + ICON.chev + 'Show the details</button></div>';
  }
  /* WHICH FACTS ARE THE MAP'S OWN (brief part 2, contract section 8): the facts marked "map": true go in the card's
     grid, every other fact in the evidence. Data with no mark yet: the review set's own fields (status, cost, finish,
     place), else the first five facts by position. The type is not printed twice when the head shows it. */
  var CARD_FIELDS = [['status', 'Status'], ['cost', 'Cost'], ['finish', 'Finish'], ['category', 'Category'], ['place', 'Place']];
  var TYPE_L = /^(category|group|kind)$/i;
  function splitFacts(e, it) {
    var grid = [], rest = [], seen = {}, F = arr(it.facts).filter(function (f) { return f && str(f.text); });
    var typeShown = !!headType(e, it) && e.sweep === 'review';
    var marked = F.some(function (f) { return 'map' in f; }), desc = str(it.description).toLowerCase();
    function skip(l, t) {
      if (/^the dot$/i.test(l) && it.dot) return true;                              // said by the note on the card's face
      if (/^changed on our copy$/i.test(l) && arr(it.changes).length) return true;  // said once, by the quiet note
      if (/^description$/i.test(l)) return true;
      if (t.length > 2 && desc.indexOf(t.toLowerCase()) >= 0) return true;        // said by the description already
      return false;
    }
    [str(it.description), str(it.ours), str(it.proposed), str(it.field), str(it.why), str(it.publisher), str(it.caption), str(it.credit)].forEach(function (v) { if (v) seen[v.toLowerCase()] = true; });
    if (marked) {
      F.forEach(function (f) {
        var l = str(f.label), t = str(f.text);
        if (f.map === true) { if (!(typeShown && TYPE_L.test(l))) grid.push([l, t]); return; }
        if (skip(l, t) || seen[t.toLowerCase()]) return;
        rest.push([l, t]);
      });
      return own(it, grid, rest);
    }
    CARD_FIELDS.forEach(function (f) {
      var v = f[0] === 'category' ? typeOf(it) : str(it[f[0]]);
      if (v && !(f[0] === 'category' && typeShown)) grid.push([f[1], v]);
      if (v) { seen[f[1].toLowerCase()] = true; seen[v.toLowerCase()] = true; }
    });
    var byField = grid.length > 0, change = 'proposed' in it || 'ours' in it;   // a change's facts are about the change, not the map's own
    F.forEach(function (f) {
      var l = str(f.label), t = str(f.text);
      if (skip(l, t) || seen[t.toLowerCase()]) return;
      if (byField && (seen[l.toLowerCase()] || /^(status|cost|category|group|place|expected finish|finish)$/i.test(l))) return;
      if (typeShown && TYPE_L.test(l)) return;
      if (!byField && !change && grid.length < 5) grid.push([l, t]); else rest.push([l, t]);
      seen[t.toLowerCase()] = true;
    });
    return own(it, grid, rest);
  }
  /* one of your own projects: its other facts are about the project itself, not evidence, so they join its list and
     no thin evidence panel is opened for them (an own project shows "Where this comes from" only with real evidence) */
  function own(it, grid, rest) { return it.kind === 'original' ? { grid: grid.concat(rest), rest: [] } : { grid: grid, rest: rest }; }
  function mainHTML(e, it, id, uid, nest) {
    var h = [], desc = str(it.description), own = it.kind === 'original';
    // on its project's card a proposal does not print the project's name again (kept for a screen reader)
    h.push('<header class="it-h">' + kindLine(e, it) + '<h4 class="it-t' + (nest ? ' sr' : '') + '" id="' + id + '-t">' + T(it.title || 'No name given') + '</h4></header>');
    if ('proposed' in it || 'ours' in it) h.push(cmpHTML(it));
    if (it.picture) h.push(picHTML(it));
    var FX = splitFacts(e, it);
    if (FX.grid.length) h.push('<dl class="facts">' + FX.grid.map(function (r) { return '<div' + (r[1].length > HOLD - 4 ? ' class="w2"' : '') + '><dt>' + T(r[0]) + '</dt><dd>' + T(r[1]) + '</dd></div>'; }).join('') + '</dl>');
    // the description: about three lines with "More"; on your own projects it sits behind "More"
    var moreBtn = '';
    if (desc) {
      var dOpen = !!S.desc[uid];
      if (own && !dOpen) moreBtn = '<button type="button" class="lk" data-act="desc" aria-expanded="false">' + ICON.chev + 'More</button>';
      else h.push('<div class="desc-w"><p class="desc' + (dOpen ? '' : ' is-clamp') + '">' + T(desc) + '</p>' +
        '<button type="button" class="lk" data-act="desc" aria-expanded="' + dOpen + '"' + (dOpen ? '' : ' hidden') + '>' + (dOpen ? 'Less' : 'More') + '</button></div>');
    }
    // what we changed on our copy: said ONCE, as the quiet note, with the before and after one click away
    var notes = notesOf(it);
    if (notes.length) {
      var fl = []; notes.forEach(function (c) { var f = str(c.field).toLowerCase(); if (f && fl.indexOf(f) < 0) fl.push(f); });
      h.push('<details class="chgs"><summary><span class="chg-note">' + T('Changed on our copy: ' + (fl.join(', ') || plural(notes.length, 'change'))) + '</span><span class="chg-o">' + ICON.chev + '</span></summary><div class="chgs-in">' + notes.map(function (c) {
        var dd = diff(str(c.before), str(c.after)), src = c.source || {}, u = safeURL(src.url);
        var sl = src.site ? (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(src.site) + '<span class="sr"> (opens in a new tab)</span></a>' : esc(src.site)) + (src.published ? ', ' + esc(dmy(src.published)) : '') : '';
        return '<div class="chg"><p class="chg-t">' + T(cap(c.field || 'A change')) + (c.when ? ' <span>' + T(when(c.when)) + '</span>' : '') + '</p><div class="cmp-g">' +
          '<div class="cmp-b"><p class="lbl">Before</p>' + (str(c.before) ? '<p>' + dd[0] + '</p>' : '<p class="is-empty">Empty</p>') + '</div><div class="cmp-a">' + ICON.arrow + '</div>' +
          '<div class="cmp-b is-new"><p class="lbl">Now</p>' + (str(c.after) ? '<p>' + dd[1] + '</p>' : '<p class="is-empty">Empty</p>') + '</div></div>' +
          (sl ? '<p class="chg-s">Source: ' + sl + '</p>' : '') + '</div>';
      }).join('') + '</div></details>');
    }
    var props = arr(it.answers).length ? [] : arr(it.proposals);   // a project that takes an answer itself: its changes have a block of their own under it
    if (props.length) h.push('<div class="props"><p class="lbl">' + T(props.length === 1 ? 'A change the weekly sweep proposes' : props.length + ' changes the weekly sweep proposes') + '</p>' +
      props.map(function (p) { var lp = liveProp(p); return itemHTML(entryOr(p.key), lp, groupFor(p.key, lp) || { group: lp.group || '', read_only: false }, true); }).join('') + '</div>');
    var links = [], dot = str(it.dot);
    if (dot === 'approximate') links.push('<p class="approx">' + ICON.pin + '<span>' + T(str(it.dot_note) || 'Its place on the map is approximate.') + '</span></p>');
    else if (dot === 'none') links.push('<p class="approx">' + ICON.pin + '<span>' + T('It has no place on the map yet.') + '</span></p>');
    if (it.project_id && dot !== 'none' && !offMap(it)) links.push('<a class="go" href="' + esc(mapLink(it.project_id)) + '"' + mapTarget() + '>' + ICON.pin + 'See it on the map</a>');
    // your own project's description behind "More" sits on one row with the way to the map
    if (moreBtn) links.unshift(moreBtn);
    if (links.length) h.push('<div class="golinks">' + links.join('') + '</div>');
    h.push(srcFace(it));
    var ev = evidenceHTML(it, FX.rest, uid);
    if (ev) h.push(ev);
    if (answered(it) || it.parked && S.kind !== 'lot') h.push('<button type="button" class="lk" data-act="expand" aria-expanded="true">' + ICON.chev + 'Hide the details</button>');
    return '<div class="it-main">' + h.join('') + '</div>';
  }
  /* the evidence, closed to one line that says what is inside; opened, each thing once. Never shown as fact, always
     with its source and its why. Nothing at all when the item has nothing to show (one of your own projects). */
  function evidenceHTML(it, rest, uid) {
    var words = str(it.words).replace(/^["\u201c]+/, '').replace(/["\u201d]+$/, '').trim();
    var src = arr(it.sources).filter(Boolean), cl = it.closest && typeof it.closest === 'object' && str(it.closest.name) ? it.closest : null;
    var judged = rest.some(function (r) { return /^judged by/i.test(r[0]); });
    var verdict = judged ? '' : str(it.verdict);
    if (!words && !src.length && !verdict && !str(it.tip) && !cl && !rest.length) return '';
    var h = [];
    var f = FOUND[it.words_found];
    if (words) h.push('<div class="q"><blockquote>' + T('\u201c' + words + '\u201d') + '</blockquote>' + (f ? '<span class="wf ' + f.c + '"><svg class="i" viewBox="0 0 16 16" aria-hidden="true">' + f.i + '</svg>' + esc(f.t) + '</span>' : '') + '</div>');
    if (src.length) h.push('<div class="src"><p class="lbl">' + (src.length > 1 ? 'Sources' : 'Source') + '</p><ul>' + src.map(function (s) {
      var u = safeURL(s.url), name = s.site || u || 'A source';
      var a = u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(name) + ICON.out + '<span class="sr"> (opens in a new tab)</span></a>' : '<span>' + esc(name) + '</span>';
      var meta = [s.published ? dmy(s.published) : '', STRENGTH[s.strength] || s.strength || ''].filter(Boolean).join(', ');
      return '<li>' + a + (meta ? '<span class="st">' + esc(meta) + '</span>' : '') + '</li>';
    }).join('') + '</ul></div>');
    var v = [];
    if (cl) v.push('<div><p class="lbl">Closest on your list</p><p>' + (cl.id ? '<a href="' + esc(mapLink(cl.id)) + '"' + mapTarget() + '>' + T(cl.name) + '</a>' : T(cl.name)) + '</p></div>');
    if (verdict) v.push('<div><p class="lbl">Our reading</p><p>' + T(cap(verdict)) + '</p></div>');
    if (str(it.tip)) v.push('<div><p class="lbl">What would tip it</p><p>' + T(it.tip) + '</p></div>');
    if (v.length) h.push('<div class="view">' + v.join('') + '</div>');
    if (str(it.why)) h.push('<div class="why"><p class="lbl">Why it is here</p><p>' + T(it.why) + '</p></div>');
    if (rest.length) h.push('<dl class="more-f">' + rest.map(function (r) { return '<div><dt class="lbl">' + T(r[0]) + '</dt><dd>' + T(r[1]) + '</dd></div>'; }).join('') + '</dl>');
    // the one closed line, in a few computed words
    var recs = src.filter(function (s) { return s.strength === 'record'; }).length, sum = [];
    if (words && !src.length) sum.push(f && it.words_found !== 'not checked' ? f.t + '.' : 'Their own words.');
    if (cl) sum.push('Closest on your list: ' + cl.name + '.');
    if (!sum.length) sum.push(verdict ? 'Our reading: ' + verdict + '.' : cap(rest.map(function (r) { return r[0]; }).slice(0, 3).join(', ').toLowerCase()) + '.');
    var on = !!S.ev[uid];
    return '<details class="ev" data-ev="' + esc(uid) + '"' + (on ? ' open' : '') + '><summary><span class="ev-h">More about this</span><span class="ev-s">' + T(sum.join(' ')) + '</span>' +
      '<span class="ev-o">' + ICON.chev + '</span></summary><div class="ev-in">' + h.join('') + '</div></details>';
  }
  /* ours beside proposed, what changed marked (struck out and underlined, never colour alone) */
  function cmpHTML(it) {
    var a = str(it.ours), b = str(it.proposed), d = diff(a, b);
    return '<div class="cmp"><p class="cmp-k">' + (it.field ? 'Would change: <b>' + T(it.field) + '</b>' : 'Would change') + '</p><div class="cmp-g">' +
      '<div class="cmp-b"><p class="lbl">On your list now</p>' + (a ? '<p>' + d[0] + '</p>' : '<p class="is-empty">Empty</p>') + '</div>' +
      '<div class="cmp-a">' + ICON.arrow + '</div>' +
      '<div class="cmp-b is-new"><p class="lbl">Proposed</p>' + (b ? '<p>' + d[1] + '</p>' : '<p class="is-empty">Empty</p>') + '</div></div></div>';
  }
  function diff(a, b) {
    var A = a.split(/\s+/).filter(Boolean), B = b.split(/\s+/).filter(Boolean), n = A.length, m = B.length, i, j;
    if (n * m > 40000) return [words(A, null, 'del'), words(B, null, 'ins')];
    var L = []; for (i = 0; i <= n; i++) L.push(new Array(m + 1).fill(0));
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var keepA = new Array(n).fill(false), keepB = new Array(m).fill(false);
    i = 0; j = 0;
    while (i < n && j < m) { if (A[i] === B[j]) { keepA[i] = keepB[j] = true; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    return [words(A, keepA, 'del'), words(B, keepB, 'ins')];
  }
  function words(W, keep, tag) {
    var out = '', on = false;
    W.forEach(function (w, k) {
      var mark = !keep || !keep[k], sep = k === 0 ? '' : (k === W.length - 1 ? '\u00a0' : ' ');
      if (mark && !on) { out += sep + '<' + tag + '>'; on = true; }
      else if (!mark && on) { out += '</' + tag + '>' + sep; on = false; }
      else out += sep;
      out += /\w-\w/.test(w) && w.length <= 30 ? '<span class="nb">' + esc(w) + '</span>' : esc(w);
    });
    if (on) out += '</' + tag + '>';
    return out;
  }
  /* a photo item's picture, fetched from the address the item gives and shown from memory (so it is asked once) */
  var PICS = {};
  function loadPics(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('img[data-pic]:not([src])'), function (img) {
      var u = img.getAttribute('data-pic');
      fetch(u, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error('picture ' + r.status); return r.blob(); })
        .then(function (b) { PICS[u] = PICS[u] || URL.createObjectURL(b); document.querySelectorAll('img[data-pic]').forEach(function (i) { if (i.getAttribute('data-pic') === u) i.src = PICS[u]; }); })
        .catch(function () { var f = img.closest('.pic-f'); if (f) f.classList.add('is-err'); });
    });
  }
  function picHTML(it) {
    var u = str(it.picture), ok = u.indexOf('/api/approve/picture?') === 0;
    var meta = [['Publisher', it.publisher], ['Caption', it.caption], ['Credit', it.credit]].filter(function (x) { return str(x[1]); });
    return '<div class="pic"><div class="pic-f' + (ok ? '' : ' is-err') + '">' + (ok ? '<img data-pic="' + esc(u) + '"' + (PICS[u] ? ' src="' + esc(PICS[u]) + '"' : '') + ' alt=""' + esc('The picture found for ' + (it.title || 'this project')) + '" decoding="async">' : '') +
      '<p class="pic-e">' + T('The picture could not be shown here.') + '</p></div>' +
      (meta.length ? '<dl>' + meta.map(function (x) { return '<div><dt class="lbl">' + x[0] + '</dt><dd>' + T(x[1]) + '</dd></div>'; }).join('') + '</dl>' : '') + '</div>';
  }

  /* -------------------------------------------------------------- deciding */
  function sideHTML(e, it, id, uid, g, nest) {
    var h = [], dec = it.decision || {}, a = dec.answer || '', can = canAct(e) && !it.applied, busy = S.busy[uid];
    var answers = arr(it.answers).filter(function (x) { return x === 'yes' || x === 'no' || x === 'edit'; });
    if (it.parked) h.push(parkHTML(e, it, id, uid, busy, can));
    else if (a) {
      // ANSWERED: "Approved" (or "You said no") with a quiet Undo
      h.push('<div class="dec' + (a === 'no' ? ' is-no' : '') + '"><p class="lbl">' + (it.applied ? 'Answered and applied' : 'Your answer') + '</p>' + decWords(it, dec) +
        (dec.note ? '<p class="dec-n">' + TL('Note: ' + dec.note) + '</p>' : dec.noted ? '<p class="dec-n">' + T('A note is saved with it.') + '</p>' : '') +
        '<p class="dec-w">' + T(byLine(dec)) + '</p></div>');
      if (!e.applied && !it.applied && !isFailed(e) && undoable(dec)) h.push('<button type="button" class="lk" data-act="undo"' + (can && !busy ? '' : ' disabled') + '>' + (busy === 'undo' ? 'Undoing...' : 'Undo') + '</button>');
      if (S.local && !S.note[uid] && xRec('note', e.key, it.item)) h.push(noteHTML(e, it, id, uid, busy, can));
      // a ruling for the standard: only a new project's yes or no (contract section 5), by default only the partner's;
      // never on the online copy
      if (it.kind === 'candidate' && (a === 'yes' || a === 'no') && can && S.canWrite && !S.local) {
        if (dec.by === 'partner' || S.more[uid] || S.rul[uid]) h.push(rulingHTML(e, it, uid, can));
        else h.push('<button type="button" class="lk" data-act="more" aria-expanded="false">' + T('More') + '</button>');
      }
    } else if (!writable() && !e.applied && !it.applied && !(g && g.read_only) && Object.keys(it.answer_labels || {}).length) {
      // a copy that can only be read: what each answer would do, with no button that cannot be pressed
      var ks = ['yes', 'no', 'edit'].filter(function (x) { return it.answer_labels[x]; });
      h.push('<p class="off is-wait">' + T('Answering is not open in this copy.') + '</p>');
      var dz = ks.map(function (x) { var t = answerText(it, x); return t.does ? '<p><b>' + T(t.label) + ':</b> ' + T(t.does) + '</p>' : ''; }).join('');
      if (dz) h.push('<div class="does">' + dz + '</div>');
      if (onYesHere(e, it, nest)) h.push('<p class="onyes">' + T(it.on_yes) + '</p>');
    } else if (e.applied || it.applied) {
      h.push('<p class="off">' + T('Not answered before the changes were applied. It takes no more answers.') + '</p>');
    } else if (!answers.length || (g && g.read_only)) {
      h.push('<p class="off is-wait">' + T('Nothing to decide yet') + '</p>');
    } else {
      var hasYes = answers.indexOf('yes') >= 0, hasNo = answers.indexOf('no') >= 0, hasEd = answers.indexOf('edit') >= 0;
      // no plain yes here: the value field is open at once, and Approve takes the typed value
      var needVal = !hasYes && hasEd, PK = canPark(e, it), no = answerText(it, 'no').label;
      if (PK) no = no.replace(/^No, /, '').replace(/^\w/, function (c) { return c.toUpperCase(); });
      if (needVal && !S.edit[uid]) S.edit[uid] = { v: str(it.proposed), auto: true };
      var ed = hasEd ? S.edit[uid] : null, EL = (it.answer_labels || {}).edit;
      if (needVal) h.push('<p class="need">' + ICON.info + '<span>' + T(needWhy(it, g)) + '</span></p>');
      if (ed) h.push('<div class="fld"><label for="' + id + '-ed">' + T(it.field ? 'The right value for ' + it.field : EL || 'The right value') + '</label><textarea id="' + id + '-ed" data-in="edit" maxlength="500" rows="2"' + (busy || !can ? ' disabled' : '') + '>' + esc(ed.v) + '</textarea></div>');
      // THE ONE GREEN BUTTON
      if (ed && !needVal) h.push('<p class="need">' + ICON.info + '<span>' + T('Approve takes the value you type above.') + '</span></p>');
      if (ed) h.push('<button type="button" class="btn ok ans-b" data-act="edit-save"' + (!busy && ed.v.trim() && can ? '' : ' disabled') + '>' + (busy === 'edit' ? 'Saving...' : 'Approve') + '</button>');
      else if (hasYes) h.push('<button type="button" class="btn ok ans-b" data-act="answer" data-a="yes"' + (can && !busy ? '' : ' disabled') + '>' + (busy === 'yes' ? 'Saving...' : PK ? (it.kind === 'listed' ? 'Keep on the map' : 'Add to the map') : 'Approve') + '</button>');
      var wt = hasYes ? waitOf(e.key, it.item) : '';
      if (wt) h.push('<p class="wait-y">' + T(wt) + '</p>');
      var dy = hasYes ? answerText(it, 'yes').does : hasEd ? answerText(it, 'edit').does : '';
      if (dy && (hasYes || hasEd)) h.push('<p class="does-y">' + T(dy) + '</p>');
      // THREE CHOICES ON A NEW PROJECT (the partner, 2026-12-22): add it, leave it out, or park it until more is known
      if (PK) h.push('<div class="two"><button type="button" class="btn" data-act="answer" data-a="no"' + (can && !busy ? '' : ' disabled') + '>' + T(busy === 'no' ? 'Saving...' : no) + '</button>' +
        '<button type="button" class="btn" data-act="park"' + (can && !busy ? '' : ' disabled') + '>' + (busy === 'park' ? 'Saving...' : 'Parking lot') + '</button></div>');
      if (!hasYes && !hasEd && hasNo) h.push('<button type="button" class="btn ans-b" data-act="answer" data-a="no"' + (can && !busy ? '' : ' disabled') + '>' + T(busy === 'no' ? 'Saving...' : answerText(it, 'no').label) + '</button>');
      // the quiet ways: the no in the data's own words, a value of your own, a note
      var q = [];
      if (hasNo && !PK && (hasYes || hasEd)) q.push('<button type="button" class="lk" data-act="answer" data-a="no"' + (can && !busy ? '' : ' disabled') + '>' + T(busy === 'no' ? 'Saving...' : answerText(it, 'no').label) + '</button>');
      if (hasYes && hasEd && !ed) q.push('<button type="button" class="lk" data-act="answer" data-a="edit"' + (can && !busy ? '' : ' disabled') + '>' + T(EL || 'Type the right value') + '</button>');
      if (ed && !ed.auto) q.push('<button type="button" class="lk" data-act="edit-cancel"' + (busy ? ' disabled' : '') + '>' + T('Cancel the value') + '</button>');
      var nt = noteHTML(e, it, id, uid, busy, can);
      if (nt && nt.indexOf('<div') !== 0) q.push(nt);
      if (q.length) h.push('<div class="quiet">' + q.join('') + '</div>');
      if (nt && nt.indexOf('<div') === 0) h.push(nt);
      var dn = hasNo && (hasYes || hasEd) ? answerText(it, 'no') : null;
      if (dn && dn.does) h.push('<p class="does-q"><b>' + T(PK ? no : dn.label) + ':</b> ' + T(dn.does) + '</p>');
      if (PK) h.push('<p class="does-q"><b>Parking lot:</b> ' + T(it.kind === 'listed' ? 'It comes off the map and waits in the Parking lot until you decide.' : 'It stays off the map and waits in the Parking lot until you decide.') + '</p>');
      if (onYesHere(e, it, nest)) h.push('<p class="onyes">' + T(it.on_yes) + '</p>');
    }
    if (S.err[uid]) h.push(S.svc && S.fail[uid] ? '<p class="err" role="alert"><b>' + (S.fail[uid].half ? 'One step is left. Try again.' : 'Not saved. Try again.') + '</b>' + T(S.err[uid]) + '</p>' : '<p class="err" role="alert"><b>Not saved</b>' + T(S.err[uid]) + '</p>');
    return h.join('');
  }
  /* a parked project: since when, why, what is missing, and the ways out of the lot */
  function parkHTML(e, it, id, uid, busy, can) {
    var P = it.parked, w = wordsOf(P, xUid('park', e.key, it.item)), miss = missingOf(e, it), off = can && !busy ? '' : ' disabled', lot = S.kind === 'lot';
    var h = '<div class="dec is-lot"><p class="lbl">Parking lot</p><p class="dec-a">' + ICON.park + '<span>Parked</span></p>' + (w ? '<p class="dec-n">' + TL('Note: ' + w) + '</p>' : P.noted ? '<p class="dec-n">' + T('A note is saved with it.') + '</p>' : '') +
      '<p class="dec-w">' + T('Since ' + when(P.when || localWhen(P.at))) + '</p></div>';
    freshOf(it).forEach(function (n) { h += '<p class="fresh"><b>New information, ' + esc(dm(n.when)) + '</b>' + T(n.text) + (safeURL(n.url) ? ' <a href="' + esc(n.url) + '" target="_blank" rel="noopener">' + esc(str(n.site) || 'Source') + '<span class="sr"> (opens in a new tab)</span></a>' : '') + '</p>'; });
    if (lot && miss) h += '<p class="does-y"><b>Still missing:</b> ' + T(miss + '.') + '</p>';
    if (lot) h += '<button type="button" class="btn ok ans-b" data-act="answer" data-a="yes"' + off + '>' + (busy === 'yes' ? 'Saving...' : it.kind === 'listed' ? 'Put back on the map' : 'Add to the map') + '</button>' +
      (waitOf(e.key, it.item) ? '<p class="wait-y">' + T(waitOf(e.key, it.item)) + '</p>' : '') +
      '<div class="two"><button type="button" class="btn" data-act="answer" data-a="no"' + off + '>' + (busy === 'no' ? 'Saving...' : it.kind === 'listed' ? 'Take it off' : 'Leave it out') + '</button>' +
      '<button type="button" class="btn" data-act="unpark"' + off + '>' + (busy === 'unpark' ? 'Moving...' : 'Back to waiting') + '</button></div>';
    var nt = noteHTML(e, it, id, uid, busy, can), box = nt.indexOf('<div') === 0;
    h += (box ? nt : '') + (lot && box ? '' : '<div class="quiet">' + (lot ? '' : '<button type="button" class="lk" data-act="unpark"' + off + '>' + (busy === 'unpark' ? 'Undoing...' : 'Undo') + '</button>') + (box ? '' : nt) + '</div>');
    return h;
  }
  /* the answer as it reads once given: "Approved", "Approved with your value", "You said no" (with the data's words) */
  function decWords(it, d) {
    var a = d.answer;
    if (a === 'yes') return '<p class="dec-a">' + ICON.done + '<span>Approved</span></p>';
    if (a === 'edit') return '<p class="dec-a">' + ICON.done + '<span>' + T('Approved with your value') + '</span></p>' + (d.value ? '<p class="dec-v">' + T('\u201c' + d.value + '\u201d') + '</p>' : '');
    if (a === 'no') { var l = answerText(it, 'no').label; return '<p class="dec-a">' + ICON.x + '<span>' + T(S.svc ? 'Declined' : 'You said no') + '</span></p>' + (l && !/^no$/i.test(l) ? '<p class="dec-v is-q">' + T(l) + '</p>' : ''); }
    return '<p class="dec-a"><span>' + T(answerText(it, a).label) + '</span></p>';
  }
  function decShort(it, d) {
    var a = d.answer;
    return a === 'yes' ? 'Approved' : a === 'edit' ? 'Approved with your value' + (d.value ? ': \u201c' + d.value + '\u201d' : '') : a === 'no' ? (S.svc ? 'Declined' : 'You said no') : answerText(it, a).label;
  }
  /* who and when: on the online copy "Answered" (with the service "Saved") and the time, never a person */
  function byLine(d) {
    if (S.local || PUBLIC) return d.local ? (S.svc ? 'Saved' : 'Answered') + (d.when ? ', ' + when(d.when) : '') : 'Answered before this copy was made' + (d.when ? ', ' + when(d.when) : '');
    return cap([d.by ? 'answered by ' + (WHO[d.by] || d.by) : '', d.when ? when(d.when) : ''].filter(Boolean).join(', ')) || 'Answer recorded';
  }
  /* on the online copy only an answer given in this browser (or saved on the service) can be taken back there */
  function undoable(d) { return !S.local || !!d.local; }
  /* why a line takes no plain yes, in a few words */
  function needWhy(it, g) {
    var R = readings(it);
    if (!str(it.proposed) && R.length > 1) return 'The two readings put it differently: type the right value to approve it.';
    if (!str(it.proposed)) return 'No single value was found: type the right one to approve it.';
    if (g && /one reader/i.test(str(g.group))) return 'Only one reader found this: check the value, then approve it.';
    return 'A plain yes is not enough here: check the value, then approve it.';
  }
  /* on_yes on the card: only where its group does not already print it once at the top, and never twice with a
     line that already says the same */
  function onYesHere(e, it, nest) {
    var s = str(it.on_yes); if (!s) return false;
    var D = it.answer_does || {};
    return !Object.keys(D).some(function (k) { return str(D[k]) === s; });
  }
  /* the reason box: open with its hint where the data asks for a reason, else behind a quiet link. On the online copy a
     note is saved by itself ("Save note"), with or without an answer; what is typed and not saved goes with the answer */
  function noteHTML(e, it, id, uid, busy, can) {
    if (!writable()) return '';
    var n = S.note[uid], want = it.want_note === true && !it.parked, sv = S.local ? xRec('note', e.key, it.item) : null, off = busy || can === false ? ' disabled' : '';
    if (want && !n && !sv) n = S.note[uid] = { open: true, v: '' };
    if (n && n.open) {
      var hint = str(it.note_hint), has = !!n.v.trim();
      return '<div class="fld"><label for="' + id + '-nt">' + (want ? 'Your reason' : it.parked ? 'What are we waiting for? (optional)' : S.local ? 'Your note' : 'A note, sent with your answer') + '</label><textarea id="' + id + '-nt" class="is-note" data-in="note" maxlength="500" rows="2"' +
        (hint ? ' placeholder="' + esc(cap(hint)) + '"' : '') + off + '>' + esc(n.v) + '</textarea>' +
        '<p class="fld-max" role="status"' + (n.v.length >= MAXL ? '' : ' hidden') + '>' + T('A note holds 500 letters at most.') + '</p>' +
        (S.local ? '<div class="nt-b"' + (want && !has ? ' hidden' : '') + '><button type="button" class="btn sm" data-act="note-save"' + (has && !off ? '' : ' disabled') + '>' + (busy === 'note' ? 'Saving...' : 'Save note') + '</button>' +
          (want ? '' : '<button type="button" class="lk" data-act="note-cancel"' + off + '>Cancel</button>') + '</div>' + (sv ? '<p class="nt-l">' + T('Saving replaces the note you have now.') + '</p>' : '') : '') + '</div>';
    }
    if (sv) {
      var w = wordsOf(sv, xUid('note', e.key, it.item));
      return '<div class="nt"><p class="nt-h">' + ICON.done + '<span>' + T('Note saved' + (sv.when ? ', ' + when(sv.when) : '')) + '</span></p>' + (w ? '<p class="dec-n">' + TL('\u201c' + w + '\u201d') + '</p>' : '') +
        (answered(it) || it.parked ? '' : '<p class="nt-l">' + T('This project still needs your answer.') + '</p>') +
        '<div class="quiet"><button type="button" class="lk" data-act="note"' + off + '>Change it</button><button type="button" class="lk" data-act="note-remove"' + off + '>' + (busy === 'unnote' ? 'Removing...' : 'Remove') + '</button></div></div>';
    }
    return '<button type="button" class="lk" data-act="note"' + off + '>Add a note</button>';
  }
  function rulingHTML(e, it, uid, can) {
    var R = S.rul[uid];
    if (!R) return '<button type="button" class="lk" data-act="ruling"' + (can ? '' : ' disabled') + '>Use this answer as a ruling for the standard</button>';
    if (R.busy === 'preview') return '<p class="off">Getting the ruling ready...</p>';
    var d = R.d || {}, r = d.ruling || {};
    var rows = [['Name', r.name], ['Kind', r.kind], ['Cost', r.cost], ['Answer', r.answer], ['Why', r.why]].filter(function (x) { return str(x[1]); });
    var dl = rows.length ? '<dl>' + rows.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + T(x[1]) + '</dd>'; }).join('') + '</dl>' : (d.text ? '<div class="txt">' + lines(d.text) + '</div>' : '');
    if (R.done) return '<div class="rul"><p class="ok-l">' + T('Added to your standard as a ruling.') + '</p>' + dl + '</div>';
    return '<div class="rul"><h5>' + T('The ruling it would make') + '</h5>' + dl + '<p class="off">' + T('Nothing changes until you confirm. A ruling should be your own answer, or the owner\u2019s when it speaks for you.') + '</p>' +
      (R.err ? '<p class="err" role="alert"><b>Not made</b>' + T(R.err) + '</p>' : '') +
      '<div class="row2"><button type="button" class="btn pri" data-act="ruling-commit"' + (R.busy ? ' disabled' : '') + '>' + (R.busy === 'commit' ? 'Saving...' : 'Make it a ruling') + '</button><button type="button" class="btn" data-act="ruling-cancel"' + (R.busy ? ' disabled' : '') + '>Cancel</button></div></div>';
  }
  function lines(t) { return String(t || '').split('\n').map(function (l) { return '<div>' + (l.trim() ? T(l) : '') + '</div>'; }).join(''); }

  function groupFor(key, it) { var run = S.runs[key], r = null; if (run && it) groupsOf(run).forEach(function (g) { if (g.group === it.group) r = g; }); return r; }
  /* draw EVERY copy of one stored decision again from the one record; `from` is the copy that was used, which keeps
     the focus */
  function cardDraw(uid, from, focusSel) {
    var els = Array.prototype.slice.call(document.querySelectorAll('.it[data-uid="' + cssq(uid) + '"]')), back = null;
    els.forEach(function (el) {
      if (!document.contains(el)) return;
      var key = el.getAttribute('data-key'), item = el.getAttribute('data-item'), nest = el.getAttribute('data-nest') === '1';
      var e = entryOr(key), it = findItem(key, item); if (!it) return;
      var g = groupFor(key, it) || (nest ? { group: it.group || '', read_only: false } : null);
      var tmp = document.createElement('div'); tmp.innerHTML = itemHTML(e, it, g, nest);
      var nu = tmp.firstChild; el.parentNode.replaceChild(nu, el);
      loadPics(nu); clampCheck(nu);
      if (el === from) back = nu;
    });
    if (back && focusSel) { var f = back.querySelector(focusSel); if (f && !f.disabled) { try { f.focus({ preventScroll: true }); } catch (x) { f.focus(); } } }
    return back;
  }
  function headDraw(key) {
    var e = entry(key), el = document.getElementById(cid(key, 'rh')); if (!e || !el) return;
    var tmp = document.createElement('div'); tmp.innerHTML = headHTML(e);
    el.parentNode.replaceChild(tmp.firstChild, el);
  }
  /* after ANY change: every count on the page from the one record */
  function afterChange() {
    Object.keys(S.runs).forEach(headDraw);
    gwDraw(); kindsDraw(); if (cats()) topDraw(); footDraw(); totalDraw(); postCount();
  }
  /* the sets that hold a copy of this stored decision and have been read: they are read again after an answer */
  function setsOf(uid, key) {
    var ks = [key], m = /^(.*)\|/.exec(uid); if (m && ks.indexOf(m[1]) < 0) ks.push(m[1]);
    var rv = reviewEntry(); if (rv && ks.indexOf(rv.key) < 0) ks.push(rv.key);
    return ks.filter(function (k) { return !!S.runs[k]; });
  }

  /* the online copy: the same rules as the server's (an answer the item takes, a value on an edit, 500 letters at
     most), kept in this browser; every copy of the line is drawn again and every count moves at once */
  var MAXL = 500;
  function decideHere(key, item, answer, value, from) {
    var uid = uidOf(key, item), it = findItem(key, item), e = entryOr(key);
    if (!it || !canAct(e) || it.applied) return;
    var note = answer ? typed(uid) : '', why = '', had = str((it.decision || {}).note);
    value = answer === 'edit' ? String(value || '').trim() : '';
    if (answer && arr(it.answers).indexOf(answer) < 0) why = 'This line does not take that answer.';
    else if (answer === 'edit' && !value) why = 'Type the value first: approving with your own value needs one.';
    else if (value.length > MAXL) why = 'The value is too long: ' + MAXL + ' letters at most, and it has ' + value.length + '.';
    else if (note.length > MAXL) why = 'The note is too long: ' + MAXL + ' letters at most, and it has ' + note.length + '.';
    if (why) { S.err[uid] = why; cardDraw(uid, from, '[data-act="edit-save"], [data-act="answer"]'); return; }
    if (S.busy[uid]) return;
    from = busyOn(uid, answer || 'undo', from);
    (answer ? ansSave(key, item, answer, value, note) : ansUndo(key, item)).then(function (r) {
      if (!r.ok) return { r: r, fail: { answer: answer, value: value } };
      delete S.edit[uid]; draftDrop(uid);
      // a note that went with an answer comes back to its box when the answer is taken back: never lost
      if (!answer && had) { S.note[uid] = { open: true, v: had }; draftKeep(uid, had); }
      if (!answer || !xRec('park', key, item)) return { r: r };
      return xSave('park', key, item, '', '').then(function (p) { return p.ok ? { r: r } : { r: { ok: false, why: 'Your answer is saved. Taking the project out of the parking lot did not go through.' }, fail: { op: 'unpark', half: true } }; });
    }).then(function (o) {
      busyOff(uid, key, item, o, from, o.r.ok ? (answer ? '[data-act="undo"], [data-act="expand"]' : '[data-act="answer"], [data-act="edit-save"]') : '[data-act="edit-save"], [data-act="answer"], [data-act="undo"]');
    });
  }
  /* with the service: "Saving..." on the button until the service has said ok; nothing is shown as saved before that */
  function busyOn(uid, what, from) {
    delete S.err[uid]; S.busy[uid] = what;
    if (S.svc) { from = cardDraw(uid, from) || from; footDraw(); }
    return from;
  }
  function busyOff(uid, key, item, o, from, focusSel) {
    delete S.busy[uid];
    if (o.r.ok) delete S.fail[uid];
    else { S.err[uid] = o.r.why || SVC_DOWN; S.fail[uid] = Object.assign({ key: key, item: item }, o.fail); }   // the typed words stay
    relive(key, item);
    cardDraw(uid, from, focusSel);
    afterChange();
  }
  /* park, take back from the lot, save a note, remove it: "park" of an answered project takes its answer back first */
  function xDo(op, key, item, from) {
    var uid = uidOf(key, item), it = findItem(key, item), e = entryOr(key), v = typed(uid);
    if (!S.local || !it || it.applied || !canAct(e) || S.busy[uid] || op === 'park' && !canPark(e, it) || op === 'note' && !v) return;
    if (v.length > MAXL) { S.err[uid] = 'The note is too long: ' + MAXL + ' letters at most, and it has ' + v.length + '.'; cardDraw(uid, from); return; }
    var back = op === 'unpark' && it.parked ? wordsOf(it.parked, xUid('park', key, item)) : '', L = LOCAL[uid];
    from = busyOn(uid, op, from);
    var go = op === 'park' ? (L && L.answer ? ansUndo(key, item) : Promise.resolve({ ok: true })).then(function (r) { return r.ok ? xSave('park', key, item, 'yes', v) : r; })
      : op === 'unpark' ? xSave('park', key, item, '', '') : op === 'note' ? xSave('note', key, item, 'yes', v) : xSave('note', key, item, '', '');
    go.then(function (r) {
      if (r.ok) {
        if (op === 'park' || op === 'note') draftDrop(uid);
        if (op === 'park') { delete S.edit[uid]; delete S.exp[uid]; if (!v && !xRec('note', key, item)) S.note[uid] = { open: true, v: '' }; }   // the box "What are we waiting for?", to fill or leave
        if (op === 'unpark') { if (S.note[uid] && !v) delete S.note[uid]; if (back && !v) { S.note[uid] = { open: true, v: back }; draftKeep(uid, back); } }
      }
      busyOff(uid, key, item, { r: r, fail: { op: op } }, from, op === 'park' ? '[data-act="unpark"]' : op === 'note' ? '.nt [data-act="note"]' : op === 'unpark' ? '[data-act="park"]' : '[data-act="note"]');
      if (r.ok && op === 'unpark' && S.kind === 'lot') { listKeep(function () { listDraw(); }); try { $('list').focus({ preventScroll: true }); } catch (x) { /* old browsers */ } }
    });
  }
  /* every answer that did not save, sent again (the foot's Try again) */
  function retryFailed() {
    Object.keys(S.fail).forEach(function (uid) {
      var f = S.fail[uid], card = document.querySelector('.it[data-uid="' + cssq(uid) + '"]');
      if (f.op) xDo(f.op, f.key, f.item, card); else decideHere(f.key, f.item, f.answer, f.value, card);
    });
  }
  /* the key and id to send back for one stored decision, exactly as in the data: a daily find as the review set holds
     it ("review" and "2026-12-21/daily/NEW-6") when that set holds it, a proposal with its own key and item */
  function printKey(key, item) {
    var m = /^(\d{4}-\d{2}-\d{2}\/daily)$/.exec(key), rv = reviewEntry(), run = rv && S.runs[rv.key];
    if (m && run && run.items.some(function (x) { return x.item === key + '/' + item; })) return { key: rv.key, item: key + '/' + item };
    return { key: key, item: item };
  }
  function decide(key, item, answer, value, from) {
    if (S.local) { decideHere(key, item, answer, value, from); return; }
    var uid = uidOf(key, item), it = findItem(key, item), e = entryOr(key);
    if (!it || S.busy[uid] || !canAct(e)) return;
    var n = S.note[uid], note = answer && n && n.open ? n.v.trim() : '';
    S.busy[uid] = answer || 'undo'; delete S.err[uid];
    from = cardDraw(uid, from) || from;
    post('/api/approve/decide', { key: key, item: item, answer: answer, value: answer === 'edit' ? value : '', note: note, by: S.by, token: S.token }).then(function (r) {
      if (r.ok) {
        if (r.j.item && r.j.item.item === item) { note1(key, r.j.item); replaceItem(key, r.j.item); }
        if (r.j.run) mergeEntry(r.j.run);
        delete S.edit[uid]; delete S.note[uid]; delete S.rul[uid]; delete S.more[uid];
      } else S.err[uid] = r.why;
      var ks = setsOf(uid, key);
      return ks.reduce(function (p, k) { return p.then(function () { return reread(k, uid); }); }, Promise.resolve()).then(function () { return r; });
    }).then(function (r) {
      delete S.busy[uid];
      cardDraw(uid, from, r.ok ? (answer ? '[data-act="undo"], [data-act="expand"]' : '[data-act="answer"]') : '[data-act="answer"], [data-act="edit-save"], [data-act="undo"]');
      afterChange();
    });
  }
  /* ---- APPROVE ALL (contract section 10; the partner's note, 2026-12-22) ----
     One quiet button in the count panel of the two tabs that take answers. It covers the tab's open lines that take a
     plain yes, at most BATCH at a time (the service takes 300 changes from one place in 15 minutes: a batch and its Undo
     fit). Left for a person: a line that needs a typed value, a card with a note, the Maybes, the parked ones. It asks
     first, and says what it does to the total cost and which cards look like one subject. Saved one after another; what
     did not save stays open; "Undo all" takes back only what is still as this batch left it. */
  var BATCH = 100, BATCH_K = 'vdm-approve-batch';
  function allList(kind) {
    var o = { yes: [], value: 0, noted: 0, maybe: waitingIn(kind, true) };
    if (!S.local) return o;
    // in the page's own order: the tab's groups as they stand, so the first batch is what is seen first
    var C = catOf(kind), rv = reviewEntry(), at = {};
    if (C && rv) S.runs[rv.key].items.forEach(function (it) { at[it.item] = arr(C.groups).indexOf(it.group); });
    openList(kind, false).map(function (x, i) { return { x: x, i: i, g: x.pj in at ? at[x.pj] : 99 }; }).sort(function (a, b) { return a.g - b.g || a.i - b.i; }).map(function (o) { return o.x; }).forEach(function (x) {
      if (!canAct(x.e)) return;
      if (arr(x.it.answers).indexOf('yes') < 0) o.value++;
      else if (typed(x.uid) || xRec('note', x.key, x.it.item) || S.edit[x.uid] && !S.edit[x.uid].auto) o.noted++;
      else o.yes.push({ key: x.key, item: x.it.item, uid: x.uid, it: x.it, prop: x.prop });
    });
    return o;
  }
  function usd(t) { var m = /\$\s*([\d,.]+)\s*(billion|million|b\b|m\b)?/i.exec(String(t || '')); if (!m) return 0; var n = parseFloat(m[1].replace(/,/g, '')) || 0, u = (m[2] || '').charAt(0).toLowerCase(); return u === 'b' ? n * 1e9 : u === 'm' ? n * 1e6 : n; }
  function usdText(n) { var a = Math.abs(n); return '$' + (a >= 1e9 ? (Math.round(a / 1e8) / 10).toFixed(1).replace(/\.0$/, '') + '\u00a0billion' : a >= 1e6 ? Math.round(a / 1e6) + '\u00a0million' : Math.round(a).toLocaleString('en-US')); }
  /* the lines of a batch that change a cost on the map, the largest first */
  function costMoves(list) {
    return list.map(function (x) {
      var pk = printKey(x.key, x.item), c = PENDING && (PENDING[pk.key + '|' + pk.item] || PENDING[x.key + '|' + x.item]), y = c && c.yes || {};
      var to = y.set && y.set.fields && y.set.fields.cost !== undefined ? y.set.fields.cost : y.add && y.add.properties ? y.add.properties.cost : null;
      if (to === null || to === undefined) return null;
      var a = y.set ? usd(x.it.ours) : 0, b = usd(to); return a === b ? null : { title: x.it.title, a: a, b: b, d: b - a };
    }).filter(Boolean).sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); });
  }
  /* NEW PROJECTS THAT LOOK LIKE ONE SUBJECT: a capital-letter name in one's title that the other's words use too (NBA), or
     at least three telling words shared by two titles. A hint to look first, never a verdict; the open Maybes are looked at
     too, since the same project may sit there. */
  var COMMON = /^(vegas|project|projects|phase|road|street|avenue|boulevard|drive|center|centre|improvements|north|south|east|west|park|with|from|near|development|working|title|county|clark|city|downtown|historic|district|between|that|this|replacement|expansion|renovation)$/;
  function sameSubject(list, kind) {
    var isNew = function (it) { return /^(candidate|bulletin candidate|listed)$/.test(it.kind); };
    var pool = list.filter(function (x) { return !x.prop && isNew(x.it); }).map(function (x) { return { it: x.it, maybe: false }; })
      .concat(openList(kind, true).filter(function (x) { return !x.prop && isNew(x.it); }).map(function (x) { return { it: x.it, maybe: true }; }));
    pool.forEach(function (x) {
      x.t = str(x.it.title); x.all = x.t + ' ' + str(x.it.description) + ' ' + factText(x.it, /^what it is$/i);
      x.w = x.t.toLowerCase().split(/[^a-z0-9]+/).filter(function (w, i, A) { return w.length > 3 && !COMMON.test(w) && A.indexOf(w) === i; });
    });
    var out = [], used = {};
    pool.forEach(function (x, i) {
      if (used[i]) return;
      var caps = (x.t.match(/\b[A-Z]{3,}\b/g) || []).filter(function (c) { return !/^(UNLV|SDR|LAS|LLC)$/.test(c); });
      var g = [i]; pool.forEach(function (y, j) {
        if (j === i || used[j]) return;
        var byCaps = caps.some(function (c) { return new RegExp('\\b' + c + '\\b').test(y.all); }), n = x.w.filter(function (w) { return y.w.indexOf(w) >= 0; }).length;
        if (byCaps || n >= 3) g.push(j);
      });
      if (g.length < 2 || !g.some(function (j) { return !pool[j].maybe; })) return;
      g.forEach(function (j) { used[j] = true; }); out.push(g.map(function (j) { return pool[j]; }));
    });
    return out;
  }
  function allAsk() {
    if (!S.local || S.batch && S.batch.run) return;
    var kind = S.kind, go = function () { S.ask = { kind: kind, o: allList(kind) }; if (S.ask.o.yes.length || S.ask.o.value || S.ask.o.noted) sheetOpen('all'); else { S.ask = null; listKeep(function () { listDraw(); }); afterChange(); } };
    // with the service: read the answers once more first, so nothing the other person has just answered is in it
    if (!S.svc) { go(); return; }
    ansLoad().then(function (r) { if (r.ok) go(); else { S.ask = { kind: kind, o: { yes: [], value: 0, noted: 0, maybe: 0 }, why: r.why }; sheetOpen('all'); } });
  }
  function allGo(again) {
    var B = S.batch, kind = S.ask ? S.ask.kind : B && B.kind;
    if (B && B.run) return;
    var todo = again && B ? B.left : allList(kind).yes.slice(0, BATCH).map(function (x) { return { key: x.key, item: x.item, uid: x.uid }; });
    if (!todo.length) return;
    S.batch = { kind: kind, run: 'yes', n: todo.length, i: 0, ok: again && B ? B.ok : [], left: [], why: '', stop: false, when: '' };
    S.ask = null; allDraw(); batchLine(); totalDraw();
    batchStep(todo, function (x) { return ansSave(x.key, x.item, 'yes', '', ''); }, function (x) {
      return isOpen(entryOr(x.key), findItem(x.key, x.item), null);                     // answered meanwhile: left as it is
    }, function (x) { x.at = (LOCAL[x.uid] || {}).at; S.batch.ok.push(x); });
  }
  function allUndo() {
    var B = S.batch; if (!B || B.run || !B.ok.length) return;
    var todo = B.ok; B.run = 'undo'; B.n = todo.length; B.i = 0; B.ok = []; B.left = []; B.why = ''; B.stop = false; B.back = 0; B.kept = 0;
    if (S.sheet !== 'all') sheetOpen('all'); else allDraw();
    batchLine(); totalDraw();
    batchStep(todo, function (x) { return ansUndo(x.key, x.item); }, function (x) {
      var L = LOCAL[x.uid], same = L && L.answer === 'yes' && L.at === x.at; if (!same) B.kept++; return same;   // changed since: not ours to take back
    }, function () { B.back++; });
  }
  /* one after another; three failures in a row, a full service or Stop end it, and the rest is kept for "Try again" */
  function batchStep(todo, send, still, did) {
    var B = S.batch, bad = 0;
    (function next() {
      if (B.stop || bad >= 3 || B.i >= todo.length) { B.left = B.left.concat(todo.slice(B.i)); batchEnd(); return; }
      var x = todo[B.i];
      if (!still(x)) { B.i++; next(); return; }
      send(x).then(function (r) {
        B.i++;
        if (r.ok) { bad = 0; relive(x.key, x.item); delete S.err[x.uid]; delete S.fail[x.uid]; did(x); }
        else { bad = r.status === 429 || r.status === 401 ? 3 : bad + 1; B.left.push(x); B.why = r.why; }
        if (S.sheet === 'all') allBar(); batchLine(); next();
      });
    })();
  }
  function batchEnd() {
    var B = S.batch;
    if (B.run === 'undo') { B.ok = B.left; B.done = 'undo'; } else B.done = 'yes';
    B.run = ''; B.when = stamp(new Date()); batchKeep();
    listKeep(function () { listDraw(); }); afterChange();
    if (S.sheet === 'all') { allDraw(); try { $('sheet-in').focus({ preventScroll: true }); } catch (x) { /* old browsers */ } }
    batchLine();
  }
  /* the last batch stays undoable for this visit, across a reload */
  function batchKeep() { var B = S.batch; try { if (B && B.ok.length) sessionStorage.setItem(BATCH_K, JSON.stringify({ kind: B.kind, ok: B.ok, when: B.when, set: S.setKey })); else sessionStorage.removeItem(BATCH_K); } catch (e) { /* this page only */ } }
  function batchBack() {
    if (S.batch || !S.local) return;
    try {
      var o = JSON.parse(sessionStorage.getItem(BATCH_K) || 'null'); if (!o || o.set !== S.setKey) return;
      var ok = arr(o.ok).filter(function (x) { var L = LOCAL[x.uid]; return L && L.answer === 'yes' && L.at === x.at; });
      if (ok.length) S.batch = { kind: o.kind, run: '', done: 'yes', n: ok.length, i: ok.length, ok: ok, left: [], why: '', when: o.when };
    } catch (e) { /* nothing kept */ }
  }
  /* the one line under the count panel: a batch under way, or the last one with its Undo */
  function batchLine() {
    var el = $('batch'), B = S.batch;
    if (!el) { el = document.createElement('div'); el.id = 'batch'; el.className = 'batch'; el.setAttribute('role', 'status'); $('banner').parentNode.insertBefore(el, $('banner')); }
    var on = !!B && S.state === '' && (!!B.run || B.ok.length > 0 || B.left.length > 0);
    el.hidden = !on; if (!on) { el.innerHTML = ''; return; }
    if (B.run) { el.innerHTML = '<span>' + T((B.run === 'undo' ? 'Taking back ' : 'Approving ') + Math.min(B.i + 1, B.n) + ' of ' + B.n + '...') + '</span><button type="button" class="lk" data-act="all-show">Show</button>'; return; }
    el.innerHTML = ICON.done + '<span>' + T((B.ok.length ? B.ok.length + ' approved together' + (B.when ? ', ' + when(B.when) : '') + '.' : '') + (B.left.length && B.done === 'yes' ? ' ' + B.left.length + ' not saved.' : '')) + '</span>' +
      (B.left.length && B.done === 'yes' ? '<button type="button" class="lk" data-act="all-again">Try again</button>' : '') + (B.ok.length ? '<button type="button" class="lk" data-act="all-undo">Undo all</button>' : '') +
      '<button type="button" class="batch-x" data-act="all-hide" aria-label="Hide this line">' + ICON.x + '</button>';
  }
  function allBar() { var B = S.batch, f = document.querySelector('.all-f'), n = $('all-n'); if (f) f.style.width = Math.round(B.i / B.n * 100) + '%'; if (n) n.textContent = Math.min(B.i, B.n) + ' of ' + B.n; }
  function allDraw() {
    var A = S.ask, B = S.batch, h = ['<button type="button" class="sh-x" data-act="sheet-close" aria-label="Close">' + ICON.x + '</button>'], f = [];
    var head = function (t, p) { h.push('<header class="sh-h"><h2 id="sheet-h">' + T(t) + '</h2>' + (p ? '<p>' + T(p) + '</p>' : '') + '</header>'); };
    if (A && A.why) { head('This could not start', A.why); f.push('<button type="button" class="btn" data-act="sheet-close">Close</button>'); }
    else if (A) {
      var o = A.o, now = o.yes.slice(0, BATCH), rest = o.yes.length - now.length, nw = now.filter(function (x) { return !x.prop; }), ch = now.length - nw.length;
      var fresh = nw.filter(function (x) { return x.it.kind !== 'listed' && x.it.kind !== 'removed'; }).length, kept = nw.length - fresh;
      if (!now.length) head('Nothing to approve together', 'What is left here needs a look at each one.');
      else {
        head('Approve ' + (now.length === 1 ? 'this one' : (rest ? 'the first ' : 'all ') + now.length) + '?', 'Your approvals show on the map right away, for everyone who opens it.');
        h.push('<ul class="all-l">' + [[ch, plural(ch, 'change') + ' to projects on the map'], [fresh, plural(fresh, 'new project') + ' to add'], [kept, plural(kept, 'project') + ' to leave as ' + (kept === 1 ? 'it is' : 'they are')]].filter(function (x) { return x[0]; }).map(function (x) { return '<li>' + T(x[1]) + '</li>'; }).join('') + '</ul>');
        var wt = now.filter(function (x) { return waitOf(x.key, x.item); }).length;
        if (wt) h.push('<p class="nt-l all-w">' + T((wt === now.length ? 'None of them shows' : wt === 1 ? 'One of the new ones does not show' : wt + ' of the new ones do not show') + ' on the map yet: a fact, most often the place, has to be proven first.') + '</p>');
        var M = costMoves(now), d = M.reduce(function (n, x) { return n + x.d; }, 0);
        if (M.length) h.push('<section class="sh-s all-c"><h3>' + T(d ? 'The total disclosed cost goes ' + (d > 0 ? 'up' : 'down') + ' by ' + usdText(d) : 'The total disclosed cost stays the same') + '</h3><ul>' + M.slice(0, 6).map(function (x) { return '<li><span>' + T(x.title) + '</span><b>' + T((x.a ? usdText(x.a) : 'Not disclosed') + ' to ' + (x.b ? usdText(x.b) : 'not disclosed')) + '</b></li>'; }).join('') + '</ul>' + (M.length > 6 ? '<p class="nt-l">' + T('and ' + (M.length - 6) + ' smaller ones') + '</p>' : '') + '</section>');
        var G = sameSubject(now, A.kind);
        if (G.length) h.push('<section class="sh-s all-s"><h3>' + T(G.length === 1 ? 'These may be the same project' : 'Some of these may be the same project') + '</h3>' + G.map(function (g) { return '<ul>' + g.map(function (x) { return '<li>' + T(x.t) + (x.maybe ? ' <span>' + T('under Maybes, not included') + '</span>' : '') + '</li>'; }).join('') + '</ul>'; }).join('') + '</section>');
      }
      var out = [rest ? rest + ' more: up to ' + BATCH + ' go at a time, so press Approve all again' : '', o.value ? plural(o.value, 'line') + ' that ' + (o.value === 1 ? 'needs' : 'need') + ' a value typed in' : '', o.noted ? plural(o.noted, 'card') + ' with a note on ' + (o.noted === 1 ? 'it' : 'them') : '', o.maybe ? o.maybe + ' under Maybes' : ''].filter(Boolean);
      if (out.length) h.push('<section class="sh-s all-o"><h3>Not included</h3><ul>' + out.map(function (x) { return '<li>' + T(x) + '</li>'; }).join('') + '</ul></section>');
      if (now.length) h.push('<p class="sh-n">' + T('You can take them all back afterwards with one press.') + '</p>');
      f.push('<button type="button" class="btn" data-act="sheet-close">' + (now.length ? 'Cancel' : 'Close') + '</button>');
      if (now.length) f.push('<button type="button" class="btn ok" data-act="all-go">' + T('Approve ' + now.length) + '</button>');
    } else if (B && B.run) {
      head(B.run === 'undo' ? 'Taking them back' : 'Approving', 'Each one is saved by itself. You can close this and keep looking.');
      h.push('<div class="all-p"><span class="all-t"><i class="all-f" style="width:' + Math.round(B.i / B.n * 100) + '%"></i></span><b id="all-n">' + B.i + ' of ' + B.n + '</b></div>');
      f.push('<button type="button" class="btn" data-act="all-stop"' + (B.stop ? ' disabled' : '') + '>' + (B.stop ? 'Stopping...' : 'Stop') + '</button>');
    } else if (B) {
      if (B.done === 'undo') head(B.back ? B.back + ' taken back' : 'Nothing was taken back', (B.back ? (B.back === 1 ? 'It is' : 'They are') + ' waiting for approval again.' : '') + (B.kept ? ' ' + B.kept + ' had a newer answer and ' + (B.kept === 1 ? 'was' : 'were') + ' left as ' + (B.kept === 1 ? 'it is.' : 'they are.') : ''));
      else head(B.ok.length ? B.ok.length + ' approved' : 'Nothing was approved', B.ok.length ? (S.svc || S.src === 'static' ? 'The map shows them the next time it opens or reloads.' : '') : '');
      if (B.left.length) h.push('<p class="err" role="alert"><b>' + T(B.left.length + (B.done === 'undo' ? ' could not be taken back.' : ' not saved. They are still open.')) + '</b>' + (B.why ? T(B.why) : 'It was stopped before them.') + '</p>');
      if (B.done === 'yes' && B.ok.length) f.push('<button type="button" class="lk" data-act="all-undo">Undo all</button>');
      if (B.left.length) f.push('<button type="button" class="btn" data-act="' + (B.done === 'undo' ? 'all-undo' : 'all-again') + '">Try again</button>');
      f.push('<button type="button" class="btn ok" data-act="sheet-close">Done</button>');
    }
    h.push('<div class="sh-f">' + f.join('') + '</div>');
    $('sheet-in').innerHTML = h.join('');
  }
  function replaceItem(key, it) {
    var run = S.runs[key]; if (!run) return;
    run.items = run.items.map(function (x) { return x.item === it.item ? it : x; });
  }
  /* read a set again (after every POST and on coming back): every stored decision that changed is drawn again in
     every place it shows, except `skip` (drawn by the caller) */
  function reread(key, skip) {
    var before = {}, sig = function (k, it) { var L = LIVE[uidOf(k, it.item)]; return JSON.stringify([it, L]); };
    function each(run, fn) { (run ? run.items : []).forEach(function (it) { fn(key, it); arr(it.proposals).forEach(function (p) { fn(p.key, p); }); }); }
    each(S.runs[key], function (k, it) { before[uidOf(k, it.item)] = sig(k, it); });
    return loadRun(key).then(function (run) {
      each(run, function (k, it) { var u = uidOf(k, it.item); if (u !== skip && before[u] !== sig(k, it)) cardDraw(u); });
    }, function () { /* the set stays as it was; the answer already shown stands */ });
  }

  function ruling(key, item, commit, from) {
    var uid = uidOf(key, item), R = S.rul[uid] || (S.rul[uid] = {});
    if (R.busy) return;
    R.busy = commit ? 'commit' : 'preview'; delete R.err;
    from = cardDraw(uid, from) || from;
    var body = { key: key, item: item, token: S.token }; if (commit) body.commit = true;
    post('/api/approve/ruling', body).then(function (r) {
      if (r.ok) { R.d = r.j; if (commit) R.done = r.j.added !== false; }
      else if (!commit) { delete S.rul[uid]; S.err[uid] = r.why; }
      else R.err = r.why;
      return reread(key, uid);
    }).then(function () { if (S.rul[uid]) delete S.rul[uid].busy; cardDraw(uid, from, commit ? '.rul .btn, .rul' : '[data-act="ruling-commit"], [data-act="ruling"]'); afterChange(); });
  }

  function openRun(key) {
    if (S.opening[key]) return;
    S.opening[key] = true; delete S.runErr[key];
    listKeep(function () { listDraw(); });
    loadRun(key).then(function () { S.open[key] = true; }, function (e) { S.runErr[key] = (e && e.why) || 'This could not be read.'; })
      .then(function () {
        delete S.opening[key];
        listKeep(function () { listDraw(); });
        var sec = document.querySelector('.run[data-key="' + cssq(key) + '"]');
        if (sec) { var h = sec.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (x) { h.focus(); } } }
        pickView(); footDraw();
      });
  }
  function cssq(s) { return String(s).replace(/["\\]/g, '\\$&'); }
  /* redraw the list without the window jumping */
  function listKeep(fn) { var y = window.pageYOffset; fn(); window.scrollTo(0, y); }

  /* -------------------------------------------------------------- the foot bar */
  function pickView() {
    if (!S.idx || S.state) { S.inView = null; S.inSweeps = false; return; }
    var secs = $('list').querySelectorAll('.run[data-key]'), line = window.innerHeight * 0.45, on = null;
    for (var i = 0; i < secs.length; i++) { if (!on) on = secs[i]; if (secs[i].getBoundingClientRect().top <= line) on = secs[i]; }
    var key = on ? on.getAttribute('data-key') : null, sw = !!(on && on.closest('.sweeps'));
    if (key !== S.inView || sw !== S.inSweeps) { S.inView = key; S.inSweeps = sw; footDraw(); }
  }
  /* the tab's answers, in their own words, and what is still open by the one rule (the same as the tab's badge) */
  function tallies() {
    var list = tabItems(S.kind).filter(function (x) { return !x.pl.more; }), words = [], count = {}, und = 0, pj = {};
    list.forEach(function (x) {
      var a = x.it.decision && x.it.decision.answer;
      if (!a) { if (isOpen(x.e, x.it, x.g)) { und++; pj[x.pj] = true; } return; }
      var w = answerText(x.it, a).tally;
      if (!(w in count)) { count[w] = 0; words.push(w); }
      count[w]++;
    });
    var np = Object.keys(pj).length, hasProps = list.some(function (x) { return x.prop; });
    var last = { w: OPEN_W() + (S.kind === 'wait' && hasProps && und && np > 1 ? ', in ' + np + ' projects' : ''), n: und };
    var done = words.reduce(function (n, w) { return n + count[w]; }, 0), all = done + und;
    var prog = writable() && all ? [{ w: 'of ' + all + ' answered', n: done }] : [];
    return prog.concat(words.map(function (w) { return { w: w, n: count[w] }; })).concat([last]);
  }
  /* the whole page's numbers: every tab's things that take an answer (the closed lines' apart), answered and still open;
     "open" is the one total at the top */
  function pageNums() {
    var done = 0, open = 0;
    if (!cats()) return { done: 0, open: totalWaiting() };
    countedKinds().forEach(function (k) {
      tabItems(k.k).forEach(function (x) { if (x.pl.more) return; if (isOpen(x.e, x.it, x.g)) open++; else if (answered(x.it) && !x.it.applied && takes(x.e, x.it, x.g)) done++; });
    });
    return { done: done, open: open };
  }
  /* a weekly run's lines approved and not yet applied: Preview is offered only when there is one */
  function approvedIn(key) {
    var run = S.runs[key]; if (!run) return 0;
    return run.items.filter(function (raw) { var it = cur(key, raw), a = it.decision && it.decision.answer; return !it.applied && (a === 'yes' || a === 'edit'); }).length;
  }
  /* a weekly run applied in part: "2 applied, last on Dec 21 at 9:15 pm" (a run fully done says "Applied" instead) */
  function partWords(e) {
    if (!e || e.applied || e.sweep !== 'weekly' || !e.applied_when) return '';
    var n = +e.applied_count || 0;
    return (n ? n + ' applied' : 'Applied in part') + ', last on ' + when(e.applied_when);
  }
  /* the weekly runs still open for answers and applying, newest first (the index's order) */
  function openWeekly() { return (S.idx ? S.idx.runs : []).filter(function (e) { return e.sweep === 'weekly' && !e.applied && !isFailed(e); }); }
  /* Preview (and, after it, Apply in the sheet) for one weekly run: offered only when it has an approved line not
     applied yet, or a preview of it is under way. `where` is 'head' (the run's own head) or 'foot' (the site tab). */
  function pvActs(e, where) {
    if (!e || e.sweep !== 'weekly' || !S.canWrite || e.applied || isFailed(e) || !S.runs[e.key]) return '';
    var pv = S.pv && S.pv.key === e.key ? S.pv : null, n = approvedIn(e.key);
    if (!n && !pv) return '';
    var a = '';
    if (where === 'foot' && openWeekly().length > 1) a += '<p class="ft-l">' + T(sweepName(e) + ', ' + dm(e.date) + (partWords(e) ? ': ' + partWords(e) : '')) + '</p>';
    else if (where === 'foot' && partWords(e)) a += '<p class="ft-l">' + T(cap(partWords(e))) + '</p>';
    if (pv && pv.err) a += '<p class="' + (where === 'foot' ? 'ft-l ' : 'rh-msg ') + 'is-err" role="alert">' + T(pv.err) + '</p>';
    else if (!S.canApply) a += '<p class="' + (where === 'foot' ? 'ft-l' : 'rh-msg') + '">' + T(LINE_ELSEWHERE) + '</p>';
    a += '<button type="button" class="btn pri' + (where === 'head' ? ' sm' : '') + '" data-act="preview" data-key="' + esc(e.key) + '"' + (pv && pv.busy ? ' disabled' : '') + '>' + (pv && pv.busy ? 'Preparing the preview...' : 'Preview what will change') + '</button>';
    return where === 'head' ? '<div class="rh-act">' + a + '</div>' : a;
  }
  function footDraw() {
    var foot = $('foot');
    if (!S.idx || S.state || !S.local && !tabItems(S.kind).length && !(entry(S.inView) || {}).applied) { foot.hidden = true; HTML.style.setProperty('--foot', '0px'); totalDraw(); return; }
    var e = entry(S.inView), a = '';
    // the foot speaks about the tab in view. On "On your site today" it offers Preview for the newest open weekly run
    // (answers given on a project's card are applied from there); on "New, for your approval" it never offers
    // Preview or Apply. The weekly run's own head, under "The sweeps behind this", offers its Preview on either tab.
    // Only the older layout without tabs from the data (the bridge) still speaks about the run in view.
    var runInView = e && e.sweep !== 'review' && !cats();
    if (S.svc) a = svcFoot();
    else if (S.local) a = sendFoot();
    else if (!S.canWrite) a = '<p class="ft-l">' + T(LINE_READONLY) + '</p>';
    else if (cats()) { if (S.kind === 'wait') a = pvActs(openWeekly()[0], 'foot'); }
    else if (runInView) {
      var nm = sweepName(e) + ', ' + dm(e.date);
      if (isFailed(e)) a = '<p class="ft-l">' + T(nm + ': it did not finish, so there is nothing to decide.') + '</p>';
      else if (e.sweep === 'daily') a = '<p class="ft-l">' + T(nm + ': an answer here records your opinion. It adds nothing to your list.') + '</p>';
      else if (e.applied) a = '<p class="ft-l">' + T(nm + ': its approved changes were applied' + (e.applied_when ? ' ' + when(e.applied_when) : '') + '.') + '</p>';
      else if (S.kind === 'wait') a = pvActs(e, 'foot');
    }
    // ONE NUMBER (the owner, 2026-12-22): the foot speaks about the whole page, "1 of 171 answered"
    // THE FOOT (the owner, 2026-12-22): only what can be done; no tally (the numbers are in the count panel)
    if (!S.local) a = S.canWrite ? a : '';
    if (!a) { foot.hidden = true; HTML.style.setProperty('--foot', '0px'); totalDraw(); return; }
    foot.innerHTML = '<div class="ft-a">' + a + '</div>';
    foot.classList.toggle('is-slim', S.svc);
    foot.hidden = false;
    HTML.style.setProperty('--foot', foot.offsetHeight + 'px');
    totalDraw();                                       // the top line and the foot always say the same number
  }


  /* -------------------------------------------------------------- the online copy: "Send my answers" */
  function longDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? FULLM[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1] : String(s || ''); }
  /* "2 answers, 1 note and 3 parked": what is stored, each kind by its own word */
  function keptWords(L) {
    var c = { a: 0, note: 0, park: 0 }; L.forEach(function (x) { var k = xOf(x.item); c[k ? k.w : 'a']++; });
    var w = [c.a ? plural(c.a, 'answer') : '', c.note ? plural(c.note, 'note') : '', c.park ? c.park + '\u00a0parked' : ''].filter(Boolean);
    return w.length > 1 ? w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1] : w[0] || '';
  }
  function sendFoot() {
    var L = Object.keys(LOCAL).map(function (u) { return LOCAL[u]; });
    return '<p class="ft-l">' + T(L.length ? keptWords(L) + ' not sent yet' : 'Nothing answered yet') + '</p>' +
      '<button type="button" class="btn ok" data-act="send">Send my answers</button>';
  }
  /* with the service the foot shows only what needs doing now: answers that did not save, and the offer of the
     earlier ones kept in this browser; nothing else (no foot at all when there is nothing to do) */
  function svcFoot() {
    var a = '', nf = Object.keys(S.fail).filter(function (u) { return !S.busy[u]; }).length, busy = Object.keys(S.fail).some(function (u) { return S.busy[u]; });
    if (nf || busy) a += '<p class="ft-l is-err">' + T(busy && !nf ? 'Saving again...' : plural(nf, 'change') + ' not saved.') + '</p>' +
      '<button type="button" class="btn sm" data-act="retry-failed"' + (busy ? ' disabled' : '') + '>Try again</button>';
    var O = S.offer, n = O.list.length;
    if (n || O.busy) {
      var l = O.busy ? 'Saving your earlier answers...' : O.why ? (O.saved ? plural(O.saved, 'answer') + ' saved. ' : '') + plural(n, 'answer') + ' not saved: ' + O.why
        : plural(n, 'answer') + ' you gave earlier ' + (n === 1 ? 'is' : 'are') + ' not saved yet.';
      a += '<p class="ft-l' + (O.why ? ' is-err' : '') + '">' + T(l) + '</p>' +
        '<button type="button" class="btn ok sm" data-act="offer-save"' + (O.busy ? ' disabled' : '') + '>' + (O.busy ? 'Saving...' : O.why ? 'Try again' : n === 1 ? 'Save your earlier answer' : 'Save your ' + n + ' earlier answers') + '</button>';
    }
    return a;
  }
  /* every stored answer in the page's order: the tabs as the data lists them, the review set's order inside (a project's
     proposals after it), then the sweeps' own runs, then anything stored that this set no longer shows */
  function sendOrder() {
    var out = [], seen = {}, rv = reviewEntry(), run = rv && S.runs[rv.key];
    function add(key, it) { [uidOf(key, it.item), xUid('park', key, it.item), xUid('note', key, it.item)].forEach(function (u) { if (seen[u] || !LOCAL[u]) return; seen[u] = true; out.push({ uid: u, L: LOCAL[u], it: it }); }); }
    if (run) {
      var order = kindList().map(function (k) { return k.k; }), rank = function (x) { var i = order.indexOf(x.tab || ''); return i < 0 ? order.length : i; };
      run.items.map(function (x, i) { return { x: x, i: i }; }).sort(function (a, b) { return rank(a.x) - rank(b.x) || a.i - b.i; })
        .forEach(function (o) { add(rv.key, o.x); arr(o.x.proposals).forEach(function (p) { add(p.key, liveProp(p)); }); });
    }
    (S.idx ? S.idx.runs : []).forEach(function (e) { if (e.key !== (rv && rv.key) && S.runs[e.key]) S.runs[e.key].items.forEach(function (x) { add(e.key, x); }); });
    Object.keys(LOCAL).forEach(function (u) { if (!seen[u]) { seen[u] = true; out.push({ uid: u, L: LOCAL[u], it: null }); } });
    return out;
  }
  /* one line per answer, readable by a person and read back by a program:
     <project name>[, <field>]: <answer words>[ "<value>"][. Note: "<note>"]. [<run key> <item id>] */
  function sendLine(x) {
    var L = x.L, it = x.it, lab = xOf(L.item) ? str(L.label) : it ? str((it.answer_labels || {})[L.answer]) : '';
    lab = lab || str(L.label) || answerText(it || {}, L.answer).label;
    var title = (it && str(it.title)) || str(L.title) || 'A project', field = it ? str(it.field) : str(L.field);
    var one = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
    var pk = L.key && L.item ? { key: L.key, item: L.item } : { key: x.uid.split('|')[0], item: x.uid.split('|').slice(1).join('|') };
    return one(title) + (field ? ', ' + one(field) : '') + ': ' + one(lab) + (L.answer === 'edit' && str(L.value) ? ' "' + one(L.value) + '"' : '') +
      (str(L.note) ? '. Note: "' + one(L.note) + '"' : '') + '. [' + pk.key + ' ' + pk.item + ']';
  }
  function sendText(list, date) {
    return 'Answers to the Vegas Dev Map approvals, ' + longDate(date) + ', ' + plural(list.length, 'answer').replace('\u00a0', ' ') + '\n\n' + list.map(sendLine).join('\n');
  }
  function setDate() { return S.idx ? str(S.idx.made) || str(reviewEntry() && reviewEntry().as_of) || str(S.idx.list && S.idx.list.as_of) : ''; }
  var SUBJ = 'Answers to the Vegas Dev Map approvals';
  function sendDraw() {
    var old = S.sheet === 'older', list = old ? olderAnswers() : sendOrder(), n = list.length;
    var text = n ? sendText(list, old ? String(S.older[0] || '').slice(STORE_P.length) : setDate()) : '';
    var h = ['<button type="button" class="sh-x" data-act="sheet-close" aria-label="Close">' + ICON.x + '</button>'];
    h.push('<header class="sh-h"><h2 id="sheet-h">' + (old ? 'Your earlier answers' : 'Send my answers') + '</h2><p>' +
      T(n ? (old ? keptWords(list.map(function (x) { return x.L; })) + ' from an earlier version of this page.' : keptWords(list.map(function (x) { return x.L; })) + ' not sent yet. Send them by any of the ways below: nothing is sent by this page itself.') : 'You have not answered anything yet. Your answers show here as you give them.') + '</p></header>');
    var nt = old ? '' : notesDraw(); if (nt) h.push('<div class="sh-notes">' + nt + '</div>');
    if (n) {
      h.push('<label class="sr" for="send-tx">Your answers as text</label><textarea class="send-tx" id="send-tx" readonly rows="' + Math.min(12, n + 3) + '">' + esc(text) + '</textarea>');
      var mail = 'mailto:?subject=' + encodeURIComponent(SUBJ) + '&body=' + encodeURIComponent(text), ways = [];
      if (typeof navigator.share === 'function') ways.push('<button type="button" class="btn ok" data-act="share">Share</button>');
      ways.push('<button type="button" class="btn' + (ways.length ? '' : ' ok') + '" data-act="copy" aria-describedby="copied">' + (S.copied ? 'Copied' : 'Copy') + '</button>');
      if (mail.length <= 1800) ways.push('<a class="btn" href="' + esc(mail) + '" data-act="mail" data-mail="' + mail.length + '">Email</a>');
      h.push('<div class="ways">' + ways.join('') + '</div>');
      h.push('<p class="sh-n" id="copied" role="status">' + (S.copied && S.said ? T(S.said) : '') + '</p>');
      if (mail.length > 1800) h.push('<p class="sh-n is-long">' + T('Too long for an email link: copy the text and paste it into an email.') + '</p>');
    }
    var f = [];
    if (n && !old) f.push(S.clearAsk ? '<p class="ft-l">' + T('Clear ' + keptWords(list.map(function (x) { return x.L; })) + '? This cannot be undone.') + '</p><button type="button" class="btn" data-act="clear-no">Keep them</button><button type="button" class="btn warn" data-act="clear-yes">Yes, clear them</button>'
      : '<button type="button" class="lk" data-act="clear-ask">Clear all my answers</button>');
    if (n && old) f.push(S.clearAsk ? '<p class="ft-l">' + T('Clear the earlier answers? This cannot be undone.') + '</p><button type="button" class="btn" data-act="clear-no">Keep them</button><button type="button" class="btn warn" data-act="older-clear-yes">Yes, clear them</button>'
      : '<button type="button" class="lk" data-act="clear-ask">Clear them</button>');
    if (!S.clearAsk) f.push('<button type="button" class="btn" data-act="sheet-close">Close</button>');
    h.push('<div class="sh-f">' + f.join('') + '</div>');
    $('sheet-in').innerHTML = h.join('');
  }
  function sendCopy() {
    var ta = $('send-tx'); if (!ta) return;
    var done = function () { S.copied = Date.now(); S.said = 'Copied. Paste it into a message to us.'; sendRedraw('[data-act="copy"]'); setTimeout(function () { if (Date.now() - S.copied >= 1900) { S.copied = 0; if (S.sheet) sendRedraw(); } }, 2000); };
    var fall = function () { try { ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length); if (document.execCommand('copy')) { done(); return; } } catch (e) { /* below */ } var c = $('copied'); if (c) c.textContent = 'Select the text above and copy it.'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done, fall); else fall();
  }
  function sendShare() {
    var ta = $('send-tx'); if (!ta || typeof navigator.share !== 'function') return;
    try { navigator.share({ title: SUBJ, text: ta.value }).then(function () { sendSaid('Shared.'); }, function () { /* a cancelled share is not an error */ }); } catch (e) { /* the browser said no */ }
  }
  /* one plain line after a way out was used, for a few seconds; the answers stay until cleared */
  function sendSaid(s) {
    var c = $('copied'); if (c) c.textContent = s;
    var at = Date.now(); S.saidAt = at;
    setTimeout(function () { if (S.saidAt === at) { var c2 = $('copied'); if (c2 && !S.copied) c2.textContent = ''; } }, 6000);
  }
  function sendRedraw(focusSel) {
    var sc = $('sheet-in').scrollTop; sendDraw(); $('sheet-in').scrollTop = sc;
    var f = focusSel && $('sheet-in').querySelector(focusSel); if (f) { try { f.focus({ preventScroll: true }); } catch (x) { f.focus(); } }
  }
  /* every answer kept in this browser cleared: every card and count drawn again */
  function clearAll() {
    LOCAL = {}; storeSave(); S.clearAsk = false; S.batch = null; batchKeep(); batchLine();
    Object.keys(S.runs).forEach(function (k) { ingest(k, S.runs[k]); });
    S.edit = {}; S.note = {}; S.err = {}; MINE = {}; DRAFT = {}; boxSet(MINE_K, MINE); boxSet(DRAFT_K, DRAFT);
    listKeep(function () { listDraw(); }); afterChange(); sendRedraw('[data-act="sheet-close"]');
  }

  /* -------------------------------------------------------------- preview and apply (weekly runs only) */
  function preview(key) {
    var e = entry(key); if (!e || e.sweep !== 'weekly' || !S.canWrite || (S.pv && S.pv.busy)) return;
    var again = !$('sheet').hidden;
    S.pv = { key: key, busy: true };
    headDraw(key); footDraw();
    if (again) { $('sheet-in').innerHTML = '<div class="sh-h"><h2 id="sheet-h">What will change</h2><p>Getting a new preview...</p></div><div class="sh-f"></div>'; }
    post('/api/approve/preview', { key: key, token: S.token }).then(function (r) {
      return reread(key).then(function () { return r; });
    }).then(function (r) {
      S.pv.busy = false;
      if (r.ok) { S.pv.d = r.j; afterChange(); if (again) { sheetDraw(); $('sheet-in').focus(); } else sheetOpen(); }
      else { S.pv.err = r.why; headDraw(key); footDraw(); if (again) sheetClose(); }
    });
  }
  function apply() {
    var pv = S.pv; if (!pv || !pv.d || pv.applying || !S.canApply) return;
    var n = arr(pv.d.changes).length;
    pv.applying = true; delete pv.aerr; sheetDraw();
    post('/api/approve/apply', { key: pv.key, token: S.token, confirm: 'apply ' + n + ' changes' }).then(function (r) {
      if (r.ok) pv.done = r.j; else pv.aerr = r.why;
      return quietIndex().then(function () {
        var ks = [pv.key].concat(Object.keys(S.runs).filter(function (k) { return k !== pv.key; }));
        return ks.reduce(function (p, k) { return p.then(function () { return reread(k); }); }, Promise.resolve());
      });
    }).then(function () {
      pv.applying = false;
      sheetDraw();
      listKeep(function () { listDraw(); });
      kindsDraw(); topDraw(); pickView(); footDraw(); postCount();
      var f = $('sheet-in').querySelector('.sh-f .btn.pri') || $('sheet-in').querySelector('.sh-f .btn'); if (f) f.focus();
    });
  }
  function titleOf(key, item) { var it = findItem(key, item); return it ? it.title : ''; }
  function sheetDraw() {
    var pv = S.pv, e = entry(pv.key), d = pv.d || {}, h = [];
    var name = sweepName(e) + ', ' + dmy(e.date);
    h.push('<button type="button" class="sh-x" data-act="sheet-close" aria-label="Close">' + ICON.x + '</button>');
    if (pv.done) {
      var n = +pv.done.applied || 0;
      h.push('<header class="sh-h"><h2 id="sheet-h">' + T('Applied ' + plural(n, 'change')) + '</h2><p>' + T(name) + '</p></header>');
      h.push('<p class="donebox">' + T(LINE_APPLIED) + '</p>');
      if (pv.done.text) h.push('<section class="sh-s"><h3>What the program said</h3><div class="txt">' + lines(pv.done.text) + '</div></section>');
      h.push('<div class="sh-f"><button type="button" class="btn pri" data-act="sheet-close">Close</button></div>');
    } else {
      var ch = arr(d.changes), rw = arr(d.reword), rf = arr(d.refused);
      h.push('<header class="sh-h"><h2 id="sheet-h">What will change</h2><p>' + T(name + '. Nothing has changed yet.') + '</p></header>');
      h.push('<section class="sh-s"><h3>Changes<b>' + ch.length + '</b></h3>' + (ch.length ? ch.map(function (c) {
        var dd = diff(str(c.before), str(c.after));
        return '<div class="chg"><p class="chg-t">' + T(c.title || c.project_id || '') + (c.field ? ' <span>' + T(c.field) + '</span>' : '') + '</p><div class="cmp-g">' +
          '<div class="cmp-b"><p class="lbl">Before</p>' + (str(c.before) ? '<p>' + dd[0] + '</p>' : '<p class="is-empty">Empty</p>') + '</div><div class="cmp-a">' + ICON.arrow + '</div>' +
          '<div class="cmp-b is-new"><p class="lbl">After</p>' + (str(c.after) ? '<p>' + dd[1] + '</p>' : '<p class="is-empty">Empty</p>') + '</div></div>' +
          (c.source ? '<p class="chg-s">' + T('Source: ' + c.source) + '</p>' : '') + '</div>';
      }).join('') : '<p class="none">' + T('No approved changes yet.') + '</p>') + '</section>');
      if (rw.length) h.push('<section class="sh-s"><h3>Wording to write<b>' + rw.length + '</b></h3>' + rw.map(function (x) {
        if (typeof x === 'string') return '<div class="chg"><p>' + T(x) + '</p></div>';
        return '<div class="chg"><p class="chg-t">' + T(x.title || x.project_id || '') + (x.field ? ' <span>' + T(x.field) + '</span>' : '') + '</p><div class="cmp-g">' +
          '<div class="cmp-b"><p class="lbl">Now</p>' + (str(x.before) ? '<p>' + T(x.before) + '</p>' : '<p class="is-empty">Empty</p>') + '</div><div class="cmp-a">' + ICON.arrow + '</div>' +
          '<div class="cmp-b is-new"><p class="lbl">New wording</p>' + (str(x.after) ? '<p>' + T(x.after) + '</p>' : '<p class="is-empty">Still to be written by a person</p>') + '</div></div>' +
          (x.source ? '<p class="chg-s">' + T('Source: ' + x.source) + '</p>' : '') + '</div>';
      }).join('') + '</section>');
      // list_changed_since_sweep: a line you approved was refused because its own value changed on the list since
      // the sweep. Said beside the refused line: the one whose reason speaks of a change, else every refused line.
      var chg = !!d.list_changed_since_sweep, byWhy = rf.filter(function (x) { return x.changed === true || /chang/i.test(str(x.why)); });
      var CHG = 'Not applied: this value changed on the list since the sweep.';
      if (chg && !rf.length) h.push('<div class="warnbox" role="alert">' + ICON.warn + '<div>' + T('A value you approved changed on the list since the sweep, so it is not applied.') + '</div></div>');
      if (rf.length) h.push('<section class="sh-s"><h3>Lines it will not take<b>' + rf.length + '</b></h3>' + rf.map(function (x) {
        var said = chg && (byWhy.length ? byWhy.indexOf(x) >= 0 : true);
        return '<div class="chg"><p class="chg-t">' + T(titleOf(pv.key, x.item) || x.item || '') + '</p>' + (said ? '<p class="err"><b>' + T(CHG) + '</b>' + (str(x.why) ? T(x.why) : '') + '</p>' : '<p class="err">' + T(x.why || '') + '</p>') + '</div>';
      }).join('') + '</section>');
      var u = +d.undecided || 0, no = +d.said_no || 0;
      h.push('<p class="sh-n">' + T((u ? plural(u, 'line') + ' not answered yet: they stay open for later.' : 'Every line is answered.') + (no ? ' ' + no + ' answered no: they change nothing.' : '')) + '</p>');
      if (d.text) h.push('<details class="sh-tx"><summary>' + ICON.chev + 'The whole preview as text</summary><div class="txt">' + lines(d.text) + '</div></details>');
      var f = [];
      if (pv.aerr) f.push('<p class="err" role="alert"><b>Not applied</b>' + T(pv.aerr) + '</p>', '<button type="button" class="btn" data-act="preview" data-key="' + esc(pv.key) + '">See the preview again</button>');
      if (!S.canApply) f.push('<p class="ft-l">' + T(LINE_ELSEWHERE) + '</p>');
      else if (!ch.length) f.push('<p class="ft-l">' + T('Nothing approved to apply yet.') + '</p>');
      f.push('<button type="button" class="btn" data-act="sheet-close">Close</button>');
      if (S.canApply && ch.length && !e.applied && !pv.aerr) f.push('<button type="button" class="btn pri" data-act="apply"' + (pv.applying ? ' disabled' : '') + '>' + (pv.applying ? 'Applying...' : 'Apply ' + ch.length + ' approved change' + (ch.length === 1 ? '' : 's')) + '</button>');
      h.push('<div class="sh-f">' + f.join('') + '</div>');
    }
    $('sheet-in').innerHTML = h.join('');
  }
  var sheetFrom = null;
  function sheetOpen(mode) {
    sheetFrom = document.activeElement;
    S.sheet = mode || 'pv'; S.clearAsk = false; S.copied = 0;
    if (S.sheet === 'pv') sheetDraw(); else if (S.sheet === 'all') allDraw(); else sendDraw();
    $('sheet').hidden = false;
    ['main', 'foot', 'hdr'].forEach(function (k) { $(k).inert = true; });
    HTML.style.overflow = 'hidden';
    $('sheet-in').scrollTop = 0;
    try { $('sheet-in').focus({ preventScroll: true }); } catch (x) { $('sheet-in').focus(); }
  }
  function sheetClose() {
    if ($('sheet').hidden) return;
    $('sheet').hidden = true; S.sheet = ''; S.ask = null; S.clearAsk = false; S.copied = 0;
    ['main', 'foot', 'hdr'].forEach(function (k) { $(k).inert = false; });
    HTML.style.overflow = '';
    if (S.pv && S.pv.done) { var dk = S.pv.key; S.pv = null; headDraw(dk); }
    footDraw();
    var to = sheetFrom && document.contains(sheetFrom) ? sheetFrom : $('foot').querySelector('.btn') || $('list');
    try { to.focus({ preventScroll: true }); } catch (x) { /* nothing to return to */ }
  }

  /* -------------------------------------------------------------- coming back: read again, quietly */
  function quietIndex() {
    if (!S.idx) return Promise.resolve();
    return loadIndex().then(function (r) {
      if (r.src !== S.src) return;
      var keep = S.idx.runs; setIndex(r);
      // the entries a run read filled in stay, the index's own fields win
      S.idx.runs = S.idx.runs.map(function (e) { var o = keep.filter(function (k) { return k.key === e.key; })[0], n = {}, k; if (o) for (k in o) n[k] = o[k]; for (k in e) n[k] = e[k]; return n; });
    }, function () { /* keep what we have */ });
  }
  var refreshing = false;
  function refresh() {
    if (!S.built || refreshing || S.state === 'gate' || S.batch && S.batch.run) return;
    if (!S.idx || S.state === 'down') { S.built = false; start(); return; }
    var sig = JSON.stringify([S.idx, S.runs, S.svc ? LOCAL : 0]), locked = false;
    refreshing = true;
    quietIndex().then(function () {
      // with the service: the answers again, so what the other person answered shows (newest wins)
      return S.svc && S.state !== 'gate' ? ansLoad().then(function (r) { if (!r.ok && r.status === 401) locked = true; }) : null;
    }).then(function () {
      var keys = firstKeys(), want = {};
      keys.forEach(function (k) { want[k] = true; });
      Object.keys(S.open).forEach(function (k) { if (entry(k)) want[k] = true; });
      S.cur = {}; keys.forEach(function (k) { S.cur[k] = true; });
      return Promise.all(Object.keys(want).map(function (k) { return loadRun(k).catch(function () { /* keep */ }); }));
    }).then(function () {
      refreshing = false;
      if (locked) { lock(); return; }
      if (JSON.stringify([S.idx, S.runs, S.svc ? LOCAL : 0]) === sig) { postCount(); return; }
      var a = document.activeElement;
      if (a && a.tagName === 'TEXTAREA') { kindsDraw(); footDraw(); postCount(); return; }   // never pull a field from under his thumb
      bars();
      if (!S.idx.runs.length) { S.state = 'empty'; emptyDraw(); }
      else { S.state = ''; kindsDraw(); topDraw(); listKeep(function () { listDraw(); }); }
      whoDraw(); pickView(); footDraw(); postCount();
    });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });

  /* -------------------------------------------------------------- one listener for every control */
  document.addEventListener('click', function (ev) {
    var wb = ev.target.closest('#who [data-by]');
    if (wb) { setBy(wb.getAttribute('data-by')); return; }
    var kb = ev.target.closest('.kb[data-kind]');
    if (kb) { setKind(kb.getAttribute('data-kind')); return; }
    var b = ev.target.closest('[data-act]'); if (!b || b.disabled) return;
    var act = b.getAttribute('data-act'), card = b.closest('.it'), key = card ? card.getAttribute('data-key') : b.getAttribute('data-key'), item = card ? card.getAttribute('data-item') : '';
    var uid = card ? card.getAttribute('data-uid') : '';
    switch (act) {
      case 'answer':
        var a = b.getAttribute('data-a');
        if (a === 'edit') { var it = findItem(key, item); S.edit[uid] = { v: str(it && it.proposed) }; delete S.err[uid]; cardDraw(uid, card, 'textarea[data-in="edit"]'); }
        else decide(key, item, a, '', card);
        break;
      case 'edit-save': if (S.edit[uid]) decide(key, item, 'edit', S.edit[uid].v.trim(), card); break;
      case 'edit-cancel': delete S.edit[uid]; cardDraw(uid, card, '[data-act="answer"]'); break;
      case 'all': allAsk(); break;
      case 'all-go': allGo(false); break;
      case 'all-again': if (S.sheet !== 'all') sheetOpen('all'); allGo(true); break;
      case 'all-undo': allUndo(); break;
      case 'all-stop': if (S.batch) { S.batch.stop = true; b.disabled = true; b.textContent = 'Stopping...'; } break;
      case 'all-show': if (S.batch) sheetOpen('all'); break;
      case 'all-hide': S.batch = null; batchKeep(); batchLine(); break;
      case 'park': case 'unpark': xDo(act, key, item, card); break;
      case 'note-save': xDo('note', key, item, card); break;
      case 'note-remove': xDo('unnote', key, item, card); break;
      case 'note-cancel': draftDrop(uid); cardDraw(uid, card, '[data-act="note"]'); break;
      case 'note': S.note[uid] = { open: true, v: wordsOf(xRec('note', key, item), xUid('note', key, item)) }; cardDraw(uid, card, 'textarea[data-in="note"]'); break;
      case 'undo': decide(key, item, '', '', card); break;
      case 'more': S.more[uid] = true; cardDraw(uid, card, '[data-act="ruling"]'); break;
      case 'expand': S.exp[uid] = !S.exp[uid]; cardDraw(uid, card, '[data-act="expand"]'); break;
      case 'desc': S.desc[uid] = !S.desc[uid]; cardDraw(uid, card, '[data-act="desc"]'); break;
      case 'ruling': ruling(key, item, false, card); break;
      case 'ruling-commit': ruling(key, item, true, card); break;
      case 'ruling-cancel': delete S.rul[uid]; cardDraw(uid, card, '[data-act="ruling"]'); break;
      case 'open-run': openRun(key); break;
      case 'next':
        var nfk = b.getAttribute('data-fk'), had = (S.lim[nfk] || 20);
        S.lim[nfk] = had + 20;
        listKeep(function () { listDraw(); });
        var cardsIn = null; Array.prototype.forEach.call(document.querySelectorAll('[data-gfk]'), function (x) { if (x.getAttribute('data-gfk') === nfk) cardsIn = x; });
        var nth = cardsIn && cardsIn.children[had]; if (nth) { nth.setAttribute('tabindex', '-1'); try { nth.focus({ preventScroll: true }); } catch (x) { /* old browsers */ } }
        pickView(); footDraw();
        break;
      case 'show-run': S.runOpen[key] = true; listKeep(function () { listDraw(); }); var sh = document.querySelector('.run[data-key="' + cssq(key) + '"] .grp'); if (sh) { sh.setAttribute('tabindex', '-1'); sh.focus({ preventScroll: true }); } pickView(); break;
      case 'preview': preview(key); break;
      case 'apply': apply(); break;
      case 'sheet-close': sheetClose(); break;
      case 'send': if (S.local && !S.svc) sheetOpen('send'); break;
      case 'lock': if (S.svc) lock(); break;
      case 'gate-again': if (S.svc) { S.gate = { msg: '', busy: true, down: false }; gateDraw(false); svcOpen(); } break;
      case 'retry-failed': if (S.svc) retryFailed(); break;
      case 'offer-save': if (S.svc) offerSave(); break;
      case 'share': sendShare(); break;
      case 'copy': sendCopy(); break;
      case 'news': goNews(b.getAttribute('data-group')); break;
      case 'mail': sendSaid('Email opened. Send it to us from there.'); break;
      case 'clear-ask': S.clearAsk = true; sendRedraw('[data-act="clear-no"]'); break;
      case 'clear-no': S.clearAsk = false; sendRedraw('[data-act="clear-ask"]'); break;
      case 'clear-yes': clearAll(); break;
      case 'older-show': if (S.local && S.older.length) sheetOpen('older'); break;
      case 'older-clear': S.olderAsk = true; sendRedraw('[data-act="older-clear-no"]'); break;
      case 'older-clear-no': S.olderAsk = false; sendRedraw('[data-act="older-clear"]'); break;
      case 'older-clear-yes': olderClear(); S.clearAsk = false; if (S.sheet === 'older') S.sheet = 'send'; sendRedraw('[data-act="sheet-close"]'); break;
      case 'retry': S.built = false; $('main').hidden = true; start(); break;
    }
  });
  document.addEventListener('submit', function (ev) {
    var f = ev.target; if (!f || f.id !== 'gate-f') return;
    ev.preventDefault();
    var c = f.querySelector('#gate-c'); gateTry(c ? c.value : '');
  });
  document.addEventListener('input', function (ev) {
    var t = ev.target, card = t.closest && t.closest('.it'); if (!card) return;
    var w = t.getAttribute('data-in'), uid = card.getAttribute('data-uid');
    var twins = Array.prototype.filter.call(document.querySelectorAll('.it[data-uid="' + cssq(uid) + '"]'), function (c) { return c !== card; });
    if (w === 'edit' && S.edit[uid]) {
      S.edit[uid].v = t.value;
      // the other copies of the same line show the same words and the same Save state
      [card].concat(twins).forEach(function (c) {
        var ta = c.querySelector('textarea[data-in="edit"]'); if (ta && ta !== t) ta.value = t.value;
        var s = c.querySelector('[data-act="edit-save"]'); if (s) s.disabled = !t.value.trim() || !!S.busy[uid] || !canAct(entryOr(c.getAttribute('data-key')));
      });
    } else if (w === 'note' && S.note[uid]) {
      S.note[uid].v = t.value; draftKeep(uid, t.value);
      // the note stops at 500 letters (the textarea's maxlength) and says so, in every copy of the line
      [card].concat(twins).forEach(function (c) {
        var ta = c.querySelector('textarea[data-in="note"]'); if (ta && ta !== t) ta.value = t.value;
        var mx = c.querySelector('.fld-max'); if (mx) mx.hidden = t.value.length < MAXL;
        var ns = c.querySelector('[data-act="note-save"]'); if (ns) { ns.disabled = !t.value.trim() || !!S.busy[uid]; if (t.value.trim()) ns.parentNode.hidden = false; }
      });
    }
  });
  document.addEventListener('toggle', function (ev) {
    var d = ev.target; if (!d.getAttribute) return;
    if (d.getAttribute('data-ev')) { S.ev[d.getAttribute('data-ev')] = d.open; return; }
    if (!d.getAttribute('data-fold')) return;
    S.fold[d.getAttribute('data-fold')] = !d.open;
    if (d.open && (d.classList.contains('grp') && !d.querySelector('.it, .none') || d.classList.contains('spent') && !d.querySelector('.it') || d.classList.contains('sweeps') && !d.querySelector('.run, .orow'))) { var fid = d.getAttribute('data-fold'); listKeep(function () { listDraw(); }); var nd = document.querySelector('details[data-fold="' + cssq(fid) + '"] .it, details[data-fold="' + cssq(fid) + '"] .run'); if (nd) { nd.setAttribute('tabindex', '-1'); try { nd.focus({ preventScroll: true }); } catch (x) { /* old browsers */ } } }
    else if (d.classList.contains('morex') && d.open && !d.querySelector('.grp')) { listKeep(function () { listDraw(); }); var m = document.querySelector('.morex .grp'); if (m) { m.setAttribute('tabindex', '-1'); try { m.focus({ preventScroll: true }); } catch (x) { /* old browsers */ } } }
    pickView();
  }, true);
  /* a picture that does not load says so in its frame */
  document.addEventListener('error', function (ev) {
    var t = ev.target; if (!t || t.tagName !== 'IMG') return;
    var f = t.closest('.pic-f'); if (f) f.classList.add('is-err');
  }, true);
  var ticking = false;
  window.addEventListener('scroll', function () { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; pickView(); }); }, { passive: true });
  window.addEventListener('resize', function () { pickView(); footDraw(); hdrFit(); clampCheck(document); });

  /* -------------------------------------------------------------- the header: the name on one line or not at all */
  function hdrFit() {
    var cell = document.querySelector('.hbw'), hb = document.querySelector('.hb'), h = $('hdr');
    if (!cell || !hb) return;
    h.classList.remove('no-t');
    if (hb.offsetWidth > cell.clientWidth + 0.5) h.classList.add('no-t');
  }
  hdrFit();
  window.addEventListener('load', hdrFit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { hdrFit(); footDraw(); clampCheck(document); });

  /* -------------------------------------------------------------- the entrance, as the dashboard's */
  var ENT = { wait: 0, done: 0 };
  var PICTURE = /Headless/.test(navigator.userAgent) && !/[?&]motion=1\b/.test(location.search + (LAYER ? (function () { try { return window.parent.location.search; } catch (e) { return ''; } })() : ''));
  function entranceStart() {
    if (PICTURE) return;
    if (!LAYER) { entrancePlay(); return; }
    entranceReset();
    var t0 = Date.now();
    clearInterval(ENT.wait);
    ENT.wait = setInterval(function () {
      if (!HTML.classList.contains('is-pre')) { clearInterval(ENT.wait); return; }
      if (Date.now() - t0 >= 1500 && frameSeen()) { clearInterval(ENT.wait); entrancePlay(); }
    }, 250);
  }
  function frameSeen() {
    try {
      var el = window.frameElement; if (!el || !el.getClientRects().length) return false;
      for (; el && el.nodeType === 1; el = el.parentElement) {
        var cs = el.ownerDocument.defaultView.getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.05) return false;
      }
      return true;
    } catch (e) { return true; }
  }
  function entranceReset() {
    if (PICTURE) return;
    clearTimeout(ENT.done); HTML.classList.remove('is-play'); HTML.classList.add('is-pre');
  }
  function entrancePlay() {
    clearInterval(ENT.wait); clearTimeout(ENT.done);
    if (PICTURE || RM.matches) { HTML.classList.remove('is-pre', 'is-play'); return; }
    HTML.classList.remove('is-play'); HTML.classList.add('is-pre');
    void HTML.offsetWidth;
    HTML.classList.remove('is-pre'); HTML.classList.add('is-play');
    ENT.done = setTimeout(function () { HTML.classList.remove('is-play'); }, 700);
  }

  /* -------------------------------------------------------------- the layer over the map */
  function tell(msg) { if (!LAYER) return; try { window.parent.postMessage(msg, location.origin); } catch (e) { /* the map page is gone */ } }
  function postCount() { if (S.idx && S.state !== 'gate') tell({ vdmApprove: 'count', waiting: oneTotal() }); }
  document.addEventListener('click', function (ev) {
    if (!LAYER || ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var a = ev.target.closest('a[data-back]'); if (!a) return;
    ev.preventDefault(); tell({ vdmApprove: 'close' });
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape' || ev.defaultPrevented) return;
    if (!$('sheet').hidden) { ev.preventDefault(); sheetClose(); return; }
    if (LAYER) { ev.preventDefault(); tell({ vdmApprove: 'close' }); }
  });
  window.addEventListener('message', function (ev) {
    if (!LAYER || ev.origin !== location.origin || !ev.data) return;
    if (ev.data.vdmApprove === 'hidden') { sheetClose(); entranceReset(); return; }
    if (ev.data.vdmApprove !== 'shown') return;
    entrancePlay();
    refresh();
    try { window.focus(); } catch (e) { /* keys reach the page once it is clicked */ }
  });

  start();
})();
