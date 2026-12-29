"use client";
import { useEffect, useState } from "react";
import Script from "next/script";

const KEY = "afl-consent"; // "all" | "necessary"
export function CookieConsent({ gtmId, text, accept, decline, privacyHref, privacyLabel }: { gtmId: string; text: string; accept: string; decline: string; privacyHref: string; privacyLabel: string }) {
  const [state, setState] = useState<string | null | undefined>(undefined);
  useEffect(() => setState(localStorage.getItem(KEY)), []);
  const choose = (v: string) => {
    localStorage.setItem(KEY, v);
    setState(v);
    window.dispatchEvent(new Event("afl-consent")); // til taklifi (LangSuggest) shundan keyin chiqadi

  };
  return (
    <>
      {state === "all" && (
        <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}</Script>
      )}
      {state === null && (
        <div role="region" aria-label="Cookie" className="fixed inset-x-3 bottom-[84px] z-50 mx-auto max-w-xl rounded-2xl bg-night p-4 text-white shadow-2xl lg:bottom-4">
          <p className="text-sm leading-relaxed">
            {text}{" "}
            <a href={privacyHref} className="underline">{privacyLabel}</a>
          </p>
          <div className="mt-3 flex gap-2">
            <button type="button" className="btn btn-accent !min-h-10 flex-1" onClick={() => choose("all")}>{accept}</button>
            <button type="button" className="btn btn-onDark !min-h-10 flex-1" onClick={() => choose("necessary")}>{decline}</button>
          </div>
        </div>
      )}
    </>
  );
}
