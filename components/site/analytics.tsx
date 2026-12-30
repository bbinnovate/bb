import Script from "next/script";

// The same tags as before the redesign. Production only, so previews stay out of your reports.
export default function Analytics() {
  if (process.env.VERCEL_ENV != "production") return null;
  return (
    <>
      <Script
        id="gtm"
        strategy="afterInteractive"
      >{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f)})(window,document,'script','dataLayer','GTM-KXDJ77M')`}</Script>
      <Script
        id="ga-src"
        strategy="lazyOnload"
        src="https://www.googletagmanager.com/gtag/js?id=G-E86THEZTKX"
      />
      <Script
        id="ga"
        strategy="lazyOnload"
      >{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-E86THEZTKX')`}</Script>
      <Script
        id="fb-pixel"
        strategy="lazyOnload"
      >{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','640480087760334');fbq('track','PageView')`}</Script>
      <Script
        id="linkedin"
        strategy="lazyOnload"
      >{`window._linkedin_partner_id="7775762";window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];window._linkedin_data_partner_ids.push("7775762");(function(l){if(!l){window.lintrk=function(a,b){window.lintrk.q.push([a,b])};window.lintrk.q=[]}var s=document.getElementsByTagName("script")[0],b=document.createElement("script");b.async=true;b.src="https://snap.licdn.com/li.lms-analytics/insight.min.js";s.parentNode.insertBefore(b,s)})(window.lintrk)`}</Script>
    </>
  );
}
