import Legal from '@/components/site/legal';
import legal from '@/content/legal.json';

export const metadata = { title: legal.terms.metaTitle, description: legal.terms.metaDescription, alternates: { canonical: '/terms' } };
export default function Terms() { return <Legal kind="terms" title="Terms and conditions" lead="Please review the rules and guidelines." /> }
