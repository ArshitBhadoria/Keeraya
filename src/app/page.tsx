import React, { Suspense } from "react";
import { AvailableNearYou } from "@/components/AvailableNearYou";
import { BrowseCategories } from "@/components/BrowseCategories";
import { Footer } from "@/components/Footer";
import { HeroBackground } from "@/components/HeroBackground";
import { HeroSection } from "@/components/HeroSection";
import { HomeEntryGate } from "@/components/HomeEntryGate";
import { HowItWorks } from "@/components/HowItWorks";
import { ListYourItemBanner } from "@/components/ListYourItemBanner";
import { TrustAndSafety } from "@/components/TrustAndSafety";
import {
  AUTH_STORAGE_KEY,
  HOME_VISITED_KEY,
  INTERNAL_ORIGIN_KEY,
} from "@/lib/auth-keys";

// Runs synchronously before first paint to avoid flashing "/" when redirecting a returning logged-in user to /browse.
const HOME_ENTRY_PREPAINT_SCRIPT = `(function(){try{
var p=new URLSearchParams(window.location.search);
var li=p.get("loggedin");
if(li==="1"){localStorage.setItem(${JSON.stringify(AUTH_STORAGE_KEY)},"1");}
else if(li==="0"){localStorage.removeItem(${JSON.stringify(AUTH_STORAGE_KEY)});sessionStorage.removeItem(${JSON.stringify(HOME_VISITED_KEY)});sessionStorage.removeItem(${JSON.stringify(INTERNAL_ORIGIN_KEY)});}
var loggedIn=localStorage.getItem(${JSON.stringify(AUTH_STORAGE_KEY)})==="1";
var hasHome=p.get("home")==="1";
var hasHash=Boolean(window.location.hash&&window.location.hash.length>1);
var visited=sessionStorage.getItem(${JSON.stringify(HOME_VISITED_KEY)})==="1";
var sameOrigin=sessionStorage.getItem(${JSON.stringify(INTERNAL_ORIGIN_KEY)})==="1";
if(!sameOrigin&&document.referrer){try{sameOrigin=new URL(document.referrer).origin===window.location.origin;}catch(e){}}
if(hasHome){p.delete("home");var qs=p.toString();window.history.replaceState(null,"",window.location.pathname+(qs?"?"+qs:"")+window.location.hash);}
sessionStorage.setItem(${JSON.stringify(HOME_VISITED_KEY)},"1");
sessionStorage.setItem(${JSON.stringify(INTERNAL_ORIGIN_KEY)},"1");
if(loggedIn&&!hasHome&&!hasHash&&!visited&&!sameOrigin){
document.documentElement.style.visibility="hidden";
window.location.replace(li==="1"?"/browse?loggedin=1":"/browse");
}
}catch(e){}})();`;

export default function Home() {
  return (
    <main className="relative min-h-screen w-full overflow-x-clip bg-[#fafafa]">
      <script
        dangerouslySetInnerHTML={{ __html: HOME_ENTRY_PREPAINT_SCRIPT }}
      />
      <Suspense fallback={null}>
        <HomeEntryGate />
      </Suspense>
      <HeroBackground />
      <HeroSection />
      <BrowseCategories />
      <AvailableNearYou />
      <HowItWorks />
      <TrustAndSafety />
      <ListYourItemBanner />
      <Footer />
    </main>
  );
}
