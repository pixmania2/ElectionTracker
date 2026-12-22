import { PEOPLE, PLACES } from "@/lib/media";
import type { Metadata } from "next";
import { pollsUrl } from "@/lib/news/polls";
import { STATE_LIST } from "@/lib/states";

export const metadata: Metadata = { title: "Sources and methodology" };

export default function Sources() {
  return (
    <article data-place="imambara" className="mx-auto my-10 w-full max-w-3xl space-y-8 rounded-3xl bg-ink-950/70 px-5 py-10 text-fog-300 backdrop-blur-md sm:px-10">
      <header>
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-fog-100">Sources and methodology</h1>
        <p className="mt-2">Every number on this site comes from a public source listed here.</p>
      </header>

      <Section title="Election results">
        <p>
          Constituency results for the 2012, 2017 and 2022 assembly elections in Uttar Pradesh, Punjab, Uttarakhand, Goa and Manipur, and the by-elections held between them,
          come from the <b>TCPD Indian Elections Data</b> published through{" "}
          <a className="underline" href="https://lokdhaba.ashoka.edu.in/">
            Lok Dhaba
          </a>{" "}
          by the Trivedi Centre for Political Data at Ashoka University. TCPD compiles it from the Election Commission of
          India&apos;s statistical reports. We use the archive snapshot published at{" "}
          <a className="underline" href="https://github.com/tcpd/tcpd-ld-data-archive">
            github.com/tcpd/tcpd-ld-data-archive
          </a>{" "}
          (data as of June 2023), so by-elections after that date are not yet included.
        </p>
        <p className="rounded-lg border border-ink-700 bg-ink-900 p-3 text-sm">
          Ananay Agarwal, Neelesh Agrawal, Saloni Bhogale, Sudheendra Hangal, Francesca Refsum Jensenius, Mohit Kumar,
          Chinmay Narayan, Basim U Nissa, Priyamvada Trivedi, and Gilles Verniers. 2021. &ldquo;TCPD Indian Elections
          Data v2.0&rdquo;, Trivedi Centre for Political Data, Ashoka University.
        </p>
      </Section>

      <Section title="Constituency boundaries">
        <p>
          Assembly constituency shapes are from{" "}
          <a className="underline" href="https://github.com/datameet/maps">
            DataMeet&apos;s India maps
          </a>{" "}
          (MIT licence), drawn to the 2008 delimitation that has applied to every election here since 2012. The shapes are
          simplified for the web, so they are for orientation and not for legal or survey use.
        </p>
      </Section>

      <Section title="How figures are calculated">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <b>Margin</b> is the winner&apos;s votes minus the runner-up&apos;s, and as a percentage it is that gap divided by
            valid votes in the constituency.
          </li>
          <li>
            <b>Statewide vote share</b> sums each party&apos;s votes across all of a state&apos;s seats and divides by total valid votes.
          </li>
          <li>
            <b>Statewide turnout</b> is votes polled over registered electors, weighted by each seat&apos;s electorate.
          </li>
          <li>
            Party codes follow TCPD. Apna Dal (Soneylal) appears as ADAL in 2017 and ADS in 2022 and is shown as AD(S) in
            both; the National People&apos;s Party appears as NPEP in Manipur in 2017 and is shown as NPP.
          </li>
        </ul>
      </Section>

      <Section title="Campaign coverage">
        <p>
          Each state&apos;s coverage page reads headlines, never article text, from Google News search feeds (in English, and in Hindi for UP, Punjab
          and Uttarakhand) and from publishers&apos; own RSS feeds, named at the foot of each page. Every
          headline links to its publisher. Publisher feeds are filtered to election headlines by keyword. Feeds are
          re-read at most once an hour.
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <b>Party and topic tags</b> come from keyword rules on the headline (party names, leaders, Hindi spellings).
            They can miss or mislabel a headline; the rules are in <code>src/lib/content</code>.
          </li>
          <li>
            <b>Same story, different headlines</b> groups headlines in the same language whose distinctive words overlap
            by 30% or more, and shows groups covered by at least two outlets.
          </li>
          <li>
            <b>Party mentions by outlet</b> counts how often each outlet&apos;s election headlines name a party. It measures
            attention, not tone or bias.
          </li>
          <li>
            <b>Opinion polls</b> are read from{" "}
            Wikipedia&apos;s tables (CC BY-SA) for{" "}
            {STATE_LIST.map((st, i) => (
              <span key={st.code}>
                {i > 0 && (i === STATE_LIST.length - 1 ? " and " : ", ")}
                <a className="underline" href={pollsUrl(st.code)}>
                  {st.name}
                </a>
              </span>
            ))}, where each row cites the pollster. Ranges are drawn at their midpoint.
          </li>
        </ul>
      </Section>

      <Section title="Photographs">
        <p>
          Landmark and leader photos come from Wikimedia Commons, using the lead image of each Wikipedia article. Only freely
          licensed files are used (Creative Commons, public domain, GNU FDL, or India&apos;s Government Open Data Licence), and
          each is credited below. <code>npm run fetch:images</code> downloads them again.
        </p>
        <ul className="grid gap-x-6 gap-y-1 text-xs sm:grid-cols-2">
          {[...PLACES, ...PEOPLE].map((x) => (
            <li key={x.src}>
              <a className="underline decoration-ink-600 underline-offset-2 hover:text-fog-100" href={x.credit.page}>
                {x.name}
              </a>
              : {x.credit.artist.slice(0, 60)}, {x.credit.license}
            </li>
          ))}
        </ul>
      </Section>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-xl font-bold text-fog-100">{title}</h2>
      {children}
    </section>
  );
}
