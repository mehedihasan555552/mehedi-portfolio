'use client'
import Script from 'next/script'
import { usePathname } from 'next/navigation'

const reb2bScript = `
!function(key) {
  if (window.reb2b) return;
  window.reb2b = { loaded: true };
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://ddwl4m2hdecbv.cloudfront.net/b/" + key + "/" + key + ".js.gz";
  document.getElementsByTagName("script")[0].parentNode.insertBefore(s, document.getElementsByTagName("script")[0]);
}("9NMMZHXX8YNW");
`

export default function AnalyticsScript() {
  const pathname = usePathname()

  // Never load third-party tracking scripts on privileged admin/telemetry routes
  if (pathname?.startsWith('/admin') || pathname?.startsWith('/visitors')) {
    return null
  }

  return (
    <Script id="reb2b-snippet" strategy="afterInteractive">
      {reb2bScript}
    </Script>
  )
}
