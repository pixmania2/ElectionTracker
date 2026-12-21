import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sources and methodology" };

export default function Sources() {
  return (
    <article className="max-w-3xl space-y-8 text-stone-700">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">Sources and methodology</h1>
        <p className="mt-2">Every number on this site comes from a public source listed here.</p>
      </header>

      <Section title="Election results">
        <p>
          Constituency results for the 2012, 2017 and 2022 general elections, and the by-elections held between them,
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
        <p className="rounded-lg border border-stone-200 bg-white p-3 text-sm">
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
          (MIT licence), drawn to the 2008 delimitation that has applied to every UP election since 2012. The shapes are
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
            <b>Statewide vote share</b> sums each party&apos;s votes across all 403 seats and divides by total valid votes.
          </li>
          <li>
            <b>Statewide turnout</b> is votes polled over registered electors, weighted by each seat&apos;s electorate.
          </li>
          <li>
            Party codes follow TCPD. Apna Dal (Soneylal) appears as ADAL in 2017 and ADS in 2022 and is shown as AD(S) in
            both.
          </li>
        </ul>
      </Section>

      <Section title="Coming next">
        <p>
          News from the campaign tagged by seat and party, 2027 candidates and their affidavits (from ECI and ADR/MyNeta)
          and a transparent seat-leaning estimate. Each will list its sources here.
        </p>
      </Section>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
      {children}
    </section>
  );
}
