import DashboardClient from '@/components/DashboardClient';

/** Page metadata merged with the root layout title template. */
export const metadata = { title: 'Dashboard' };

/** Static account workspace route (`/dashboard/`) rendered client-side. */
export default function DashboardPage() {
  return <DashboardClient />;
}
