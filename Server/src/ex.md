The TypeScript error is because `categoryId` is being passed as a plain `string` instead of the typed `Id<"categories">`. I'll fix the seed file to properly cast the IDs and avoid importing from `app/data/seedData` which doesn't exist in the Convex context.

<sagawalkArtifact type="file" filePath="convex/seed.ts">
import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

const seedCategories = [
  { name: "Cat Food", slug: "cat-food", image: "🐟", featured: true },
  { name: "Treats", slug: "treats", image: "🍗", featured: true },
  { name: "Toys", slug: "toys", image: "🧶", featured: true },
  { name: "Beds & Furniture", slug: "beds-furniture", image: "🛏️", featured: false },
  { name: "Litter & Supplies", slug: "litter-supplies", image: "🧹", featured: false },
  { name: "Health & Care", slug: "health-care", image: "💊", featured: true },
  { name: "Grooming", slug: "grooming", image: "✂️", featured: false },
  { name: "Accessories", slug: "accessories", image: "🎀", featured: false },
];

const seedProducts = [
  {
    name: "Premium Salmon Dry Food",
    description: "Grain-free salmon recipe with real fish as the first ingredient. Packed with omega-3 fatty acids for a healthy coat and skin.",
    price: 42.99,
    compareAtPrice: 54.99,
    images: "🐟",
    inventory: 45,
    featured: true,
    rating: 4.8,
    reviewCount: 128,
    categorySlug: "cat-food",
  },
  {
    name: "Organic Chicken Wet Food",
    description: "USDA organic chicken in savory gravy. No artificial preservatives, colors, or flavors. Complete and balanced nutrition.",
    price: 28.50,
    compareAtPrice: 35.00,
    images: "🍗",
    inventory: 32,
    featured: true,
    rating: 4.6,
    reviewCount: 89,
    categorySlug: "cat-food",
  },
  {
    name: "Interactive Laser Toy",
    description: "Automatic rotating laser toy with multiple speed settings. Keeps your cat active and entertained for hours.",
    price: 24.99,
    images: "🔴",
    inventory: 67,
    featured: true,
    rating: 4.5,
    reviewCount: 234,
    categorySlug: "toys",
  },
  {
    name: "Catnip Plush Mouse",
    description: "Soft plush mouse filled with premium organic catnip. Perfect for batting, pouncing, and cuddling.",
    price: 8.99,
    images: "🐭",
    inventory: 120,
    featured: false,
    rating: 4.3,
    reviewCount: 312,
    categorySlug: "toys",
  },
  {
    name: "Luxury Memory Foam Bed",
    description: "Orthopedic memory foam bed with removable washable cover. Supports joints and provides ultimate comfort.",
    price: 79.99,
    compareAtPrice: 99.99,
    images: "🛏️",
    inventory: 18,
    featured: true,
    rating: 4.9,
    reviewCount: 76,
    categorySlug: "beds-furniture",
  },
  {
    name: "Clumping Clay Litter",
    description: "Premium clumping clay litter with activated charcoal for superior odor control. 99.9% dust-free formula.",
    price: 19.99,
    images: "🧹",
    inventory: 85,
    featured: false,
    rating: 4.4,
    reviewCount: 198,
    categorySlug: "litter-supplies",
  },
  {
    name: "Flea & Tick Prevention",
    description: "Monthly topical treatment for cats over 9 lbs. Kills fleas, ticks, and chewing lice. Waterproof after 24 hours.",
    price: 56.00,
    compareAtPrice: 64.99,
    images: "💊",
    inventory: 40,
    featured: true,
    rating: 4.7,
    reviewCount: 156,
    categorySlug: "health-care",
  },
  {
    name: "Self-Cleaning Slicker Brush",
    description: "Ergonomic slicker brush with retractable bristles for easy cleaning. Removes loose fur and prevents matting.",
    price: 14.99,
    images: "✂️",
    inventory: 55,
    featured: false,
    rating: 4.2,
    reviewCount: 87,
    categorySlug: "grooming",
  },
  {
    name: "Adjustable Cat Harness",
    description: "Escape-proof harness with reflective strips for safe outdoor adventures. Breathable mesh material.",
    price: 18.50,
    images: "🎀",
    inventory: 38,
    featured: false,
    rating: 4.1,
    reviewCount: 143,
    categorySlug: "accessories",
  },
  {
    name: "Tuna Crunch Treats",
    description: "Crispy tuna-flavored treats with added taurine. Only 2 calories per treat. Perfect for training rewards.",
    price: 6.99,
    images: "🐟",
    inventory: 200,
    featured: true,
    rating: 4.6,
    reviewCount: 267,
    categorySlug: "treats",
  },
  {
    name: "Cat Tree Tower",
    description: "Multi-level cat tree with scratching posts, perches, and condo. Sisal-wrapped posts and soft plush platforms.",
    price: 129.99,
    compareAtPrice: 159.99,
    images: "🌳",
    inventory: 12,
    featured: true,
    rating: 4.8,
    reviewCount: 95,
    categorySlug: "beds-furniture",
  },
  {
    name: "Automatic Water Fountain",
    description: "Stainless steel water fountain with triple filtration. Encourages hydration with free-falling stream design.",
    price: 34.99,
    images: "💧",
    inventory: 28,
    featured: false,
    rating: 4.5,
    reviewCount: 178,
    categorySlug: "health-care",
  },
];

export const seedAll = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if categories already exist
    const existingCategories = await ctx.db
      .query("categories")
      .collect();

    if (existingCategories.length > 0) {
      return { categories: existingCategories.length, products: 0 };
    }

    // Insert categories and build a slug-to-id map
    const categoryIds = new Map<string, Id<"categories">>();
    for (const cat of seedCategories) {
      const id = await ctx.db.insert("categories", cat);
      categoryIds.set(cat.slug, id);
    }

    // Insert products, linking each to its category
    for (const prod of seedProducts) {
      const categoryId = categoryIds.get(prod.categorySlug);
      if (!categoryId) continue;

      const { categorySlug, ...productData } = prod;
      await ctx.db.insert("products", {
        ...productData,
        categoryId,
        createdAt: Date.now(),
      });
    }

    return {
      categories: seedCategories.length,
      products: seedProducts.length,
    };
  },
});
</sagawalkArtifact>

Fixed the TypeScript error by moving seed data directly into the Convex file and using `categorySlug` as a lookup key, then properly casting to `Id<"categories">` when inserting products.