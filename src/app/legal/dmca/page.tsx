import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'DMCA Policy | The Crimson Bench',
  description:
    'DMCA copyright policy for The Crimson Bench — how to file an infringement notice, counter-notice procedure, and repeat-infringer policy.',
  alternates: { canonical: '/legal/dmca' },
}

export default function DmcaPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <h1 className="font-serif text-3xl font-normal text-slate-900 dark:text-white mb-8">DMCA Policy</h1>
      <div className="space-y-5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        <p>Last updated: December 2026</p>
        <p>
          The Crimson Bench LLC respects the intellectual property of others and expects its users to do the
          same. We respond to clear notices of alleged copyright infringement that comply with the Digital
          Millennium Copyright Act (17 U.S.C. § 512). This policy explains how to submit a notice, how to
          respond with a counter-notice, and how we handle repeat infringers.
        </p>

        <h2 className="font-serif text-xl text-slate-900 dark:text-white pt-4">Filing a Notice of Infringement</h2>
        <p>
          If you believe content available on crimsonbench.com infringes a copyright you own or control, send a
          written notice to our Designated Agent that includes all of the following:
        </p>
        <ul className="list-disc pl-6 space-y-2">
          <li>A physical or electronic signature of the copyright owner or a person authorized to act on their behalf.</li>
          <li>Identification of the copyrighted work claimed to have been infringed.</li>
          <li>Identification of the material that is claimed to be infringing, with enough detail (such as a URL) for us to locate it.</li>
          <li>Your name, mailing address, telephone number, and email address.</li>
          <li>A statement that you have a good-faith belief that the disputed use is not authorized by the copyright owner, its agent, or the law.</li>
          <li>A statement, made under penalty of perjury, that the information in the notice is accurate and that you are the copyright owner or authorized to act on the owner&rsquo;s behalf.</li>
        </ul>

        <h2 className="font-serif text-xl text-slate-900 dark:text-white pt-4">Designated Agent</h2>
        <p>
          Send notices to our DMCA Designated Agent:
          <br />
          The Crimson Bench LLC — DMCA Agent
          <br />
          Email: <a href="mailto:dmca@crimsonbench.com" className="text-[#B01C24] hover:underline">dmca@crimsonbench.com</a>
        </p>

        <h2 className="font-serif text-xl text-slate-900 dark:text-white pt-4">Our Response</h2>
        <p>
          Upon receiving a compliant notice, we will remove or disable access to the material in question and
          make a reasonable effort to notify the user who posted it. We may provide the user with a copy of the
          notice, including the contact information you supplied.
        </p>

        <h2 className="font-serif text-xl text-slate-900 dark:text-white pt-4">Counter-Notification</h2>
        <p>
          If your material was removed and you believe the removal was a mistake or misidentification, you may
          send a counter-notice to the Designated Agent that includes:
        </p>
        <ul className="list-disc pl-6 space-y-2">
          <li>Your physical or electronic signature.</li>
          <li>Identification of the material that was removed and the location at which it appeared before removal.</li>
          <li>A statement, under penalty of perjury, that you have a good-faith belief the material was removed as a result of mistake or misidentification.</li>
          <li>Your name, address, and telephone number, and a statement that you consent to the jurisdiction of the federal district court for your address (or, if outside the United States, the Southern District of New York), and that you will accept service of process from the party who filed the original notice.</li>
        </ul>
        <p>
          If we receive a valid counter-notice, we may restore the material in 10 to 14 business days unless the
          original complainant notifies us that they have filed a court action seeking to restrain the activity.
        </p>

        <h2 className="font-serif text-xl text-slate-900 dark:text-white pt-4">Repeat Infringers</h2>
        <p>
          We terminate the accounts of users who are determined to be repeat infringers. We may also remove
          content and suspend accounts at our discretion, with or without notice.
        </p>

        <h2 className="font-serif text-xl text-slate-900 dark:text-white pt-4">Misrepresentations</h2>
        <p>
          Under Section 512(f), any person who knowingly materially misrepresents that material is infringing, or
          that it was removed by mistake, may be liable for damages. Submit notices and counter-notices only for
          material you have a genuine right to act on.
        </p>
      </div>
    </div>
  )
}
