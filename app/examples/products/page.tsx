import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import styles from "../../page.module.css";
import panel from "./ProductsList.module.css";

type Product = {
  id: string;
  fullDisplayName: string;
  price: number | null;
  productCategory: { id: string | null; name: string } | null;
  brand: { name: string; isOwnBrand: boolean } | null;
  thumbnailImageUrls: { url: string }[] | null;
};

type Category = {
  id: string;
  name: string;
};

const PRODUCTS_QUERY = /* GraphQL */ `
  query Products($search: String, $category: String) {
    products(search: $search, category: $category) {
      id
      fullDisplayName
      price
      productCategory {
        id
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
    categories {
      id
      name
    }
  }
`;

// Build an absolute URL to our own GraphQL route. On the server, fetch() needs
// an absolute URL, so derive the origin from the incoming request headers.
async function getProducts(
  search: string,
  category: string
): Promise<{ products: Product[]; categories: Category[] }> {
  const h = await headers();
  const host = h.get("host");
  const protocol = h.get("x-forwarded-proto") ?? "http";

  const res = await fetch(`${protocol}://${host}/api/graphql`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: PRODUCTS_QUERY,
      // Empty strings mean "no filter" — send null so the resolver skips them.
      variables: { search: search || null, category: category || null },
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
  const { q = "", category = "" } = await searchParams;
  const { products, categories } = await getProducts(q, category);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Products</h1>
      <div className={styles.content}>
        <p>
          A taco-night catalog fetched from the local GraphQL API{" "}
          <strong>on the server</strong>, at render time. Search and category
          filtering are applied <strong>server-side</strong> through the GraphQL{" "}
          <code>products(search, category)</code> query. Select any product to
          open its <strong>Product Detail Page (PDP)</strong>.
        </p>
      </div>

      <section className={panel.panel}>
        <h2 className={panel.heading}>Taco ingredients</h2>

        {/* Native GET form: submitting (Enter or the Search button) puts `q` and
            `category` in the URL, which re-runs this Server Component's fetch. */}
        <form className={panel.controls} method="get" role="search">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search products…"
            aria-label="Search products"
            className={panel.search}
          />
          <select
            name="category"
            defaultValue={category}
            aria-label="Filter by category"
            className={panel.select}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button type="submit" className={panel.submit}>
            Search
          </button>
        </form>

        {products.length === 0 ? (
          <p className={panel.empty}>No products match your search.</p>
        ) : (
          <ul className={panel.list}>
            {products.map((product) => {
              const thumbnail = product.thumbnailImageUrls?.[0]?.url;
              return (
                <li key={product.id}>
                  <Link
                    href={`/examples/products/${product.id}`}
                    className={panel.item}
                  >
                    {thumbnail ? (
                      <Image
                        className={panel.thumb}
                        src={thumbnail}
                        alt={product.fullDisplayName}
                        width={56}
                        height={56}
                      />
                    ) : (
                      <span className={panel.thumb} aria-hidden="true" />
                    )}
                    <span className={panel.info}>
                      <span className={panel.name}>
                        {product.fullDisplayName}
                      </span>
                      <span className={panel.meta}>
                        {product.productCategory?.name ?? "Uncategorized"}
                        {product.brand?.name ? ` · ${product.brand.name}` : ""}
                      </span>
                    </span>
                    <span className={panel.price}>
                      {product.price != null
                        ? `$${product.price.toFixed(2)}`
                        : "—"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
