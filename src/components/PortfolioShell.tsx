import { AvatarDissolve } from "@/components/AvatarDissolve";
import { ContactBadges } from "@/components/ContactBadges";
import { ProjectCarousel } from "@/components/ProjectCarousel";
import type { PortfolioData } from "@/data/portfolio";

export interface PortfolioShellProps {
  readonly data: PortfolioData;
}

export function PortfolioShell({ data }: PortfolioShellProps) {
  const { profile, projects, contacts } = data;

  return (
    <div className="relative z-10 flex min-h-dvh w-full flex-col px-5 pt-4 pb-6 sm:px-8 lg:h-dvh lg:overflow-hidden lg:px-10 lg:pt-5 lg:pb-5 xl:px-14">
      {/* Top Brand Header + 1px Divider */}
      <header className="shrink-0">
        <div className="flex items-center justify-between pb-3 lg:px-12 lg:pb-4 xl:px-20">
          <span className="font-brand text-3xl tracking-[0.14em] text-white drop-shadow-[0_0_16px_rgba(255,15,57,0.5)] sm:text-4xl lg:text-[2.6rem]">
            {profile.brand}
          </span>
          <span className="font-body text-[13px] tracking-[0.22em] text-white/60 uppercase">
            Portfolio // v1
          </span>
        </div>
        <div className="h-px w-full bg-gradient-to-r from-[#ff0f39]/75 via-white/25 to-white/10" />
      </header>

      {/* Main Content: Desktop 2-column 100dvh vs Mobile 2-screen vertical scroll */}
      <main className="flex flex-1 flex-col lg:min-h-0 lg:grid lg:grid-cols-12 lg:gap-8 lg:pt-3 xl:gap-12">
        {/* Mobile Screen 1 Avatar (hidden on desktop where avatar lives in right column) */}
        <section
          aria-label="Portrait"
          className="flex items-center justify-center pt-4 pb-2 lg:hidden"
        >
          <AvatarDissolve
            avatarPath={profile.avatarPath}
            avatarAlt={profile.avatarAlt}
          />
        </section>

        {/* Left Column (Desktop) / Bio (Mobile Screen 1) + Contact Badges (Desktop bottom) */}
        <section
          aria-label="About and contact"
          className="flex flex-col justify-between pb-8 lg:col-span-5 lg:min-h-0 lg:py-4 lg:pl-12 xl:pl-20"
        >
          <div className="space-y-4 lg:mt-14 lg:max-w-xl lg:space-y-5 xl:mt-20">
            <h1 className="font-heading text-3xl tracking-[0.06em] text-white sm:text-4xl lg:text-5xl lg:leading-tight">
              {profile.heading}
            </h1>
            <p className="font-body text-base leading-relaxed tracking-[0.02em] text-neutral-200/95 sm:text-[17px] lg:text-[19px] lg:leading-relaxed">
              {profile.bio}
            </p>
          </div>

          {/* Desktop Contact Badges */}
          <div className="hidden lg:block lg:pt-6">
            <ContactBadges contacts={contacts} variant="desktop" />
          </div>
        </section>

        {/* Right Column (Desktop: Avatar + Gradient Dissolve Zone + Unchopped Horizontal Carousel matched in width) / Mobile Screen 2 */}
        <section
          aria-label="Featured projects"
          className="flex flex-col justify-between gap-6 pb-6 lg:col-span-7 lg:min-h-0 lg:items-end lg:gap-0 lg:pr-12 lg:pb-3 xl:pr-20"
        >
          <div className="flex w-full flex-col justify-between gap-6 lg:ml-auto lg:h-full lg:min-h-0 lg:max-w-[620px] lg:gap-0 xl:max-w-[660px]">
            {/* Desktop Avatar Dissolve + Gradient Area above Carousel */}
            <div className="hidden lg:flex lg:min-h-0 lg:w-full lg:flex-1 lg:items-start lg:justify-center">
              <AvatarDissolve
                avatarPath={profile.avatarPath}
                avatarAlt={profile.avatarAlt}
              />
            </div>

            {/* Interactive Coverflow Project Carousel */}
            <div className="w-full shrink-0 lg:pt-1">
              <ProjectCarousel projects={projects} />
            </div>

            {/* Mobile Staggered Contact Badges (Screen 2 lower) */}
            <div className="pt-2 lg:hidden">
              <ContactBadges contacts={contacts} variant="mobile" />
            </div>
          </div>
        </section>
      </main>

      {/* Bottom 1px Horizontal Divider */}
      <footer className="shrink-0 pt-2">
        <div className="h-px w-full bg-gradient-to-r from-white/15 via-[#ff0f39]/55 to-white/15" />
      </footer>
    </div>
  );
}
