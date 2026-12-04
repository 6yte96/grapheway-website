import type { Metadata } from "next";
import { ActionsShowcase } from "@/components/dev/ActionsShowcase";
import { Architecture } from "@/components/dev/Architecture";
import { CompareTable } from "@/components/dev/CompareTable";
import { ConfigSwitcher } from "@/components/dev/ConfigSwitcher";
import { DevFooter } from "@/components/dev/DevFooter";
import { DevHeader } from "@/components/dev/DevHeader";
import { ExportsGrid } from "@/components/dev/ExportsGrid";
import { FAQ } from "@/components/dev/FAQ";
import { GetStarted } from "@/components/dev/GetStarted";
import { Hero } from "@/components/dev/Hero";
import { Narrative } from "@/components/dev/Narrative";
import { ProbeDemo } from "@/components/dev/ProbeDemo";
import { ProofBand } from "@/components/dev/ProofBand";
import { Traversal } from "@/components/dev/Traversal";
import { UseCases } from "@/components/dev/UseCases";
import { FAQS, GETTING_STARTED, SITE } from "@/components/dev/data";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Grapheway: live knowledge graph and MCP for any website",
  description:
    "Turn any website into a live, typed knowledge graph and a native MCP endpoint. Agents discover, traverse, search and act on your content. Zero dependencies, no scraping, no fees.",
  path: "/",
  imageAlt:
    "Grapheway, an open protocol for AI agents to read websites as a live knowledge graph",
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
      <DevHeader />
      <main id="main" tabIndex={-1}>
        <Hero />
        <ProofBand />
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
      <DevFooter />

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
