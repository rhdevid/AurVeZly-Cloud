/**
 * English message catalogue for AurVeZly Cloud.
 *
 * Keeps UI copy centralized so static routes and client islands share
 * consistent terminology and placeholder formatting.
 */
export type Lang = 'en';

/** Supported locale descriptors exposed to language-aware components. */
export const LANGS: { code: Lang; label: string; short: string }[] = [
  { code: 'en', label: 'English', short: 'EN' },
];

/** Default locale used on initial render before hydration reads localStorage. */
export const DEFAULT_LANG: Lang = 'en';

/** Browser storage key used to persist explicit language selections. */
export const LANG_STORAGE_KEY = 'aurvezly.lang.v1';

/** Flat key-value dictionary indexed by locale code. */
export const messages: Record<Lang, Record<string, string>> = {
  en: {
    'nav.services': 'Services',
    'nav.ai': 'AI Gateway',
    'nav.why': 'Why us',
    'nav.faq': 'FAQ',
    'nav.signIn': 'Sign in',
    'nav.getStarted': 'Get started',
    'nav.dashboard': 'Dashboard',
    'nav.backHome': 'Back to home',
    'nav.home': 'Home',
    'nav.language': 'Language',

    'hero.titleA': "Infrastructure that's",
    'hero.titleB': 'ready when you need it.',
    'hero.lede': 'Compute, hosting, and AI APIs in one place. Pick the capacity that fits, manage it easily, pay in US dollars.',
    'hero.viewServices': 'View services',
    'hero.exploreAi': 'Explore AI models',
    'hero.uptime': '99.98%',
    'hero.uptimeLabel': '90-day uptime',
    'hero.activation': '<60s',
    'hero.activationLabel': 'average activation',
    'hero.support': '24/7',
    'hero.supportLabel': 'technical support',

    'node.status': 'All systems operational',
    'node.region': 'Jakarta · ID-JKT-1',
    'node.cpu': 'CPU',
    'node.memory': 'Memory',
    'node.storage': 'Storage',
    'node.network': 'Network',
    'node.networkValue': 'Unlimited bandwidth',
    'node.load': 'Node load',
    'node.avg': 'Average usage over the last 24 hours',

    'svc.heading': 'Choose a service',
    'svc.sub': 'Clear pricing and capacity, no guesswork.',
    'svc.index': '01 / SERVICES',
    'svc.hardware': '2.6 GHz base · DDR4 ECC · SSD · Public IP',
    'svc.swipe': 'Swipe the cards to see other capacities',
    'svc.select': 'Select plan',
    'svc.bestValue': 'Best value',
    'svc.perMonth': '/ month',

    'ai.heading': 'One API, many models',
    'ai.sub': 'Priced per one million tokens. Input and output prices are shown separately.',
    'ai.index': '02 / AI GATEWAY',
    'ai.input': 'Input / 1M',
    'ai.output': 'Output / 1M',
    'ai.billed': 'Billed per usage',
    'ai.vsList': 'vs list price',

    'why.heading': 'Focus on your work',
    'why.sub': 'The essentials for running services without friction.',
    'why.index': '03 / PLATFORM',
    'why.f1t': 'Start without waiting',
    'why.f1d': 'Service activation is designed to be fast once payment is confirmed.',
    'why.f2t': 'Control in one panel',
    'why.f2d': 'Track services, usage, invoices, and API keys from the dashboard.',
    'why.f3t': 'Help when you need it',
    'why.f3d': 'The technical team is available throughout the day to help with service issues.',

    'faq.heading': 'Frequently asked questions',
    'faq.sub': 'Basics to know before choosing a service.',
    'faq.index': '04 / HELP',
    'faq.q1': 'How long does activation take?',
    'faq.a1': 'On average under 60 seconds after payment is confirmed.',
    'faq.q2': 'Can I upgrade a plan?',
    'faq.a2': 'Yes. Upgrade options are available from the dashboard; prorated billing must be enabled in the billing system.',
    'faq.q3': 'Which payment methods are supported?',
    'faq.a3': 'Payments are processed through Midtrans, supporting QRIS, e-wallets, and virtual accounts.',
    'faq.q4': 'Are login and the dashboard connected to a backend?',
    'faq.a4': 'Yes. Signup, login, and sessions run on the Hono gateway and the Rust auth service backed by PostgreSQL.',

    'foot.tagline': 'Cloud infrastructure for projects that keep moving.',
    'foot.terms': 'Terms of Service',
    'foot.refund': 'Refund Policy',
    'foot.privacy': 'Privacy Policy',
    'foot.rights': '© 2026 AurVeZly Cloud · MIT',

    'modal.title': 'Plan selected',
    'modal.note': 'Checkout is not connected to a payment system yet.',
    'modal.continue': 'Continue to account',
    'modal.close': 'Close',

    'auth.signInTitle': 'Sign in to your account',
    'auth.signUpTitle': 'Create an account',
    'auth.sub': 'Manage services, invoices, and API keys from one place.',
    'auth.tabSignIn': 'Sign in',
    'auth.tabSignUp': 'Create account',
    'auth.name': 'Name',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.show': 'Show',
    'auth.hide': 'Hide',
    'auth.processing': 'Processing…',
    'auth.submitSignIn': 'Sign in',
    'auth.submitSignUp': 'Create account',
    'auth.backHome': 'Back to the home page',
    'auth.secure': 'Secure session · HttpOnly cookie',
    'auth.disclaimer': 'Accounts require a configured AurVeZly backend service.',
    'auth.errInvalid': 'The request could not be processed.',
    'auth.errApi': 'The API is unavailable. Make sure the Hono gateway and Rust auth service are running.',
    'auth.errGeneric': 'Something went wrong.',
    'auth.phName': 'Your name',
    'auth.phEmail': 'name@email.com',
    'auth.phPassSignUp': 'At least 12 characters',
    'auth.phPassLogin': 'Account password',

    'dash.workspace': 'WORKSPACE',
    'dash.overview': 'Overview',
    'dash.servers': 'Servers',
    'dash.keys': 'API keys',
    'dash.billing': 'Billing',
    'dash.profile': 'Profile',
    'dash.subOverview': 'Service status and account activity.',
    'dash.subServers': 'Your compute services.',
    'dash.subKeys': 'AI Gateway access.',
    'dash.subBilling': 'Payment history and invoices.',
    'dash.subProfile': 'Demo account information.',
    'dash.signOut': 'Sign out of demo',
    'dash.hello': 'Hello, {name}',
    'dash.summary': 'This is a summary of your demo workspace.',
    'dash.addService': 'Add a service',
    'dash.activeServers': 'Active servers',
    'dash.activeServersNote': '2 VPS · 1 Minecraft',
    'dash.balance': 'Demo balance',
    'dash.balanceNote': 'Sample value, not a real balance',
    'dash.aiUsage': 'AI usage',
    'dash.aiUsageNote': 'tokens this month',
    'dash.uptime': 'Uptime',
    'dash.uptimeNote': 'last 90 days',
    'dash.yourServices': 'Your services',
    'dash.viewAll': 'View all',
    'dash.running': 'Running',
    'dash.needsReboot': 'Needs reboot',
    'dash.aiUsageTitle': 'AI usage',
    'dash.days30': '30 days',
    'dash.totalUsage': 'Total usage',
    'dash.totalUsageValue': '1.24 million tokens',
    'dash.serverList': 'Server list',
    'dash.newServer': 'New server',
    'dash.manage': 'Manage',
    'dash.apiKeys': 'Demo API keys',
    'dash.createKey': 'Create key',
    'dash.sampleOnly': 'Sample only',
    'dash.fakeKeys': 'Fake keys for the demo layout — they cannot be used for requests.',
    'dash.billingHistory': 'Demo billing history',
    'dash.sampleLayout': 'Sample layout',
    'dash.demoPaid': 'Demo paid',
    'dash.profileTitle': 'Demo account profile',
    'dash.name': 'Name',
    'dash.email': 'Email',
    'dash.whatsapp': 'WhatsApp number',
    'dash.notSet': 'Not set',
    'dash.saveView': 'Save view',
    'dash.demoWarning': 'Demo dashboard — server, balance, invoice, and API key data are not real account data and have no backend.',
    'dash.opening': 'Opening dashboard…',
    'dash.toastProvision': 'Demo: provisioning is not connected yet.',
    'dash.toastManage': 'Demo: server management is not connected yet.',
    'dash.toastKey': 'Demo: API key creation is not connected yet.',
    'dash.toastProfile': 'Demo profile updated in the view only.',

    'legal.home': 'Home',
    'legal.updated': 'Last updated: {date}',
    'legal.toc': 'Table of contents',
    'legal.questions': 'Questions?',
    'legal.questionsBody': 'Email us at {email}. We reply on business days, usually within 24 hours.',
  },
};

/**
 * Replaces `{placeholder}` tokens inside a translated string.
 *
 * @param text Template string containing `{key}` placeholders.
 * @param values Optional key-value map substituted into the template.
 * @returns Interpolated string with unmatched placeholders preserved verbatim.
 */
export function interpolate(text: string, values?: Record<string, string>): string {
  if (!values) return text;
  return text.replace(/\{(\w+)\}/g, (_match, key) => values[key] ?? `{${key}}`);
}
