import Link from "next/link";
import { EmptyState } from "@/components/common/empty-state";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-xl px-5 py-20">
      <EmptyState
        title="Page not found"
        description="That link does not point anywhere in this app."
        action={
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Go to the home page
          </Link>
        }
      />
    </div>
  );
}
