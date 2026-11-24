import { notFound } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { boardModelService } from "@/services/board-models/board-models.service";
import { APP_NAME } from "@/lib/constants";

/**
 * The public page behind the QR code on the product enclosure. That code
 * encodes this URL and nothing else. Customers must never see board serials,
 * test history, readings or operator names, so this page reads only
 * `model.publicSpec`.
 */
export async function generateMetadata({
  params,
}: PageProps<"/m/[modelSlug]">) {
  const { modelSlug } = await params;
  try {
    const model = await boardModelService.fetchPublicBoardModel(modelSlug);
    return {
      title: model.publicSpec.headline,
      description: model.publicSpec.summary,
    };
  } catch {
    return { title: "Product not found" };
  }
}

export default async function PublicModelPage({
  params,
}: PageProps<"/m/[modelSlug]">) {
  const { modelSlug } = await params;

  let model;
  try {
    model = await boardModelService.fetchPublicBoardModel(modelSlug);
  } catch {
    notFound();
  }

  const spec = model.publicSpec;

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12">
      <Badge tone="brand">Product information</Badge>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">
        {spec.headline}
      </h1>
      <p className="mt-3 text-lg text-brand-muted">{spec.summary}</p>

      <Card className="mt-8">
        <CardContent className="py-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-brand-muted">
            Highlights
          </h2>
          <ul className="mt-3 space-y-2">
            {spec.highlights.map((highlight) => (
              <li key={highlight} className="flex gap-2.5 text-sm">
                <span
                  aria-hidden
                  className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-primary"
                />
                {highlight}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardContent className="py-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-brand-muted">
            Specifications
          </h2>
          <dl className="mt-3 divide-y divide-border">
            {spec.specs.map((item) => (
              <div
                key={item.label}
                className="flex items-baseline justify-between gap-4 py-2.5 text-sm"
              >
                <dt className="text-brand-muted">{item.label}</dt>
                <dd className="font-medium">{item.value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <p className="mt-8 text-sm text-brand-muted">
        Every unit of this board is electrically tested before it leaves the
        factory. If something is wrong with yours, quote the model name above
        when you get in touch.
      </p>

      <p className="mt-6 text-xs text-brand-muted">
        Page served by {APP_NAME}.{" "}
        <Link href="/" className="underline hover:text-foreground">
          About this system
        </Link>
      </p>
    </div>
  );
}
