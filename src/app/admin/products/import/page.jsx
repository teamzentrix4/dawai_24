import PageHeader from "@/components/Admin/PageHeader";
import ProductImportForm from "@/components/Admin/ProductImportForm";
import { importProducts } from "./actions";

export default function ProductImportPage() {
  return <section>
    <PageHeader title="Import products" parent="Products" description="Upload an Excel workbook to add products as drafts." />
    <ProductImportForm action={importProducts} />
  </section>;
}
