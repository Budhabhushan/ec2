import { Product } from "../models/Product.js";
import { getCache, setCache } from "../utils/cache.js";
import { dbName } from "../../dbconfig.js";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getProducts(params) {
  const {
    search = "",
    category = "",
    cursor = "",
    pageSize = 30,
    sort = "newest",
  } = params;

  const limit = Math.min(Math.max(Number(pageSize) || 30, 1), 100);

  // Normalize search parameters for cache reuse.
  const normalizedSearch = search.trim().toLowerCase();

  const cacheKey = `products:${dbName}:${JSON.stringify({
    search: normalizedSearch,
    category,
    cursor,
    limit,
    sort,
  })}`;

  // 1. Check Redis.
  const cachedData = await getCache(cacheKey);
  if (cachedData) {
    return {
      ...cachedData,
      cache: "HIT",
    };
  }

  // 2. Build MongoDB query.
  const query = {
    status: "active",
  };
  if (category) {
    query.category = category;
  }
  if (normalizedSearch) {
    query.name = {
      $regex: `^${escapeRegex(normalizedSearch)}`,
      $options: "i",
    };
  }

  // 3. Cursor-based pagination.
  if (cursor) {
    const cursorProduct = await Product.findById(cursor)
      .select("_id createdAt price")
      .lean();

    if (!cursorProduct) {
      throw new Error("Invalid pagination cursor");
    }

    if (sort === "price_asc") {
      query.$or = [
        { price: { $gt: cursorProduct.price } },
        {
          price: cursorProduct.price,
          _id: { $gt: cursorProduct._id },
        },
      ];
    } else {
      query.$or = [
        { createdAt: { $lt: cursorProduct.createdAt } },
        {
          createdAt: cursorProduct.createdAt,
          _id: { $lt: cursorProduct._id },
        },
      ];
    }
  }
  // 4. Sorting.
  const sortOption =
    sort === "price_asc" ? { price: 1, _id: 1 } : { createdAt: -1, _id: -1 };

  // 5. Fetch only required fields.
  const products = await Product.find(query)
    .select("name category price createdAt")
    .sort(sortOption)
    .limit(limit + 1)
    .lean();

  const hasMore = products.length > limit;
  const items = products.slice(0, limit);

  const result = {
    items,
    nextCursor: hasMore ? items[items.length - 1]._id : null,
    hasMore,
  };

  // 6. Save response in Redis.
  await setCache(cacheKey, result, 60);

  return {
    ...result,
    cache: "MISS",
  };
}

export { getProducts };
