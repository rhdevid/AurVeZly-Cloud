import type { Metadata } from 'next';
import LegalPage, { type LegalContent } from '@/components/LegalPage';

/** Static route metadata for the Privacy Policy page. */
export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How AurVeZly Cloud collects, uses, and protects personal data of cloud and AI service users.',
};

/** Structured English Privacy Policy rendered into the shared legal template. */
const content: LegalContent = {
  title: 'Privacy Policy',
  summary: 'Data we collect, how we use it, and your rights over personal data.',
  sections: [
    {
      id: 'introduction',
      title: '1. Introduction',
      body: (
        <>
          <p>
            AurVeZly Cloud respects your privacy. This policy explains what personal data we collect, how we use it,
            and how we protect it when you use our cloud, hosting, Minecraft server, and AI gateway services.
          </p>
        </>
      ),
    },
    {
      id: 'data-collected',
      title: '2. Data We Collect',
      body: (
        <>
          <ul>
            <li><strong>Account data:</strong> name, email address, and password hash.</li>
            <li><strong>Transaction data:</strong> invoice history, payment method type, and payment status.</li>
            <li><strong>Technical logs:</strong> IP address, browser type, and access timestamps for security and troubleshooting.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'usage',
      title: '3. How We Use Data',
      body: (
        <>
          <ul>
            <li>To activate and manage your services.</li>
            <li>To process payments and issue invoices.</li>
            <li>To provide technical support and respond to inquiries.</li>
            <li>To secure the platform and prevent abuse.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'security',
      title: '4. Data Security',
      body: (
        <>
          <ul>
            <li>Passwords are hashed with Argon2id; we never store plaintext passwords.</li>
            <li>All data in transit is protected with HTTPS/TLS.</li>
            <li>Access to user data is restricted to authorized personnel only.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'third-party',
      title: '5. Third-Party Integration',
      body: (
        <>
          <p>
            Payments are processed by <strong>Midtrans</strong>. Midtrans handles card data, PINs, and payment
            credentials directly. AurVeZly Cloud does not store your credit card number, CVV, or PIN.
          </p>
        </>
      ),
    },
    {
      id: 'retention',
      title: '6. Data Retention',
      body: (
        <>
          <p>
            Account data is retained while your account is active. Upon account deletion, personal data is removed
            within 30 days, except where retention is required by law.
          </p>
        </>
      ),
    },
    {
      id: 'rights',
      title: '7. Your Rights',
      body: (
        <>
          <p>
            You may request access to, correction of, or deletion of your personal data at any time by emailing{' '}
            <a href="mailto:rhdevofficial29@gmail.com">rhdevofficial29@gmail.com</a>.
          </p>
        </>
      ),
    },
    {
      id: 'cookies',
      title: '8. Cookies and Similar Technologies',
      body: (
        <>
          <p>
            We use essential cookies for session management and security. You may disable cookies in your browser,
            but some service features may not function properly.
          </p>
        </>
      ),
    },
    {
      id: 'children',
      title: '9. Children&rsquo;s Privacy',
      body: (
        <>
          <p>
            Our services are not intended for children under 13. We do not knowingly collect personal data from
            children under 13.
          </p>
        </>
      ),
    },
    {
      id: 'changes',
      title: '10. Changes to This Privacy Policy',
      body: (
        <>
          <p>
            This policy may be updated to reflect changes in the service or legal requirements. Material changes are
            announced via the registered email or a dashboard notification. The last updated date is always shown at
            the top of this page.
          </p>
        </>
      ),
    },
  ],
};

/** Static Privacy Policy page component. */
export default function PrivacyPolicyPage() {
  return <LegalPage content={content} updated="November 2026" />;
}
