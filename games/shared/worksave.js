/* Keeps the working version's saved games apart from the released games.
   Both live on the same web address, so without this, trying something out here could change a real save.
   Only in the JORJ1989F39 repository: reading starts from a copy of the real save, writing never touches it.
   Load this before any other script. Copied to another repository, it does nothing. */
(() => {
  if (!/\/JORJ1989F39\//i.test(location.pathname)) return;
  const P = 'work39:', S = Storage.prototype, get = S.getItem, set = S.setItem, del = S.removeItem, GONE = '\u0000gone';
  const mine = s => { try { return s === window.localStorage; } catch (e) { return false; } };
  S.getItem = function (k) { if (!mine(this)) return get.call(this, k); const v = get.call(this, P + k); return v === null ? get.call(this, k) : v === GONE ? null : v; };
  S.setItem = function (k, v) { return set.call(this, mine(this) ? P + k : k, v); };
  S.removeItem = function (k) { if (!mine(this)) return del.call(this, k); if (get.call(this, k) === null) del.call(this, P + k); else set.call(this, P + k, GONE); };
  window.WORKING_VERSION = true;
})();
