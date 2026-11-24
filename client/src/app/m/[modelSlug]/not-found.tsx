import Link from "next/link";
import { EmptyState } from "@/components/common/empty-state";
import { buttonVariants } from "@/components/ui/button";

export default function PublicModelNotFound() {
  return (
    <div className="mx-auto w-full max-w-xl px-5 py-20">
      <EmptyState
        title="We could not find that product"
        description="Check the code on the label, or get in touch with the company that made the unit."
        action={
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Go to the home page
          </Link>
        }
      />
    </div>
  );
}
