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
      products(q: String, category: String): [Product!]!
      product(id: String!): Product
      productCategories: [String!]!
    }
  `,
  resolvers: {
    Query: {
      hello: () => "Hello from GraphQL Yoga!",
      departments: () => departments,
      department: (_parent: unknown, args: { id: string }) =>
        departments.find((d) => d.id === args.id) ?? null,
      // Filter server-side: name is a case-insensitive substring match, category
      // is an exact match. An empty/missing arg skips that filter; both combine
      // with AND. In a real app this would be an indexed database query.
      products: (
        _parent: unknown,
        args: { q?: string | null; category?: string | null },
      ) => {
        const query = (args.q ?? "").trim().toLowerCase();
        const category = (args.category ?? "").trim();
        return products.filter((p) => {
          const matchesName =
            query === "" ||
            p.fullDisplayName.toLowerCase().includes(query);
          const matchesCategory =
            category === "" ||
            (p.productCategory?.name ?? "Uncategorized") === category;
          return matchesName && matchesCategory;
        });
      },
      product: (_parent: unknown, args: { id: string }) =>
        products.find((p) => p.id === args.id) ?? null,
      // Distinct, sorted category names from the FULL catalog. The filtered
      // `products` result can't supply these, so the dropdown needs its own source.
      productCategories: () => {
        const names = new Set(
          products.map((p) => p.productCategory?.name ?? "Uncategorized"),
        );
        return Array.from(names).sort((a, b) => a.localeCompare(b));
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
