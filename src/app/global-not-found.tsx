import { getLocale } from "next-intl/server";
import RootLayout from "./[locale]/layout";
import NotFound from "./[locale]/not-found";

export default async function GlobalNotFound() {
  const locale = await getLocale();
  return (
    <RootLayout params={Promise.resolve({ locale })}>
      <NotFound />
    </RootLayout>
  );
}
