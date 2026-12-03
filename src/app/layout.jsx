import "./globals.css";
import AppChrome from "@/components/Common/AppChrome";
import { getPublicCategories } from "@/lib/publicCategories";

export const metadata={title:{default:"Davai24 – Online Pharmacy",template:"%s | Davai24"},description:"Shop medicines and healthcare products from the live Davai24 catalogue."};
export const viewport={width:"device-width",initialScale:1};

export default async function RootLayout({children}){
  const categories = await getPublicCategories();
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <AppChrome categories={categories}>
          {children}
        </AppChrome>
      </body>
    </html>
  );
}
