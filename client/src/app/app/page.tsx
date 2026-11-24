import { redirect } from "next/navigation";
import { DEFAULT_ORG_SLUG } from "@/lib/constants";

/** Until real auth resolves the user's tenant, send `/app` to the default one. */
export default function AppIndexPage() {
  redirect(`/app/${DEFAULT_ORG_SLUG}`);
}
