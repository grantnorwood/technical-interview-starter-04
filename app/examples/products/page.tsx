import { headers } from "next/headers";
import styles from "../../page.module.css";
import ProductsList, { type Product } from "./ProductsList";

const PRODUCTS_QUERY = /* GraphQL */ `
  query Products($q: String, $category: String) {
    products(q: $q, category: $category) {
      id
      fullDisplayName
      price
      productCategory {
        name
      }
      brand {
        name
        isOwnBrand
      }
      thumbnailImageUrls {
        url
      }
    }
    productCategories
  }
`;

type Catalog = {
  products: Product[];
  productCategories: string[];
};

// Build an absolute URL to our own GraphQL route. On the server, fetch() needs
// an absolute URL, so derive the origin from the incoming request headers.
async function getCatalog(q: string, category: string): Promise<Catalog> {
  const h = await headers();
  const host = h.get("host");
  const protocol = h.get("x-forwarded-proto") ?? "http";

  const res = await fetch(`${protocol}://${host}/api/graphql`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // The filter criteria travel to the server as GraphQL variables; the
    // resolver returns only the matching products.
    body: JSON.stringify({
      query: PRODUCTS_QUERY,
      variables: { q, category },
    }),
    // Always fetch fresh data at request time for this example.
    cache: "no-store",
  });

  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(json.errors[0].message);
  }

  return json.data;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  // The URL query string is the source of truth for the active filter.
  const { q = "", category = "" } = await searchParams;
  const { products, productCategories } = await getCatalog(q, category);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Products</h1>
      <div className={styles.content}>
        <p>
          A taco-night catalog fetched from the local GraphQL API{" "}
          <strong>on the server</strong>, at render time. Search and category
          filters run <strong>server-side</strong> via the URL query string.
          Select any product to open its{" "}
          <strong>Product Detail Page (PDP)</strong>, which fetches a single
          product by <code>id</code>.
        </p>
      </div>

      <ProductsList
        products={products}
        categories={productCategories}
        q={q}
        category={category}
      />
    </div>
  );
}
