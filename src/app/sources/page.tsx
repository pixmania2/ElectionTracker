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
          Votes, electors and turnout for the 2022 assembly elections in Uttar Pradesh, Punjab, Uttarakhand, Goa and Manipur, and for
          the 32 by-elections held in those states from then to the end of 2025, come from the{" "}
          <a className="underline" href="https://www.eci.gov.in/statistical-reports">
            Election Commission of India&apos;s statistical reports
          </a>
          .
        </p>
        <p>
          Results for 2012 and 2017, the by-elections before 2022, and candidates&apos; past parties and terms come from the <b>TCPD Indian Elections Data</b> published through{" "}
          <a className="underline" href="https://lokdhaba.ashoka.edu.in/">
            Lok Dhaba
          </a>{" "}
          by the Trivedi Centre for Political Data at Ashoka University. TCPD compiles it from the Commission&apos;s
          reports. We use the archive snapshot published at{" "}
          <a className="underline" href="https://github.com/tcpd/tcpd-ld-data-archive">
            github.com/tcpd/tcpd-ld-data-archive
          </a>{" "}
          (data as of June 2023).
        </p>
        <p>
          We compared the two sources for all 690 seats in 2022. Every winner and winning party is the same. Candidates&apos; votes differ
          in six seats, by small amounts, and we show the Commission&apos;s. Its elector counts are lower than TCPD&apos;s in each state, so
          turnout for 2022 is slightly higher here than in TCPD.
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
          (
          <a className="underline" href="https://creativecommons.org/licenses/by/2.5/in/">
            Creative Commons Attribution 2.5 India
          </a>
          ). In Uttar Pradesh, Punjab, Uttarakhand and Goa they follow the 2008 delimitation. That exercise was put off in Manipur, whose
          seats are older, dating from the 1970s. We have simplified the shapes for the web, so they are for orientation and not for legal or survey use.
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
            For 2022 and later by-elections it counts everyone who voted; for 2012 and 2017 it is TCPD&apos;s figure, which can be a little
            lower because it leaves out some rejected votes. Compare turnout across those years with care.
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
            ))}, with a link to the publication cited for each poll. A poll listed without a sample size or a source is
            labelled so. We do not check how polls were done. Ranges are drawn at their midpoint. Polls can be switched off for the
            periods when the law does not allow them to be shown.
          </li>
        </ul>
      </Section>

      <Section title="Party background">
        <p>
          Notes on each party in Punjab, Uttarakhand, Goa and Manipur link to the articles they were checked against, at the top of the party&apos;s
          page. Where its votes come from is described from our own seat results, and from the Lokniti-CSDS post-poll surveys of 2022 as
          reported in The Hindu. Surveys are estimates: votes are secret.
        </p>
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
