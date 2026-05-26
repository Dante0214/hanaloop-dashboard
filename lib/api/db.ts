import {
  Company,
  Post,
  ActivityData,
  EmissionFactor,
  EmissionFactorHistory,
  PcfRecipe,
} from "../types";

// Seed Countries
export const initialCountries = [
  { code: "KR", name: "South Korea" },
  { code: "US", name: "United States" },
  { code: "DE", name: "Germany" },
  { code: "JP", name: "Japan" },
];

// Seed Companies (from page 4)
export const initialCompanies: Company[] = [
  {
    id: "c1",
    name: "Acme Corp",
    country: "US",
    emissions: [
      { yearMonth: "2024-01", source: "gasoline", emissions: 120 },
      { yearMonth: "2024-02", source: "electricity", emissions: 110 },
      { yearMonth: "2024-03", source: "diesel", emissions: 95 },
    ],
  },
  {
    id: "c2",
    name: "Globex",
    country: "DE",
    emissions: [
      { yearMonth: "2024-01", source: "gasoline", emissions: 80 },
      { yearMonth: "2024-02", source: "electricity", emissions: 105 },
      { yearMonth: "2024-03", source: "diesel", emissions: 120 },
    ],
  },
];

// Seed Posts (from page 4 & 5)
export const initialPosts: Post[] = [
  {
    id: "p1",
    title: "Sustainability Report",
    resourceUid: "c1",
    dateTime: "2024-02",
    content: "Quarterly CO2 update",
  },
  {
    id: "p2",
    title: "Scope 3 Inventory Assessment",
    resourceUid: "c2",
    dateTime: "2025-05",
    content:
      "Conducted preliminary supplier audits for Plastic 1 raw material supply chain. Recommended implementing secondary material sourcing.",
  },
];

// Seed Emission Factors (from CT-045 page 2)
export const initialEmissionFactors: EmissionFactor[] = [
  {
    id: "ef1",
    activityType: "전기",
    description: "한국전력",
    factor: 0.456,
    unit: "kgCO2e / kWh",
    version: "v1.0",
    updatedAt: "2025-01-01",
  },
  {
    id: "ef2",
    activityType: "원소재",
    description: "플라스틱 1",
    factor: 2.3,
    unit: "kgCO2e / kg",
    version: "v1.0",
    updatedAt: "2025-01-01",
  },
  {
    id: "ef3",
    activityType: "원소재",
    description: "플라스틱 2",
    factor: 3.2,
    unit: "kgCO2e / kg",
    version: "v1.0",
    updatedAt: "2025-01-01",
  },
  {
    id: "ef4",
    activityType: "운송",
    description: "트럭",
    factor: 3.5,
    unit: "kgCO2e / ton-km",
    version: "v1.0",
    updatedAt: "2025-01-01",
  },
];

// Seed original Activity Data (from CT-045 page 2)
export const initialActivities: ActivityData[] = [
  // electricity (전기 / 한국전력)
  {
    id: "a1",
    date: "2025-01-01",
    activityType: "전기",
    description: "한국전력",
    amount: 110,
    unit: "kWh",
    companyId: "c1",
  },
  {
    id: "a2",
    date: "2025-02-01",
    activityType: "전기",
    description: "한국전력",
    amount: 112,
    unit: "kWh",
    companyId: "c1",
  },
  {
    id: "a3",
    date: "2025-03-01",
    activityType: "전기",
    description: "한국전력",
    amount: 115,
    unit: "kWh",
    companyId: "c1",
  },
  {
    id: "a4",
    date: "2025-04-01",
    activityType: "전기",
    description: "한국전력",
    amount: 130,
    unit: "kWh",
    companyId: "c1",
  },
  {
    id: "a5",
    date: "2025-05-01",
    activityType: "전기",
    description: "한국전력",
    amount: 120,
    unit: "kWh",
    companyId: "c1",
  },
  {
    id: "a6",
    date: "2025-06-01",
    activityType: "전기",
    description: "한국전력",
    amount: 110,
    unit: "kWh",
    companyId: "c1",
  },
  {
    id: "a7",
    date: "2025-07-01",
    activityType: "전기",
    description: "한국전력",
    amount: 120,
    unit: "kWh",
    companyId: "c1",
  },
  {
    id: "a8",
    date: "2025-08-01",
    activityType: "전기",
    description: "한국전력",
    amount: 111,
    unit: "kWh",
    companyId: "c1",
  },
  {
    id: "a9",
    date: "2025-05-01",
    activityType: "전기",
    description: "한국전력",
    amount: 101,
    unit: "kWh",
    companyId: "c1",
  },

  // raw materials (원소재)
  {
    id: "a10",
    date: "2025-01-01",
    activityType: "원소재",
    description: "플라스틱 1",
    amount: 230,
    unit: "kg",
    companyId: "c1",
  },
  {
    id: "a11",
    date: "2025-02-01",
    activityType: "원소재",
    description: "플라스틱 1",
    amount: 340,
    unit: "kg",
    companyId: "c1",
  },
  {
    id: "a12",
    date: "2025-03-01",
    activityType: "원소재",
    description: "플라스틱 2",
    amount: 23,
    unit: "kg",
    companyId: "c1",
  },
  {
    id: "a13",
    date: "2025-03-01",
    activityType: "원소재",
    description: "플라스틱 1",
    amount: 430,
    unit: "kg",
    companyId: "c1",
  },
  {
    id: "a14",
    date: "2025-04-01",
    activityType: "원소재",
    description: "플라스틱 1",
    amount: 510,
    unit: "kg",
    companyId: "c1",
  },
  {
    id: "a15",
    date: "2025-05-01",
    activityType: "원소재",
    description: "플라스틱 1",
    amount: 424,
    unit: "kg",
    companyId: "c2",
  },
  {
    id: "a16",
    date: "2025-05-01",
    activityType: "원소재",
    description: "플라스틱 2",
    amount: 40,
    unit: "kg",
    companyId: "c2",
  },
  {
    id: "a17",
    date: "2025-06-01",
    activityType: "원소재",
    description: "플라스틱 1",
    amount: 450,
    unit: "kg",
    companyId: "c2",
  },
  {
    id: "a18",
    date: "2025-07-01",
    activityType: "원소재",
    description: "플라스틱 1",
    amount: 340,
    unit: "kg",
    companyId: "c2",
  },
  {
    id: "a19",
    date: "2025-07-01",
    activityType: "원소재",
    description: "플라스틱 2",
    amount: 43,
    unit: "kg",
    companyId: "c2",
  },
  {
    id: "a20",
    date: "2025-08-01",
    activityType: "원소재",
    description: "플라스틱 1",
    amount: 230,
    unit: "kg",
    companyId: "c1",
  },
  {
    id: "a21",
    date: "2025-05-01",
    activityType: "원소재",
    description: "플라스틱 1",
    amount: 232,
    unit: "kg",
    companyId: "c1",
  },

  // transportation (운송 / 트럭)
  {
    id: "a22",
    date: "2025-01-01",
    activityType: "운송",
    description: "트럭",
    amount: 41,
    unit: "ton-km",
    companyId: "c1",
  },
  {
    id: "a23",
    date: "2025-02-01",
    activityType: "운송",
    description: "트럭",
    amount: 211,
    unit: "ton-km",
    companyId: "c1",
  },
  {
    id: "a24",
    date: "2025-03-01",
    activityType: "운송",
    description: "트럭",
    amount: 123,
    unit: "ton-km",
    companyId: "c1",
  },
  {
    id: "a25",
    date: "2025-04-01",
    activityType: "운송",
    description: "트럭",
    amount: 42,
    unit: "ton-km",
    companyId: "c2",
  },
  {
    id: "a26",
    date: "2025-05-01",
    activityType: "운송",
    description: "트럭",
    amount: 123,
    unit: "ton-km",
    companyId: "c2",
  },
  {
    id: "a27",
    date: "2025-06-01",
    activityType: "운송",
    description: "트럭",
    amount: 123,
    unit: "ton-km",
    companyId: "c2",
  },
  {
    id: "a28",
    date: "2025-07-01",
    activityType: "운송",
    description: "트럭",
    amount: 41,
    unit: "ton-km",
    companyId: "c2",
  },
  {
    id: "a29",
    date: "2025-08-01",
    activityType: "운송",
    description: "트럭",
    amount: 123,
    unit: "ton-km",
    companyId: "c1",
  },
  {
    id: "a30",
    date: "2025-05-01",
    activityType: "운송",
    description: "트럭",
    amount: 12,
    unit: "ton-km",
    companyId: "c1",
  },
];

// Seed standard PCF Recipes for demonstration
export const initialRecipes: PcfRecipe[] = [
  {
    id: "r1",
    name: "Standard PET Bottle Recipe",
    targetProduct: "Standard 500ml PET Bottle",
    materials: [
      { materialName: "플라스틱 1", qty: 0.15 }, // 150g Plastic 1
      { materialName: "플라스틱 2", qty: 0.05 }, // 50g Plastic 2
    ],
    energy: [
      { energyName: "한국전력", qty: 0.3 }, // 0.3 kWh production energy
    ],
    logistics: [
      { transitName: "트럭", qty: 0.1 }, // 0.1 ton-km delivery
    ],
  },
  {
    id: "r2",
    name: "Heavy Duty Container Recipe",
    targetProduct: "Heavy-duty Industrial Container",
    materials: [
      { materialName: "플라스틱 1", qty: 1.2 }, // 1.2kg
      { materialName: "플라스틱 2", qty: 0.8 }, // 0.8kg
    ],
    energy: [
      { energyName: "한국전력", qty: 1.5 }, // 1.5 kWh energy
    ],
    logistics: [
      { transitName: "트럭", qty: 0.5 }, // 0.5 ton-km
    ],
  },
];

// LocalStorage helpers or fallbacks
const getStorageItem = <T>(key: string, defaultValue: T): T => {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    console.error("Local storage read error for key: ", key, e);
  }
  return defaultValue;
};

const setStorageItem = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error("Local storage write error for key: ", key, e);
  }
};

// Simulated latency delay helpers
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const jitter = () => 200 + Math.random() * 400; // 200-600ms latency
const maybeFail = () => Math.random() < 0.1; // 10% fail chance for mock-end testing

// Initialize database in localStorage if not exists
export function initDB() {
  if (!localStorage.getItem("hl_countries"))
    setStorageItem("hl_countries", initialCountries);
  if (!localStorage.getItem("hl_companies"))
    setStorageItem("hl_companies", initialCompanies);
  if (!localStorage.getItem("hl_posts"))
    setStorageItem("hl_posts", initialPosts);
  if (!localStorage.getItem("hl_factors"))
    setStorageItem("hl_factors", initialEmissionFactors);
  if (!localStorage.getItem("hl_activities"))
    setStorageItem("hl_activities", initialActivities);
  if (!localStorage.getItem("hl_factor_history"))
    setStorageItem("hl_factor_history", []);
  if (!localStorage.getItem("hl_recipes"))
    setStorageItem("hl_recipes", initialRecipes);
}

// API methods mimicking backend fetch and occasional write failures
export async function fetchCountries() {
  await delay(jitter());
  return getStorageItem("hl_countries", initialCountries);
}

export async function fetchCompanies() {
  await delay(jitter());
  return getStorageItem("hl_companies", initialCompanies);
}

export async function fetchPosts() {
  await delay(jitter());
  return getStorageItem("hl_posts", initialPosts);
}

export async function createOrUpdatePost(
  p: Omit<Post, "id"> & { id?: string },
) {
  await delay(jitter());
  if (maybeFail())
    throw new Error(
      "블로그/공지 등록에 실패했습니다. (Simulated Network Error)",
    );

  const posts = getStorageItem<Post[]>("hl_posts", initialPosts);
  if (p.id) {
    const updated = posts.map((x) => (x.id === p.id ? (p as Post) : x));
    setStorageItem("hl_posts", updated);
    return p as Post;
  } else {
    const created: Post = {
      ...p,
      id: "post_" + Math.random().toString(36).substr(2, 9),
    };
    const updated = [...posts, created];
    setStorageItem("hl_posts", updated);
    return created;
  }
}

export async function deletePost(id: string) {
  await delay(jitter());
  const posts = getStorageItem<Post[]>("hl_posts", initialPosts);
  const filtered = posts.filter((x) => x.id !== id);
  setStorageItem("hl_posts", filtered);
  return id;
}

export async function fetchEmissionFactors() {
  await delay(jitter());
  return getStorageItem("hl_factors", initialEmissionFactors);
}

export async function fetchFactorHistory() {
  await delay(jitter());
  return getStorageItem<EmissionFactorHistory[]>("hl_factor_history", []);
}

export async function updateEmissionFactor(
  factorId: string,
  value: number,
  changeNote: string,
) {
  await delay(jitter());
  if (maybeFail())
    throw new Error(
      "배출 계수 갱신에 실패했습니다. (Simulated Network Failure)",
    );

  const factors = getStorageItem<EmissionFactor[]>(
    "hl_factors",
    initialEmissionFactors,
  );
  const targetIndex = factors.findIndex((f) => f.id === factorId);

  if (targetIndex === -1) throw new Error("배출계수가 존재하지 않습니다.");
  const oldFactor = factors[targetIndex];

  // Derive new version e.g. "v1.1" from "v1.0"
  let currentVer = parseFloat(oldFactor.version.replace("v", ""));
  if (isNaN(currentVer)) currentVer = 1.0;
  const newVersion = `v${(currentVer + 0.1).toFixed(1)}`;

  const todayStr = new Date().toISOString().split("T")[0];

  // Create history record
  const history: EmissionFactorHistory = {
    id: "h_" + Math.random().toString(36).substr(2, 9),
    factorId,
    activityType: oldFactor.activityType,
    description: oldFactor.description,
    factor: oldFactor.factor,
    unit: oldFactor.unit,
    version: oldFactor.version,
    updatedAt: oldFactor.updatedAt,
    changeNote,
  };

  const histories = getStorageItem<EmissionFactorHistory[]>(
    "hl_factor_history",
    [],
  );
  setStorageItem("hl_factor_history", [history, ...histories]);

  // Update target factor
  const updatedFactor: EmissionFactor = {
    ...oldFactor,
    factor: value,
    version: newVersion,
    updatedAt: todayStr,
  };

  factors[targetIndex] = updatedFactor;
  setStorageItem("hl_factors", factors);

  return updatedFactor;
}

export async function resetEmissionFactors() {
  await delay(jitter());
  setStorageItem("hl_factors", initialEmissionFactors);
  setStorageItem("hl_factor_history", []);
  return initialEmissionFactors;
}

export async function fetchActivities() {
  await delay(jitter());
  return getStorageItem<ActivityData[]>("hl_activities", initialActivities);
}

export async function saveActivity(
  act: Omit<ActivityData, "id"> & { id?: string },
) {
  await delay(jitter());

  // Validation checks
  if (!act.date || isNaN(new Date(act.date).getTime())) {
    throw new Error("유효하지 않은 날짜 포맷입니다. (e.g. YYYY-MM-DD)");
  }
  if (act.amount <= 0) {
    throw new Error("활동량은 0보다 커야 합니다.");
  }
  if (!act.description.trim()) {
    throw new Error("설명을 입력해 주세요.");
  }

  if (maybeFail())
    throw new Error("활동 데이터 저장 중 오류가 발생했습니다. (Network Error)");

  const acts = getStorageItem<ActivityData[]>(
    "hl_activities",
    initialActivities,
  );
  if (act.id) {
    const updated = acts.map((a) =>
      a.id === act.id ? ({ ...act, id: act.id } as ActivityData) : a,
    );
    setStorageItem("hl_activities", updated);
    return { ...act, id: act.id } as ActivityData;
  } else {
    const created: ActivityData = {
      ...act,
      id: "act_" + Math.random().toString(36).substr(2, 9),
    };
    const updated = [created, ...acts];
    setStorageItem("hl_activities", updated);
    return created;
  }
}

export async function deleteActivity(id: string) {
  await delay(jitter());
  const acts = getStorageItem<ActivityData[]>(
    "hl_activities",
    initialActivities,
  );
  const filtered = acts.filter((a) => a.id !== id);
  setStorageItem("hl_activities", filtered);
  return id;
}

export async function importActivitiesBunch(list: Omit<ActivityData, "id">[]) {
  await delay(jitter());
  if (list.length === 0) throw new Error("임포트할 데이터가 없습니다.");

  const acts = getStorageItem<ActivityData[]>(
    "hl_activities",
    initialActivities,
  );
  const createdList: ActivityData[] = list.map((item) => ({
    ...item,
    id: "act_" + Math.random().toString(36).substr(2, 9),
  }));

  const updated = [...createdList, ...acts];
  setStorageItem("hl_activities", updated);
  return createdList;
}

export async function fetchRecipes() {
  await delay(jitter());
  return getStorageItem<PcfRecipe[]>("hl_recipes", initialRecipes);
}

export async function saveRecipe(
  recipe: Omit<PcfRecipe, "id"> & { id?: string },
) {
  await delay(jitter());
  const recipes = getStorageItem<PcfRecipe[]>("hl_recipes", initialRecipes);
  if (recipe.id) {
    const updated = recipes.map((r) =>
      r.id === recipe.id ? ({ ...recipe, id: recipe.id } as PcfRecipe) : r,
    );
    setStorageItem("hl_recipes", updated);
    return { ...recipe, id: recipe.id } as PcfRecipe;
  } else {
    const created: PcfRecipe = {
      ...recipe,
      id: "rec_" + Math.random().toString(36).substr(2, 9),
    };
    const updated = [...recipes, created];
    setStorageItem("hl_recipes", updated);
    return created;
  }
}

export async function deleteRecipe(id: string) {
  await delay(jitter());
  const recipes = getStorageItem<PcfRecipe[]>("hl_recipes", initialRecipes);
  const filtered = recipes.filter((r) => r.id !== id);
  setStorageItem("hl_recipes", filtered);
  return id;
}

// Full reset of state to seeds
export async function resetAllDataToSeeds() {
  await delay(jitter());
  localStorage.removeItem("hl_countries");
  localStorage.removeItem("hl_companies");
  localStorage.removeItem("hl_posts");
  localStorage.removeItem("hl_factors");
  localStorage.removeItem("hl_activities");
  localStorage.removeItem("hl_factor_history");
  localStorage.removeItem("hl_recipes");
  initDB();
  return {
    countries: initialCountries,
    companies: initialCompanies,
    posts: initialPosts,
    factors: initialEmissionFactors,
    activities: initialActivities,
    recipes: initialRecipes,
  };
}
