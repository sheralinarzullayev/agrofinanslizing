// Admin panel uchun brend logotipi (brendbuk: yorug‘ fonda — to‘liq rangli, qorong‘i mavzuda — oq).
/* eslint-disable @next/next/no-img-element */
export function AdminLogo() {
  return (
    <>
      <img className="afl-logo afl-logo--color" src="/logo.svg" alt="Agro Finans Lizing" width={350} height={40} />
      <img className="afl-logo afl-logo--white" src="/logo-white.svg" alt="Agro Finans Lizing" width={350} height={40} />
    </>
  );
}

export function AdminIcon() {
  return <img src="/icon.svg" alt="" width={24} height={24} style={{ display: "block" }} />;
}
