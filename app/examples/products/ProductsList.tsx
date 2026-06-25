import Image from "next/image";
import Link from "next/link";
import panel from "./ProductsList.module.css";

export type Product = {
  id: string;
  fullDisplayName: string;
  price: number | null;
  productCategory: { name: string } | null;
  brand: { name: string; isOwnBrand: boolean } | null;
  thumbnailImageUrls: { url: string }[] | null;
};

function categoryOf(product: Product): string {
  return product.productCategory?.name ?? "Uncategorized";
}

export default function ProductsList({
  products,
  categories,
  q,
  category,
}: {
  products: Product[];
  categories: string[];
  q: string;
  category: string;
}) {
  const count = products.length;

  return (
    <section className={panel.panel}>
      <h2 className={panel.heading}>Taco ingredients</h2>

      {/* A real GET form: submitting navigates to /examples/products?q=...&category=...
          so the server re-renders with the filtered list. Works with zero JS. */}
      <form
        className={panel.search}
        role="search"
        method="get"
        action="/examples/products"
      >
        <div className={panel.field}>
          <label className={panel.label} htmlFor="product-search">
            Search products by name
          </label>
          <input
            id="product-search"
            name="q"
            className={panel.input}
            type="search"
            placeholder="e.g. salsa"
            defaultValue={q}
          />
        </div>

        <div className={panel.field}>
          <label className={panel.label} htmlFor="product-category">
            Category
          </label>
          <select
            id="product-category"
            name="category"
            className={panel.select}
            defaultValue={category}
          >
            <option value="">All categories</option>
            {categories.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <button type="submit" className={panel.button}>
          Search
        </button>
      </form>

      <p className={panel.count} role="status" aria-live="polite">
        {count} {count === 1 ? "result" : "results"}
      </p>

      {count > 0 ? (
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
                    <span className={panel.name}>{product.fullDisplayName}</span>
                    <span className={panel.meta}>
                      {categoryOf(product)}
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
      ) : (
        <p className={panel.empty}>
          No products match your search. Try a different name or category.
        </p>
      )}
    </section>
  );
}
