import api, { isRemoteApiConfigured } from '@/services/api';
import storage from '@/services/storage';
import {
  CreateRecipePayload,
  Recipe,
  RecipeFilter,
  User,
} from '@/types/recipe';
import {
  createRecipeDeepLink,
  createRecipeWebLink,
} from '@/utils/shareHelper';

export const DEFAULT_CURRENT_USER: User = {
  id: 'user-me',
  name: 'Minh Anh',
  handle: '@bepnhaminhanh',
  avatarUrl:
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
  bio: 'Yêu cơm nhà Việt Nam, thích nấu nhanh gọn nhưng vẫn tròn vị cho cả gia đình.',
  location: 'TP. Hồ Chí Minh',
  recipesCount: 2,
  followersCount: 148,
  followingCount: 64,
};

export const SEED_RECIPES: Recipe[] = [
  {
    id: 'thit-kho-tau-trung-cut',
    title: 'Thịt Kho Tàu Trứng Cút Nước Dừa',
    description:
      'Thịt ba chỉ mềm rục tan trong miệng, lên màu cánh gián óng ả tự nhiên từ nước dừa tươi và nước màu đường thốt nốt.',
    imageUrl:
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80',
    category: 'Món chính',
    difficulty: 'Trung bình',
    prepTimeMinutes: 20,
    cookTimeMinutes: 50,
    servings: 4,
    likes: 428,
    author: {
      id: 'chef-linh',
      name: 'Cô Ba Bếp Nhà',
      handle: '@cobabepnha',
      avatarUrl:
        'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80',
    },
    ingredients: [
      {
        id: 'ing-1',
        name: 'Thịt ba chỉ heo',
        amount: 600,
        unit: 'g',
        note: 'Cắt khúc vuông 3cm',
        category: 'Thịt & Hải sản',
      },
      {
        id: 'ing-2',
        name: 'Trứng cút luộc bóc vỏ',
        amount: 16,
        unit: 'quả',
        category: 'Thịt & Hải sản',
      },
      {
        id: 'ing-3',
        name: 'Nước dừa tươi',
        amount: 500,
        unit: 'ml',
        category: 'Khác',
      },
      {
        id: 'ing-4',
        name: 'Nước mắm ngon',
        amount: 3,
        unit: 'muỗng canh',
        category: 'Gia vị',
      },
      {
        id: 'ing-5',
        name: 'Đường thốt nốt',
        amount: 2,
        unit: 'muỗng canh',
        category: 'Gia vị',
      },
      {
        id: 'ing-6',
        name: 'Hành tím & tỏi băm',
        amount: 2,
        unit: 'muỗng canh',
        category: 'Rau củ',
      },
      {
        id: 'ing-7',
        name: 'Tiêu xay & ớt trái',
        amount: null,
        unit: 'tuỳ thích',
        category: 'Gia vị',
      },
    ],
    steps: [
      {
        id: 'step-1',
        order: 1,
        title: 'Sơ chế & ướp thịt',
        instruction:
          'Rửa sạch thịt ba chỉ với nước muối loãng, chần sơ 2 phút cho hết mùi hôi rồi cắt miếng vuông. Ướp thịt với hành tỏi băm, 2 muỗng canh nước mắm, 1 muỗng đường và ít tiêu trong 15 phút.',
        timerSeconds: 900,
        tip: 'Ướp thịt trước khi kho giúp miếng thịt săn và thấm đều từ bên trong.',
      },
      {
        id: 'step-2',
        order: 2,
        title: 'Thắng nước màu & áp chảo thịt',
        instruction:
          'Đun 1 muỗng đường với 1 muỗng nước trên lửa nhỏ đến khi chuyển màu cánh gián. Cho thịt đã ướp vào đảo săn các mặt trong 5 phút.',
        timerSeconds: 300,
      },
      {
        id: 'step-3',
        order: 3,
        title: 'Kho liu riu với nước dừa',
        instruction:
          'Đổ 500ml nước dừa tươi ngập mặt thịt, đun sôi rồi hớt bọt kỹ. Hạ nhỏ lửa, đậy hé nắp và kho liu riu 30 phút.',
        timerSeconds: 1800,
        tip: 'Không đậy kín nắp để nước kho trong và thơm hơn.',
      },
      {
        id: 'step-4',
        order: 4,
        title: 'Cho trứng cút & hoàn thiện',
        instruction:
          'Cho trứng cút và 1 muỗng nước mắm còn lại vào nồi, kho thêm 15 phút cho nước sánh nhẹ và trứng thấm vị. Tắt bếp, rắc tiêu và thưởng thức cùng cơm nóng.',
        timerSeconds: 900,
      },
    ],
    tags: ['Cơm nhà', 'Món kho', 'Miền Nam'],
    createdAt: '2026-11-20T08:30:00.000Z',
  },
  {
    id: 'canh-chua-ca-loc',
    title: 'Canh Chua Cá Lóc Dọc Mùng',
    description:
      'Vị chua thanh từ me chín, ngọt dịu từ thơm và cá lóc đồng, thơm lừng mùi ngò om rau ngổ chuẩn cơm chiều.',
    imageUrl:
      'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=900&q=80',
    category: 'Canh & Súp',
    difficulty: 'Dễ',
    prepTimeMinutes: 15,
    cookTimeMinutes: 20,
    servings: 4,
    likes: 315,
    author: {
      id: 'chef-tuan',
      name: 'Tuấn Bếp Việt',
      handle: '@tuanbepviet',
      avatarUrl:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    },
    ingredients: [
      {
        id: 'ing-c1',
        name: 'Cá lóc cắt khứa',
        amount: 500,
        unit: 'g',
        category: 'Thịt & Hải sản',
      },
      {
        id: 'ing-c2',
        name: 'Thơm (dứa) cắt lát',
        amount: 0.5,
        unit: 'trái',
        category: 'Rau củ',
      },
      {
        id: 'ing-c3',
        name: 'Cà chua bổ múi cau',
        amount: 2,
        unit: 'quả',
        category: 'Rau củ',
      },
      {
        id: 'ing-c4',
        name: 'Dọc mùng (bạc hà)',
        amount: 150,
        unit: 'g',
        note: 'Tước vỏ, bóp muối rửa sạch',
        category: 'Rau củ',
      },
      {
        id: 'ing-c5',
        name: 'Đậu bắp & giá đỗ',
        amount: 150,
        unit: 'g',
        category: 'Rau củ',
      },
      {
        id: 'ing-c6',
        name: 'Me chín vắt lấy nước cốt',
        amount: 40,
        unit: 'g',
        category: 'Gia vị',
      },
      {
        id: 'ing-c7',
        name: 'Ngò gai, rau om, tỏi phi',
        amount: null,
        unit: 'ít',
        category: 'Rau củ',
      },
    ],
    steps: [
      {
        id: 'step-c1',
        order: 1,
        title: 'Nấu nước dùng chua ngọt',
        instruction:
          'Phi thơm tỏi, xào sơ cà chua và thơm cho dậy mùi rồi đổ 1.2 lít nước lọc vào đun sôi. Cho nước cốt me, 1.5 muỗng đường, 1 muỗng muối vào khuấy tan.',
        timerSeconds: 420,
      },
      {
        id: 'step-c2',
        order: 2,
        title: 'Nấu chín cá lóc',
        instruction:
          'Khi nước sôi bùng, thả nhẹ từng khứa cá lóc vào nồi để cá không bị tanh. Nấu lửa vừa 8 phút đến khi cá vừa chín tới.',
        timerSeconds: 480,
        tip: 'Không đảo mạnh tay để thịt cá nguyên khứa, không bị nát.',
      },
      {
        id: 'step-c3',
        order: 3,
        title: 'Thả rau & nêm nếm',
        instruction:
          'Cho đậu bắp, dọc mùng nấu 2 phút rồi thả giá đỗ, nêm thêm 1 muỗng nước mắm ngon cho dậy mùi. Tắt bếp, rắc ngò om, ngò gai và tỏi phi.',
        timerSeconds: 120,
      },
    ],
    tags: ['Canh chua', 'Thanh mát', 'Nhanh gọn'],
    createdAt: '2026-11-25T10:00:00.000Z',
  },
  {
    id: 'pho-ga-ta-ha-noi',
    title: 'Phở Gà Ta Nước Dùng Trong Thanh',
    description:
      'Nước dùng ngọt thanh từ xương gà và hành gừng nướng, thịt gà ta da giòn vàng ươm cho bữa sáng ấm bụng.',
    imageUrl:
      'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=900&q=80',
    category: 'Ăn sáng',
    difficulty: 'Trung bình',
    prepTimeMinutes: 20,
    cookTimeMinutes: 45,
    servings: 3,
    likes: 512,
    author: {
      id: 'chef-ha',
      name: 'Hà Nội Phố Bếp',
      handle: '@hanoiphobep',
      avatarUrl:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    ingredients: [
      {
        id: 'ing-p1',
        name: 'Gà ta làm sẵn',
        amount: 1,
        unit: 'con (khoảng 1.2kg)',
        category: 'Thịt & Hải sản',
      },
      {
        id: 'ing-p2',
        name: 'Bánh phở tươi',
        amount: 450,
        unit: 'g',
        category: 'Khô & Hạt',
      },
      {
        id: 'ing-p3',
        name: 'Hành tây & gừng tươi',
        amount: 1,
        unit: 'củ',
        note: 'Nướng thơm trên lửa',
        category: 'Rau củ',
      },
      {
        id: 'ing-p4',
        name: 'Thảo quả, hoa hồi, quế',
        amount: 1,
        unit: 'gói nhỏ',
        category: 'Gia vị',
      },
      {
        id: 'ing-p5',
        name: 'Hành lá, lá chanh, rau mùi',
        amount: 80,
        unit: 'g',
        category: 'Rau củ',
      },
    ],
    steps: [
      {
        id: 'step-p1',
        order: 1,
        title: 'Nướng gia vị & luộc gà',
        instruction:
          'Nướng hành tây, gừng và rang thơm hoa hồi, quế, thảo quả. Cho gà vào nồi nước lạnh ngập gà cùng gia vị nướng, đun sôi nhẹ rồi hạ lửa luộc 20 phút.',
        timerSeconds: 1200,
      },
      {
        id: 'step-p2',
        order: 2,
        title: 'Ngâm gà & ninh nước dùng',
        instruction:
          'Vớt gà ra ngâm nước đá 5 phút để da giòn vàng. Lọc thịt xé phay, thả phần xương gà trở lại nồi ninh thêm 20 phút, nêm muối, đường phèn và nước mắm.',
        timerSeconds: 1200,
      },
      {
        id: 'step-p3',
        order: 3,
        title: 'Trụng bánh phở & chan nước',
        instruction:
          'Trụng bánh phở qua nước sôi, xếp thịt gà, hành lá chẻ, lá chanh thái chỉ lên trên và chan nước dùng nóng hổi.',
        timerSeconds: 120,
      },
    ],
    tags: ['Phở', 'Ăn sáng', 'Miền Bắc'],
    createdAt: '2026-11-28T06:15:00.000Z',
  },
  {
    id: 'dau-hu-sot-ca-chua-chay',
    title: 'Đậu Hũ Non Sốt Cà Chua Nấm Hương',
    description:
      'Món chay đơn giản, thanh đạm nhưng cực kỳ bắt cơm với đậu hũ vàng ruộm bên ngoài, mềm béo bên trong.',
    imageUrl:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
    category: 'Chay',
    difficulty: 'Dễ',
    prepTimeMinutes: 10,
    cookTimeMinutes: 15,
    servings: 2,
    likes: 204,
    author: {
      id: 'user-me',
      name: DEFAULT_CURRENT_USER.name,
      handle: DEFAULT_CURRENT_USER.handle,
      avatarUrl: DEFAULT_CURRENT_USER.avatarUrl,
    },
    isUserCreated: true,
    ingredients: [
      {
        id: 'ing-d1',
        name: 'Đậu hũ trắng',
        amount: 3,
        unit: 'bìa',
        category: 'Khô & Hạt',
      },
      {
        id: 'ing-d2',
        name: 'Cà chua chín đỏ',
        amount: 3,
        unit: 'quả',
        category: 'Rau củ',
      },
      {
        id: 'ing-d3',
        name: 'Nấm hương tươi',
        amount: 100,
        unit: 'g',
        category: 'Rau củ',
      },
      {
        id: 'ing-d4',
        name: 'Nước tương chay',
        amount: 1.5,
        unit: 'muỗng canh',
        category: 'Gia vị',
      },
      {
        id: 'ing-d5',
        name: 'Hành boa-rô & tiêu',
        amount: null,
        unit: 'vừa đủ',
        category: 'Rau củ',
      },
    ],
    steps: [
      {
        id: 'step-d1',
        order: 1,
        title: 'Chiên vàng đậu hũ',
        instruction:
          'Cắt đậu hũ thành miếng vừa ăn, thấm khô nước rồi chiên vàng đều các mặt trong 6 phút. Vớt ra giấy thấm dầu.',
        timerSeconds: 360,
      },
      {
        id: 'step-d2',
        order: 2,
        title: 'Làm sốt cà chua nấm',
        instruction:
          'Phi thơm hành boa-rô, cho cà chua băm nhỏ và nấm hương vào xào nhuyễn, thêm 100ml nước và nước tương, nêm vừa miệng.',
        timerSeconds: 300,
      },
      {
        id: 'step-d3',
        order: 3,
        title: 'Rim đậu hũ thấm sốt',
        instruction:
          'Cho đậu hũ vào chảo sốt, rim lửa nhỏ 4 phút để sốt bám đều quanh từng miếng đậu, rắc tiêu và dùng nóng.',
        timerSeconds: 240,
      },
    ],
    tags: ['Món chay', '15 phút', 'Tiết kiệm'],
    createdAt: '2026-12-01T11:20:00.000Z',
  },
  {
    id: 'tra-dao-cam-sa',
    title: 'Trà Đào Cam Sả Mát Lạnh',
    description:
      'Thức uống giải nhiệt thơm nồng hương sả tươi, cam vàng mọng nước và vị trà đen thanh mát như ngoài quán.',
    imageUrl:
      'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&q=80',
    category: 'Đồ uống',
    difficulty: 'Dễ',
    prepTimeMinutes: 10,
    cookTimeMinutes: 10,
    servings: 2,
    likes: 289,
    author: {
      id: 'user-me',
      name: DEFAULT_CURRENT_USER.name,
      handle: DEFAULT_CURRENT_USER.handle,
      avatarUrl: DEFAULT_CURRENT_USER.avatarUrl,
    },
    isUserCreated: true,
    ingredients: [
      {
        id: 'ing-t1',
        name: 'Trà túi lọc vị đào',
        amount: 2,
        unit: 'túi',
        category: 'Khô & Hạt',
      },
      {
        id: 'ing-t2',
        name: 'Sả tươi đập dập',
        amount: 3,
        unit: 'cây',
        category: 'Rau củ',
      },
      {
        id: 'ing-t3',
        name: 'Cam vàng',
        amount: 1,
        unit: 'quả',
        category: 'Rau củ',
      },
      {
        id: 'ing-t4',
        name: 'Đào ngâm cắt miếng',
        amount: 6,
        unit: 'miếng',
        category: 'Khác',
      },
      {
        id: 'ing-t5',
        name: 'Siro đào hoặc mật ong',
        amount: 30,
        unit: 'ml',
        category: 'Gia vị',
      },
    ],
    steps: [
      {
        id: 'step-t1',
        order: 1,
        title: 'Nấu nước sả & ủ trà',
        instruction:
          'Đun sôi 350ml nước với sả đập dập trong 5 phút cho thơm. Tắt bếp, nhúng 2 túi trà ủ thêm 4 phút rồi bỏ xác trà và sả.',
        timerSeconds: 300,
      },
      {
        id: 'step-t2',
        order: 2,
        title: 'Pha trà & trang trí',
        instruction:
          'Vắt nửa quả cam lấy nước cốt, nửa quả cắt lát mỏng. Pha nước trà sả với nước cam, siro đào, thêm đá viên và xếp đào ngâm lên trên.',
        timerSeconds: 120,
      },
    ],
    tags: ['Giải nhiệt', 'Đồ uống', 'Dễ làm'],
    createdAt: '2026-12-03T14:00:00.000Z',
  },
];

function mergeWithLocalState(
  recipes: Recipe[],
  bookmarkedIds: string[],
  likedIds: string[],
  offlineIds: Set<string>
): Recipe[] {
  const bookmarkSet = new Set(bookmarkedIds);
  const likedSet = new Set(likedIds);

  return recipes.map((recipe) => ({
    ...recipe,
    isBookmarked: bookmarkSet.has(recipe.id),
    isLiked: likedSet.has(recipe.id),
    isOfflineSaved: offlineIds.has(recipe.id),
  }));
}

export const recipeService = {
  async getRecipes(): Promise<Recipe[]> {
    const [userRecipes, offlineRecipes, bookmarkedIds, likedIds] =
      await Promise.all([
        storage.getUserRecipes(),
        storage.getOfflineRecipes(),
        storage.getBookmarkedIds(),
        storage.getLikedIds(),
      ]);

    const offlineIds = new Set(offlineRecipes.map((r) => r.id));
    let remoteOrSeed: Recipe[] = SEED_RECIPES;

    if (isRemoteApiConfigured()) {
      try {
        remoteOrSeed = await api.get<Recipe[]>('/recipes');
      } catch {
        // Fallback to offline cache + seed recipes when offline
        remoteOrSeed = offlineRecipes.length > 0 ? offlineRecipes : SEED_RECIPES;
      }
    }

    const byId = new Map<string, Recipe>();
    for (const item of [...userRecipes, ...remoteOrSeed, ...offlineRecipes]) {
      if (!byId.has(item.id)) {
        byId.set(item.id, item);
      }
    }

    return mergeWithLocalState(
      Array.from(byId.values()),
      bookmarkedIds,
      likedIds,
      offlineIds
    );
  },

  async getRecipeById(id: string): Promise<Recipe | null> {
    if (isRemoteApiConfigured()) {
      try {
        const remote = await api.get<Recipe>(`/recipes/${encodeURIComponent(id)}`);
        const [bookmarkedIds, likedIds, offlineRecipes] = await Promise.all([
          storage.getBookmarkedIds(),
          storage.getLikedIds(),
          storage.getOfflineRecipes(),
        ]);
        return mergeWithLocalState(
          [remote],
          bookmarkedIds,
          likedIds,
          new Set(offlineRecipes.map((r) => r.id))
        )[0];
      } catch {
        // Fall through to local/offline lookup
      }
    }

    const all = await this.getRecipes();
    return all.find((item) => item.id === id) ?? null;
  },

  filterRecipes(recipes: Recipe[], filter: RecipeFilter): Recipe[] {
    const normalizedQuery = filter.query.trim().toLowerCase();

    const filtered = recipes.filter((recipe) => {
      if (filter.category !== 'Tất cả' && recipe.category !== filter.category) {
        return false;
      }

      if (
        filter.difficulty !== 'Tất cả' &&
        recipe.difficulty !== filter.difficulty
      ) {
        return false;
      }

      const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
      if (
        filter.maxTimeMinutes !== null &&
        totalTime > filter.maxTimeMinutes
      ) {
        return false;
      }

      if (normalizedQuery) {
        const inTitle = recipe.title.toLowerCase().includes(normalizedQuery);
        const inDesc = recipe.description.toLowerCase().includes(normalizedQuery);
        const inIngredients = recipe.ingredients.some((ing) =>
          ing.name.toLowerCase().includes(normalizedQuery)
        );
        const inTags = recipe.tags.some((tag) =>
          tag.toLowerCase().includes(normalizedQuery)
        );
        if (!inTitle && !inDesc && !inIngredients && !inTags) {
          return false;
        }
      }

      return true;
    });

    return filtered.sort((a, b) => {
      if (filter.sortBy === 'newest') {
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }
      if (filter.sortBy === 'quickest') {
        return (
          a.prepTimeMinutes +
          a.cookTimeMinutes -
          (b.prepTimeMinutes + b.cookTimeMinutes)
        );
      }
      return b.likes - a.likes;
    });
  },

  async createRecipe(
    payload: CreateRecipePayload,
    author: User = DEFAULT_CURRENT_USER
  ): Promise<Recipe> {
    const newRecipe: Recipe = {
      id: `recipe-${Date.now()}`,
      title: payload.title.trim(),
      description: payload.description.trim(),
      imageUrl:
        payload.imageUrl.trim() ||
        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80',
      category: payload.category,
      difficulty: payload.difficulty,
      prepTimeMinutes: Math.max(0, payload.prepTimeMinutes),
      cookTimeMinutes: Math.max(1, payload.cookTimeMinutes),
      servings: Math.max(1, payload.servings),
      likes: 0,
      isLiked: false,
      isBookmarked: true,
      isUserCreated: true,
      isOfflineSaved: true,
      author: {
        id: author.id,
        name: author.name,
        handle: author.handle,
        avatarUrl: author.avatarUrl,
      },
      ingredients: payload.ingredients.map((item, idx) => ({
        ...item,
        id: `ing-${Date.now()}-${idx}`,
      })),
      steps: payload.steps.map((step, idx) => ({
        ...step,
        id: `step-${Date.now()}-${idx}`,
        order: idx + 1,
      })),
      tags: payload.tags?.length ? payload.tags : [payload.category, 'Tự tạo'],
      createdAt: new Date().toISOString(),
    };

    if (isRemoteApiConfigured()) {
      try {
        await api.post<Recipe>('/recipes', newRecipe);
      } catch {
        // Save locally even when offline
      }
    }

    const existingUserRecipes = await storage.getUserRecipes();
    await storage.saveUserRecipes([newRecipe, ...existingUserRecipes]);
    await storage.saveOfflineRecipe(newRecipe);

    const bookmarkedIds = await storage.getBookmarkedIds();
    if (!bookmarkedIds.includes(newRecipe.id)) {
      await storage.saveBookmarkedIds([newRecipe.id, ...bookmarkedIds]);
    }

    return newRecipe;
  },

  async deleteRecipe(recipeId: string): Promise<void> {
    if (isRemoteApiConfigured()) {
      try {
        await api.delete(`/recipes/${encodeURIComponent(recipeId)}`);
      } catch {
        // Continue local deletion
      }
    }

    const existingUserRecipes = await storage.getUserRecipes();
    await storage.saveUserRecipes(
      existingUserRecipes.filter((item) => item.id !== recipeId)
    );
    await storage.removeOfflineRecipe(recipeId);
  },

  getShareMetadata(recipe: Recipe) {
    const deepLink = createRecipeDeepLink(recipe.id);
    const webLink = createRecipeWebLink(recipe.id);
    return {
      recipeId: recipe.id,
      title: recipe.title,
      deepLink,
      webLink,
      qrPayload: deepLink,
    };
  },
};

export default recipeService;
