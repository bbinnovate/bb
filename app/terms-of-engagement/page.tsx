import Legal from '@/components/site/legal';
import legal from '@/content/legal.json';

export const metadata = { title: legal.engagement.metaTitle, description: legal.engagement.metaDescription, alternates: { canonical: '/terms-of-engagement' } };
export default function Engagement() { return <Legal kind="engagement" title="Terms of Engagement" lead="Version 1.0, last updated August 2026. These apply to every project with Bombay Blokes Digital Solutions LLP and complement your signed proposal or scope of work. By ticking the consent box when you register, you confirm that you have read, understood and agree to them." /> }
