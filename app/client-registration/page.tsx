import { NextStation } from '@/components/site/footer';
import Hero from '@/components/site/hero';
import Page from '@/components/site/page';
import RegistrationForm from '@/components/site/registration-form';
import { STATIONS } from '@/content/stations';
import { pageMeta } from '@/lib/content';

export const metadata = pageMeta('client-registration', '/client-registration');
export default function Registration() {
  return (
    <Page tone="gold">
      <Hero short station={STATIONS.registration} next="Your brand"><p className="mid max-w-[18em]">Big ideas deserve bold execution</p></Hero>
      <section data-tone="light" className="border-t-3 border-ink bg-paper px-pad py-gap"><div className="mx-auto max-w-[760px]"><RegistrationForm /></div></section>
      <NextStation to="services" />
    </Page>
  );
}
