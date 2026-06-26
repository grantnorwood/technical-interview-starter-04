import { createSchema } from "graphql-yoga";
import { departments, products } from "./mockData";

// The mock data stores image URLs as plain strings. The GraphQL `Image` type
// exposes a `url` and a `size`, so map each raw URL into that shape here.
const toImages = (urls: string[] | null | undefined, size: string) =>
  (urls ?? []).map((url) => ({ url, size }));

export const schema = createSchema({
  typeDefs: /* GraphQL */ `
    type Department {
      id: ID!
      name: String!
      aisle: Int!
    }

    "A single product/sku"
    type Product {
      id: String!
      productCategory: ProductCategory
      productPageURL: String
      maximumOrderQuantity: Float
      minimumOrderQuantity: Float
      productImageUrls: [Image]
      thumbnailImageUrls: [Image]
      brand: Brand
      fullDisplayName: String!
      productDescription: String
      price: Float
    }

    "A grouping of related Products"
    type ProductCategory {
      id: String
      name: String
    }

    "Brand name and own brand status"
    type Brand {
      name: String!
      isOwnBrand: Boolean!
    }

    "Image url with size information"
    type Image {
      url: String!
      size: ImageSize!
    }

    "Size of image"
    enum ImageSize {
      SMALL
      MEDIUM
      LARGE
    }

    type Query {
      hello: String!
      departments: [Department!]!
      department(id: ID!): Department
      "All products, optionally narrowed by a free-text search and/or a category id."
      products(search: String, category: String): [Product!]!
      product(id: String!): Product
      "Distinct product categories, derived from the product list."
      categories: [ProductCategory!]!
    }
  `,
  resolvers: {
    Query: {
      hello: () => "Hello from GraphQL Yoga!",
      departments: () => departments,
      department: (_parent: unknown, args: { id: string }) =>
        departments.find((d) => d.id === args.id) ?? null,
      products: (
        _parent: unknown,
        args: { search?: string | null; category?: string | null }
      ) => {
        const search = args.search?.trim().toLowerCase();
        const category = args.category?.trim();
        return products.filter((product) => {
          if (category && product.productCategory?.id !== category) {
            return false;
          }
          if (!search) return true;
          // Match the name, brand, and category so a search like "tortilla"
          // or "mi tienda" both work.
          const haystack = [
            product.fullDisplayName,
            product.brand?.name,
            product.productCategory?.name,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          return haystack.includes(search);
        });
      },
      product: (_parent: unknown, args: { id: string }) =>
        products.find((p) => p.id === args.id) ?? null,
      categories: () => {
        const byId = new Map<string, { id: string; name: string }>();
        for (const product of products) {
          const category = product.productCategory;
          if (category?.id && !byId.has(category.id)) {
            byId.set(category.id, category);
          }
        }
        return Array.from(byId.values());
      },
    },
    Product: {
      productImageUrls: (product: { productImageUrls?: string[] | null }) =>
        toImages(product.productImageUrls, "LARGE"),
      thumbnailImageUrls: (product: { thumbnailImageUrls?: string[] | null }) =>
        toImages(product.thumbnailImageUrls, "SMALL"),
    },
  },
});
