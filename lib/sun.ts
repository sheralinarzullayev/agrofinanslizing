// Quyosh chiqishi va botishi (soddalashtirilgan NOAA / “sunrise equation”, ±2 daqiqa aniqlik).
// Layout’dagi kichik skript ham aynan shu hisobni ishlatadi (SUN_JS — o‘sha funksiyaning matni).
export const SUN_JS = `function(t,la,lo){var r=Math.PI/180,J=t/864e5+2440587.5,n=Math.ceil(J-2451545+8e-4),s=n-lo/360,M=(357.5291+.98560028*s)%360,C=1.9148*Math.sin(M*r)+.02*Math.sin(2*M*r)+3e-4*Math.sin(3*M*r),L=(M+C+282.9372)%360,T=2451545+s+.0053*Math.sin(M*r)-.0069*Math.sin(2*L*r),d=Math.asin(Math.sin(L*r)*Math.sin(23.4397*r)),w=Math.acos((Math.sin(-.833*r)-Math.sin(la*r)*Math.sin(d))/(Math.cos(la*r)*Math.cos(d)))/r;return[(T-w/360-2440587.5)*864e5,(T+w/360-2440587.5)*864e5]}`;


/** Qorong‘i rejim skripti: foydalanuvchi o‘zi tanlamagan bo‘lsa — kechasi (quyosh botgandan chiqqungacha) qorong‘i.
 *  Keyingi almashinish vaqti html[data-sun-next] ga yoziladi (ThemeToggle o‘sha paytda rejimni almashtiradi). */
export const themeScript = (sun: boolean, lat: number, lng: number) =>
  sun
    ? `try{var t=localStorage.getItem("theme");if(t!=="dark"&&t!=="light"){var f=${SUN_JS},n=Date.now(),s=f(n,${lat},${lng});if(n>s[1]){s=f(n+864e5,${lat},${lng});}t=n>=s[0]&&n<s[1]?"light":"dark";document.documentElement.dataset.sunMode="1";var x=n<s[0]?s[0]:s[1];document.documentElement.dataset.sunNext=String(Math.round(x))}document.documentElement.dataset.theme=t}catch(e){}`
    : `try{var t=localStorage.getItem("theme");if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;
