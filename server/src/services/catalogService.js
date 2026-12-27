import CatalogEntry from "../models/CatalogEntry.js";

const defaultCategories = [
  ["Engineering", "engineering"],
  ["Government Exams", "government-exams"],
  ["Campus Placements", "campus-placements"],
  ["MBA", "mba"],
  ["Medical", "medical"],
  ["Law", "law"],
  ["HR", "hr"],
  ["Behavioral", "behavioral"],
  ["Language Tests", "language-tests"],
  ["Competitive Exams", "competitive-exams"]
];

export const ensureDefaultCatalog = async () => {
  await CatalogEntry.bulkWrite(defaultCategories.map(([name, slug]) => ({
    updateOne: {
      filter: { kind: "category", slug },
      update: { $setOnInsert: { kind: "category", name, slug, description: `${name} interview preparation`, active: true } },
      upsert: true
    }
  })));
};

export const resolveCatalogContext = async ({ categoryId, contextIds = [] }) => {
  const ids = [categoryId, ...(Array.isArray(contextIds) ? contextIds : [])].filter(Boolean);
  if (!ids.length) return { category: null, contexts: [] };
  const entries = await CatalogEntry.find({ _id: { $in: ids }, active: true }).lean();
  const category = categoryId ? entries.find((entry) => String(entry._id) === String(categoryId) && entry.kind === "category") : null;
  if (categoryId && !category) {
    const error = new Error("Interview category is invalid or inactive");
    error.statusCode = 400;
    throw error;
  }
  const requestedContextIds = (Array.isArray(contextIds) ? contextIds : []).map(String);
  const resolvedContextIds = entries.filter((entry) => String(entry._id) !== String(categoryId)).map((entry) => String(entry._id));
  if (requestedContextIds.some((id) => !resolvedContextIds.includes(id))) {
    const error = new Error("One or more interview context entries are invalid or inactive");
    error.statusCode = 400;
    throw error;
  }
  return { category, contexts: entries.filter((entry) => String(entry._id) !== String(categoryId)) };
};
