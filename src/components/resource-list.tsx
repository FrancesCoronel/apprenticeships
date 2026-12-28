import { Card } from "./card";
import type { ResourceGroup } from "@/data/resources";

interface Props {
  groups: ResourceGroup[];
}

const link = "font-bold text-terrace hover:text-terrace-hover underline underline-offset-4";

// The /resources page: each step of applying as a titled group, its links in one card.
export default function ResourceList({ groups }: Props) {
  return (
    <div className="flex flex-col gap-12 md:gap-16">
      {groups.map((group) => (
        <section
          key={group.id}
          id={group.id}
          aria-labelledby={`${group.id}-title`}
          className="flex flex-wrap items-start gap-x-12 gap-y-5"
        >
          <div className="w-full md:w-[280px] md:shrink-0 flex flex-col gap-3">
            <h2 id={`${group.id}-title`} className="font-display text-3xl font-bold tracking-tight">
              {group.title}
            </h2>
            <p className="text-ink-muted">{group.intro}</p>
          </div>
          <Card className="flex-[1_1_480px] min-w-0 px-6 py-6 md:px-8 md:py-8">
            <ul className="flex flex-col gap-6">
              {group.resources.map((resource) => (
                <li key={resource.href} className="flex flex-col gap-1">
                  <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <a href={resource.href} target="_blank" rel="noopener noreferrer" className={link}>
                      {resource.title}
                    </a>
                    <span className="text-sm text-ink-muted">{resource.source}</span>
                  </span>
                  <p>{resource.description}</p>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      ))}
    </div>
  );
}
