const STORAGE_KEY = 'c60-cv:found:v1';

function safeStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

/**
 * Which beacons the visitor has found, kept in localStorage so a second visit
 * picks up where the first left off. Unknown ids in storage (an entry removed
 * from the CV since) are dropped on load.
 */
export class Progress {
  /**
   * @param {Array<{id: string, district: string}>} entries every beacon
   * @param {Storage|null} storage defaults to window.localStorage
   */
  constructor(entries, storage = safeStorage()) {
    this.storage = storage;
    this.districtOf = new Map(entries.map((e) => [e.id, e.district]));
    this.totals = new Map();
    for (const e of entries) this.totals.set(e.district, (this.totals.get(e.district) ?? 0) + 1);
    this.found = new Set();
    this.#load();
  }

  #load() {
    if (!this.storage) return;
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      const ids = raw ? JSON.parse(raw) : [];
      if (Array.isArray(ids)) {
        for (const id of ids) if (this.districtOf.has(id)) this.found.add(id);
      }
    } catch {
      // Corrupt or unreadable storage: start fresh rather than fail.
      this.found.clear();
    }
  }

  #save() {
    if (!this.storage) return;
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify([...this.found]));
    } catch {
      // Storage full or blocked (private mode): progress lasts this visit only.
    }
  }

  get total() {
    return this.districtOf.size;
  }

  get count() {
    return this.found.size;
  }

  get complete() {
    return this.found.size === this.districtOf.size && this.districtOf.size > 0;
  }

  has(id) {
    return this.found.has(id);
  }

  /** Record a find. Returns true only the first time an id is found. */
  mark(id) {
    if (!this.districtOf.has(id) || this.found.has(id)) return false;
    this.found.add(id);
    this.#save();
    return true;
  }

  countIn(district) {
    let n = 0;
    for (const id of this.found) if (this.districtOf.get(id) === district) n++;
    return n;
  }

  totalIn(district) {
    return this.totals.get(district) ?? 0;
  }

  isDistrictComplete(district) {
    const total = this.totalIn(district);
    return total > 0 && this.countIn(district) === total;
  }

  reset() {
    this.found.clear();
    this.#save();
  }
}
