type PlaceholderModulePageProps = {
  title: string;
  description: string;
};

export function PlaceholderModulePage({
  title,
  description,
}: PlaceholderModulePageProps) {
  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <h2 className="text-2xl font-semibold">{title}</h2>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
      <p className="rounded-md border border-dashed border-zinc-300 px-4 py-3 text-xs text-amber-800 dark:border-zinc-700">
        Incomplete — planned in a later roadmap phase. Navigation reflects your
        role; features will light up as they ship.
      </p>
    </div>
  );
}