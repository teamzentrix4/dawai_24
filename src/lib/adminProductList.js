export function productListHref(query, filter, page = 1) {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  if (filter !== "all") params.set("filter", filter);
  if (page > 1) params.set("page", String(page));
  return params.size ? `/admin/products?${params}` : "/admin/products";
}
