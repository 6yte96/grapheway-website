import type { Metadata } from "next";
import { ActionsShowcase } from "@/components/dev/ActionsShowcase";
import { Architecture } from "@/components/dev/Architecture";
import { CompareTable } from "@/components/dev/CompareTable";
import { ConsolePreview } from "@/components/dev/ConsolePreview";
import { ConfigSwitcher } from "@/components/dev/ConfigSwitcher";
import { ExportsGrid } from "@/components/dev/ExportsGrid";
import { FAQ } from "@/components/dev/FAQ";
import { GetStarted } from "@/components/dev/GetStarted";
import { Hero } from "@/components/dev/Hero";
import { Quickstart } from "@/components/dev/Quickstart";
import { Narrative } from "@/components/dev/Narrative";
import { ProbeDemo } from "@/components/dev/ProbeDemo";
import { ProofBand } from "@/components/dev/ProofBand";
import { Traversal } from "@/components/dev/Traversal";
import { UseCases } from "@/components/dev/UseCases";
import { FAQS, GETTING_STARTED, SITE } from "@/components/dev/data";
import { pageMetadata } from "@/lib/seo";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export const metadata: Metadata = pageMetadata({
  title: "Grapheway: live knowledge graph and MCP for any website",
  description:
    "Turn any website into a live, typed knowledge graph and a native MCP endpoint. Agents discover, traverse, search and act on your content. Zero dependencies, no scraping, no fees.",
  path: "/",
  imageAlt:
    "Grapheway, turn your site into a live graph for AI agents",
});

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "Make a website agent-ready with Grapheway",
  description:
    "Install Grapheway, describe the site in one config file, and mount the graph, MCP and discovery surfaces.",
  totalTime: "PT10M",
  step: GETTING_STARTED.map((step) => ({
    "@type": "HowToStep",
    position: Number(step.step),
    name: step.title,
    text: step.description,
    url: `${SITE.site.replace(/\/$/, "")}/#get-started`,
  })),
};

export default function LandingPage() {
  return (
    <div className="gw-dev">
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Hero />
        <ProofBand />
        <section
          className="dev-section dev-section--ruled dev-livegraph"
          id="live-graph"
          aria-labelledby="live-graph-title"
        >
          <div className="dev-wrap">
            <div className="dev-section__head dev-section__head--wide">
              <div>
                <h2 className="dev-h2" id="live-graph-title">
                  Explore a live graph.
                </h2>
              </div>
              <p className="dev-body dev-section__lede">
                Search nodes, inspect their connections, and run agent actions
                against a real Express.js probe snapshot.
              </p>
            </div>
            <div className="dev-livegraph__frame">
              <ConsolePreview />
            </div>
          </div>
        </section>
        <section
          className="dev-section dev-section--ruled dev-quickstart-section"
          aria-labelledby="quickstart-title"
        >
          <div className="dev-wrap">
            <div className="dev-section__head dev-section__head--wide">
              <div>
                <h2 className="dev-h2" id="quickstart-title">Choose your path.</h2>
              </div>
              <p className="dev-body dev-section__lede">
                Add an agent surface to a site you own, or inspect a public site
                with the probe. Both start from one command.
              </p>
            </div>
            <Quickstart />
          </div>
        </section>
        <ConfigSwitcher />
        <Architecture />
        <ProbeDemo />
        <Traversal />
        <ActionsShowcase />
        <ExportsGrid />
        <UseCases />
        <Narrative />
        <CompareTable />
        <GetStarted />
        <FAQ />
      </main>
      <SiteFooter />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />
    </div>
  );
}
