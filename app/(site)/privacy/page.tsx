import Legal from '@/components/site/legal';
import legal from '@/content/legal.json';

export const metadata = { title: legal.privacy.metaTitle, description: legal.privacy.metaDescription, alternates: { canonical: '/privacy' } };
export default function Privacy() { return <Legal kind="privacy" title="Privacy policy" lead="How we protect your information." /> }
