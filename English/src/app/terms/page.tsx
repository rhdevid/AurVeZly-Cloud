import type { Metadata } from 'next';
import LegalPage, { type LegalContent } from '@/components/LegalPage';

/** Static route metadata for the Terms of Service page. */
export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Terms of service for AurVeZly Cloud: VPS, VDS, shared hosting, Minecraft servers, and AI model access.',
};

/** Structured English Terms of Service rendered into the shared legal template. */
const content: LegalContent = {
  title: 'Terms of Service',
  summary: 'Rules for using the cloud, hosting, game server, and AI model services at AurVeZly Cloud.',
  sections: [
    {
      id: 'definitions',
      title: '1. Definitions',
      body: (
        <>
          <p>
            <strong>AurVeZly Cloud</strong> (&ldquo;we&rdquo;, &ldquo;the platform&rdquo;) is a cloud and digital
            services provider covering Virtual Private Server (VPS), Virtual Dedicated Server (VDS), shared hosting,
            Minecraft servers, and AI model access through an API gateway.
          </p>
          <p>
            <strong>User</strong> means any person or business entity that registers, pays for, or uses the service.{' '}
            <strong>Account</strong> means the access identity created by the user on the platform.{' '}
            <strong>Service</strong> means all paid and free products provided by the platform.
          </p>
        </>
      ),
    },
    {
      id: 'acceptance',
      title: '2. Acceptance of Terms',
      body: (
        <>
          <p>
            By registering, making a payment, or using the service, the user confirms they have read, understood, and
            accepted these Terms of Service together with the Privacy Policy and Refund Policy, which form a single
            agreement.
          </p>
          <p>
            The user must be at least 18 years old or have lawful permission from a parent or guardian. Where the user
            acts on behalf of a business entity, the user confirms authority to bind that entity.
          </p>
        </>
      ),
    },
    {
      id: 'usage',
      title: '3. Service Usage Terms',
      body: (
        <>
          <p>The user is fully responsible for all activity occurring on their account and services.</p>
          <ul>
            <li>Access credentials (passwords, SSH keys, API keys) are confidential and must not be shared.</li>
            <li>The user must maintain server security configuration, including software updates.</li>
            <li>The user must comply with the laws of the Republic of Indonesia and applicable jurisdictions.</li>
            <li>The user must use resources within the limits of the ordered plan.</li>
            <li>The user must report suspected account misuse to us through the official contact channel.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'prohibited',
      title: '4. Prohibited Activities',
      body: (
        <>
          <p>We may suspend or terminate the service without prior notice if the following activity is found:</p>
          <ul>
            <li>
              <strong>Cyber attacks:</strong> Distributed Denial of Service (DDoS), mass port scanning, brute force,
              or exploitation of third-party systems.
            </li>
            <li>
              <strong>Phishing and fraud:</strong> creating fake sites or emails to steal data, including investment
              schemes and fraud disguised as financial services.
            </li>
            <li>
              <strong>Unauthorized cryptocurrency mining:</strong> mining coins on plans not intended for it, or
              mining that places excessive load on resources.
            </li>
            <li>
              <strong>Illegal content:</strong> child sexual abuse material, unlicensed gambling, violent content,
              malware distribution, and copyright infringement.
            </li>
            <li>
              <strong>API abuse:</strong> using API keys for spam, aggressive scraping, generating misleading content,
              or attempting to bypass quota limits and security mechanisms.
            </li>
            <li>
              <strong>Spam and bulk mailing:</strong> sending bulk email or messages without recipient consent.
            </li>
            <li>
              <strong>Other legal violations:</strong> any activity that violates applicable laws and regulations.
            </li>
          </ul>
          <p>
            Violations may result in immediate suspension, data deletion, and/or reporting to the competent
            authorities, without any obligation to refund.
          </p>
        </>
      ),
    },
    {
      id: 'payment',
      title: '5. Payment and Renewal',
      body: (
        <>
          <p>
            All payments are processed through an official payment gateway (Midtrans) supporting QRIS, e-wallets, and
            Virtual Accounts. We do not accept payments outside the official channels listed on the platform.
          </p>
          <ul>
            <li>Prices are listed in US dollars and may change with prior notice.</li>
            <li>The service becomes active once payment is confirmed by the payment gateway.</li>
            <li>
              Renewal can be performed manually through the dashboard. Where automatic renewal is enabled, the user
              agrees to recurring billing according to the selected cycle.
            </li>
            <li>Invoices are issued electronically and are available in the account dashboard.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'suspension',
      title: '6. Suspension and Termination',
      body: (
        <>
          <p>The service may be suspended under any of the following conditions:</p>
          <ul>
            <li>Payment passes the due date stated on the invoice.</li>
            <li>There is an indication of a Terms of Service violation or a valid abuse report.</li>
            <li>Outstanding fees remain from a previous billing cycle.</li>
          </ul>
          <p>
            For suspension due to late payment, user data is retained for a limited grace period. If the grace period
            ends without payment resolution, the service and its data may be permanently deleted. We are not liable
            for data loss resulting from such deletion.
          </p>
          <p>
            The user may stop the service at any time through the dashboard. Termination does not cancel payment
            obligations for the period already in progress.
          </p>
        </>
      ),
    },
    {
      id: 'sla',
      title: '7. Service Level and Maintenance',
      body: (
        <>
          <p>
            We target 99.9% monthly service availability, calculated excluding scheduled maintenance. This target is a
            best-effort commitment and not a warranty without exception.
          </p>
          <ul>
            <li>Scheduled maintenance is announced through the dashboard or email before execution.</li>
            <li>Emergency maintenance may be performed without prior notice to prevent wider disruption.</li>
            <li>
              Disruptions caused by user configuration, third-party networks, or force majeure are not counted as SLA
              breaches.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: 'liability',
      title: '8. Limitation of Liability',
      body: (
        <>
          <p>
            The service is provided &ldquo;as is&rdquo;. To the extent permitted by law, our liability for any loss is
            limited to the maximum value of the relevant service payment in the last billing cycle.
          </p>
          <p>
            We are not liable for loss of profit, data loss caused by user negligence, third-party service
            disruptions, or other indirect losses. The user is responsible for maintaining their own data backups.
          </p>
        </>
      ),
    },
    {
      id: 'intellectual-property',
      title: '9. Intellectual Property',
      body: (
        <p>
          All trademarks, logos, code, and platform materials belong to AurVeZly Cloud or its licensors. Users may not
          copy, resell, or distribute such materials without written permission. Content uploaded by users remains the
          property of the user, with a limited license granted to us only as needed to operate the service.
        </p>
      ),
    },
    {
      id: 'changes',
      title: '10. Changes to Terms',
      body: (
        <p>
          We may update these Terms of Service from time to time. Material changes are announced via the registered
          email or a dashboard notification. Use of the service after the effective date of a change constitutes
          acceptance of the updated terms.
        </p>
      ),
    },
    {
      id: 'governing-law',
      title: '11. Governing Law',
      body: (
        <p>
          These terms are governed by the laws of the Republic of Indonesia. Disputes are first resolved through
          deliberation; if no agreement is reached, the parties agree to resolve them through the competent courts in
          Indonesia.
        </p>
      ),
    },
  ],
};

/** Static Terms of Service page component. */
export default function TermsPage() {
  return <LegalPage content={content} updated="November 2026" />;
}
