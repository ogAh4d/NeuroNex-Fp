import mongoose from "mongoose";

let mongoConnected = false;

export function setMongoConnected(status: boolean) {
  mongoConnected = status;
}

export function isMongoConnected(): boolean {
  return mongoConnected && mongoose.connection.readyState === 1;
}

let idCounter = 100;
export function generateObjectId(): string {
  idCounter += 1;
  const hex = idCounter.toString(16).padStart(8, "0");
  return `6750000000000000${hex}`;
}

function matchesCondition(value: any, condition: any): boolean {
  if (condition && typeof condition === "object" && !Array.isArray(condition) && !(condition instanceof Date)) {
    if ("$in" in condition && Array.isArray(condition.$in)) {
      return condition.$in.includes(value);
    }
    if ("$lte" in condition) {
      const target = new Date(condition.$lte).getTime();
      const actual = value ? new Date(value).getTime() : 0;
      if (!(actual <= target)) return false;
    }
    if ("$gte" in condition) {
      const target = new Date(condition.$gte).getTime();
      const actual = value ? new Date(value).getTime() : 0;
      if (!(actual >= target)) return false;
    }
    if ("$exists" in condition) {
      const exists = value !== undefined;
      if (condition.$exists !== exists) return false;
    }
    return true;
  }
  if (condition === null) {
    return value === null || value === undefined;
  }
  return String(value) === String(condition);
}

export function matchesFilter(doc: Record<string, any>, filter: Record<string, any> = {}): boolean {
  for (const [key, condition] of Object.entries(filter)) {
    if (key === "$or" && Array.isArray(condition)) {
      const anyMatch = condition.some((subFilter) => matchesFilter(doc, subFilter));
      if (!anyMatch) return false;
      continue;
    }
    if (!matchesCondition(doc[key], condition)) {
      return false;
    }
  }
  return true;
}

class InMemoryQuery<T extends Record<string, any>> {
  private items: T[];
  private excludedFields: Set<string> = new Set();
  private sortSpec: Record<string, 1 | -1> | null = null;
  private skipCount = 0;
  private limitCount: number | null = null;
  private singleResult: boolean;

  constructor(items: T[], singleResult = false) {
    this.items = items;
    this.singleResult = singleResult;
  }

  select(projection: string) {
    const parts = projection.trim().split(/\s+/);
    for (const part of parts) {
      if (part.startsWith("-")) {
        this.excludedFields.add(part.slice(1));
      }
    }
    return this;
  }

  sort(spec: Record<string, 1 | -1>) {
    this.sortSpec = spec;
    return this;
  }

  skip(n: number) {
    this.skipCount = n;
    return this;
  }

  limit(n: number) {
    this.limitCount = n;
    return this;
  }

  private execute(): any {
    let result = [...this.items];

    if (this.sortSpec) {
      const entries = Object.entries(this.sortSpec);
      result.sort((a, b) => {
        for (const [field, dir] of entries) {
          const av = a[field] instanceof Date ? a[field].getTime() : a[field];
          const bv = b[field] instanceof Date ? b[field].getTime() : b[field];
          if (av < bv) return dir === 1 ? -1 : 1;
          if (av > bv) return dir === 1 ? 1 : -1;
        }
        return 0;
      });
    }

    if (this.skipCount > 0) {
      result = result.slice(this.skipCount);
    }
    if (this.limitCount !== null) {
      result = result.slice(0, this.limitCount);
    }

    if (this.excludedFields.size > 0) {
      result = result.map((doc) => {
        const clone: Record<string, any> = { ...doc };
        for (const field of this.excludedFields) {
          delete clone[field];
        }
        if (typeof doc.save === "function") {
          Object.defineProperty(clone, "save", {
            value: doc.save.bind(doc),
            enumerable: false,
          });
        }
        return clone as T;
      });
    }

    if (this.singleResult) {
      return result[0] ?? null;
    }
    return result;
  }

  then<TResult1 = any, TResult2 = never>(
    onfulfilled?: ((value: any) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    try {
      const value = this.execute();
      return Promise.resolve(value).then(onfulfilled, onrejected);
    } catch (err) {
      return Promise.reject(err).then(onfulfilled, onrejected);
    }
  }
}

export function createHybridModel<T extends Record<string, any>>(
  mongooseModel: mongoose.Model<any>,
  defaults: Partial<T> = {},
  initialDocs: Array<Partial<T>> = []
) {
  const store = new Map<string, any>();

  const attachDocumentMethods = (raw: Record<string, any>) => {
    const now = new Date();
    const doc: Record<string, any> = {
      ...defaults,
      ...raw,
      _id: raw._id ? String(raw._id) : generateObjectId(),
      createdAt: raw.createdAt ? new Date(raw.createdAt) : now,
      updatedAt: raw.updatedAt ? new Date(raw.updatedAt) : now,
    };

    Object.defineProperty(doc, "save", {
      value: async function () {
        doc.updatedAt = new Date();
        store.set(String(doc._id), doc);
        return doc;
      },
      enumerable: false,
      writable: true,
    });

    Object.defineProperty(doc, "toObject", {
      value: function () {
        return { ...doc };
      },
      enumerable: false,
    });

    return doc;
  };

  for (const seedDoc of initialDocs) {
    const doc = attachDocumentMethods(seedDoc);
    store.set(String(doc._id), doc);
  }

  function HybridModelConstructor(this: any, data: Partial<T> = {}) {
    if (isMongoConnected()) {
      return new mongooseModel(data);
    }
    return attachDocumentMethods(data);
  }

  HybridModelConstructor.find = function (filter: Record<string, any> = {}) {
    if (isMongoConnected()) {
      return mongooseModel.find(filter);
    }
    const matching = Array.from(store.values()).filter((doc) => matchesFilter(doc, filter));
    return new InMemoryQuery(matching, false);
  };

  HybridModelConstructor.findOne = function (filter: Record<string, any> = {}) {
    if (isMongoConnected()) {
      return mongooseModel.findOne(filter);
    }
    const matching = Array.from(store.values()).filter((doc) => matchesFilter(doc, filter));
    return new InMemoryQuery(matching, true);
  };

  HybridModelConstructor.findById = function (id: string) {
    if (isMongoConnected()) {
      return mongooseModel.findById(id);
    }
    const found = store.get(String(id));
    return new InMemoryQuery(found ? [found] : [], true);
  };

  HybridModelConstructor.findByIdAndDelete = async function (id: string) {
    if (isMongoConnected()) {
      return mongooseModel.findByIdAndDelete(id);
    }
    const key = String(id);
    const existing = store.get(key) ?? null;
    if (existing) {
      store.delete(key);
    }
    return existing;
  };

  HybridModelConstructor.countDocuments = async function (filter: Record<string, any> = {}) {
    if (isMongoConnected()) {
      return mongooseModel.countDocuments(filter);
    }
    return Array.from(store.values()).filter((doc) => matchesFilter(doc, filter)).length;
  };

  HybridModelConstructor._getInMemoryStore = () => store;

  return HybridModelConstructor as unknown as mongoose.Model<T> & {
    _getInMemoryStore: () => Map<string, any>;
  };
}
