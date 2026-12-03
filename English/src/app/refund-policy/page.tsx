import type { Metadata } from 'next';
import LegalPage, { type LegalContent } from '@/components/LegalPage';

/** Static route metadata for the Refund Policy page. */
export const metadata: Metadata = {
  title: 'Refund Policy',
  description:
    'Refund policy for AurVeZly Cloud: eligibility, process, and timeline for digital service refunds.',
};

/** Structured English Refund Policy rendered into the shared legal template. */
const content: LegalContent = {
  title: 'Refund Policy',
  summary: 'Eligibility, exceptions, and refund processing timeline for AurVeZly Cloud digital services.',
  sections: [
    {
      id: 'summary',
      title: '1. Summary of Refund Policy',
      body: (
        <>
          <p>
            AurVeZly Cloud provides digital services that are activated immediately after payment confirmation.
            Because digital services are consumed instantly, refunds are granted only under the conditions below.
          </p>
        </>
      ),
    },
    {
      id: 'eligibility',
      title: '2. Eligibility for Refund',
      body: (
        <>
          <p>A refund may be requested if:</p>
          <ul>
            <li>The service failed to activate within 24 hours after payment confirmation due to an internal system issue.</li>
            <li>You were charged twice for the same transaction.</li>
            <li>The service does not match the description on the product page.</li>
          </ul>
          <p>
            Refund requests must be submitted within 7 calendar days of the original payment date.
          </p>
        </>
      ),
    },
    {
      id: 'exceptions',
      title: '3. Services Not Eligible for Refund',
      body: (
        <>
          <p>The following are not eligible for a refund:</p>
          <ul>
            <li>Service resources that have already been used (VPS, VDS, hosting, Minecraft server uptime, AI tokens consumed).</li>
            <li>Accounts suspended due to a violation of the Terms of Service.</li>
            <li>Services cancelled more than 7 days after payment.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'process',
      title: '4. How to Request a Refund',
      body: (
        <>
          <p>
            Send an email to <a href="mailto:rhdevofficial29@gmail.com">rhdevofficial29@gmail.com</a> with the subject
            &ldquo;Refund Request&rdquo; and include your account email, invoice number, and reason for the request.
          </p>
          <p>We will review your request within 3 business days.</p>
        </>
      ),
    },
    {
      id: 'timeline',
      title: '5. Refund Processing Time',
      body: (
        <>
          <p>
            Approved refunds are processed within <strong>3 to 7 business days</strong> and returned to the original
            payment method (QRIS, e-wallet, or Virtual Account).
          </p>
        </>
      ),
    },
    {
      id: 'disputes',
      title: '6. Payment Disputes',
      body: (
        <p>
          We encourage users to contact us before filing a dispute (chargeback) with the payment provider. Most issues
          can be resolved faster through the official support channel. A chargeback filed without prior communication
          may result in account suspension during the verification process.
        </p>
      ),
    },
    {
      id: 'changes',
      title: '7. Policy Changes',
      body: (
        <p>
          This policy may be updated at any time. The applicable version is the latest one published on this page.
          Changes do not apply retroactively to requests already approved.
        </p>
      ),
    },
  ],
};

/** Static Refund Policy page component. */
export default function RefundPolicyPage() {
  return <LegalPage content={content} updated="November 2026" />;
}
