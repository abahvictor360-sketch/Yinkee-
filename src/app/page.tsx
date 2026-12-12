import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Hero } from "@/components/home/hero";
import { About } from "@/components/home/about";
import { Occasions } from "@/components/home/occasions";
import { Gallery } from "@/components/home/gallery";
import { Upcoming } from "@/components/home/upcoming";
import { Services } from "@/components/home/services";
import { Book } from "@/components/home/book";
import { PlanDate } from "@/components/home/plan-date";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Occasions />
        <About />
        <Upcoming />
        <PlanDate />
        <Services />
        <Gallery />
        <Book />
      </main>
      <SiteFooter />
    </>
  );
}
