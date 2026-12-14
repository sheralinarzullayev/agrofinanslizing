import path from "node:path";
import PDFDocument from "pdfkit";
import { annuity, type ClientType } from "@/lib/calc";
import { rateFor } from "@/lib/settings";
import { getData } from "@/lib/cms";
import { getDict, isLocale } from "@/lib/i18n";
import { num } from "@/lib/format";

export const runtime = "nodejs";

const FONT = path.join(process.cwd(), "node_modules/dejavu-fonts-ttf/ttf/DejaVuSans.ttf");
const FONT_B = path.join(process.cwd(), "node_modules/dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf");

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const lang = isLocale(q.get("lang") || "") ? (q.get("lang") as "uz") : "uz";
  const d = getDict(lang);
  const { site, models } = await getData();
  const L = site.leasing;
  const type = (["individual", "legal", "gov"].includes(q.get("type") || "") ? q.get("type") : "individual") as ClientType;
  const price = Math.min(Math.max(Number(q.get("price")) || L.defaultManualPrice, 1), L.priceMax);
  const down = type === "gov" ? 0 : Math.min(Math.max(Number(q.get("down")) || L.downMinPercent, L.downMinPercent), L.downMaxPercent);
  const term = Math.min(Math.max(Math.round(Number(q.get("term")) || L.termMaxMonths), L.termMinMonths), L.termMaxMonths);
  const rate = rateFor(site, type); // stavka faqat server sozlamalaridan olinadi
  const model = models.find((m) => m.slug === q.get("model"));
  const r = annuity({ price, downPercent: down, termMonths: term, annualRatePercent: rate });
  const sum = d.common.sum;

  const doc = new PDFDocument({ size: "A4", margin: 44, font: FONT, info: { Title: d.calc.scheduleTitle, Author: "Agro Finans Lizing" } });
  doc.registerFont("r", FONT).registerFont("b", FONT_B);
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((res) => doc.on("end", () => res(Buffer.concat(chunks))));

  doc.font("b").fontSize(16).fillColor("#0F6B3E").text("Agro Finans Lizing", { continued: false });
  doc.font("r").fontSize(9).fillColor("#3c4a5a").text(`${site.company.phoneDisplay} · agrofinanslizing.uz · ${new Date().toISOString().slice(0, 10)}`);
  doc.moveDown(0.8).font("b").fontSize(14).fillColor("#0E1B2B").text(d.calc.scheduleTitle);
  doc.moveDown(0.4).font("r").fontSize(10);
  const lines: [string, string][] = [
    [d.calc.model, model?.name ?? d.calc.manual],
    [d.calc.clientType, d.calc.types[type]],
    [d.calc.price, `${num(price)} ${sum}`],
    [d.calc.down, `${down}% · ${num(r.down)} ${sum}`],
    [d.calc.term, `${term} ${d.common.months}`],
    [d.calc.rate, `${rate}%${L.ratesConfirmed ? "" : " [TASDIQLANG]"}`],
    [d.calc.monthly, `${num(r.monthly)} ${sum}`],
    [d.calc.total, `${num(r.total)} ${sum}`],
    [d.calc.overpay, `${num(r.overpay)} ${sum}`],
  ];
  for (const [k, v] of lines) doc.font("r").fillColor("#3c4a5a").text(k + ": ", { continued: true }).font("b").fillColor("#0E1B2B").text(v);

  doc.moveDown(0.8);
  const cols = [44, 90, 210, 330, 440];
  const widths = [40, 110, 110, 100, 111];
  const head = [d.calc.table.n, d.calc.table.payment, d.calc.table.principal, d.calc.table.interest, d.calc.table.balance];
  const row = (cells: string[], bold = false) => {
    if (doc.y > 780) doc.addPage();
    const y = doc.y;
    doc.font(bold ? "b" : "r").fontSize(9).fillColor("#0E1B2B");
    cells.forEach((c, i) => doc.text(c, cols[i], y, { width: widths[i], align: i === 0 ? "left" : "right" }));
    doc.moveTo(44, doc.y + 2).lineTo(551, doc.y + 2).strokeColor("#dfe6e2").lineWidth(0.5).stroke();
    doc.y += 5;
  };
  row(head, true);
  r.rows.forEach((x) => row([String(x.n), num(x.payment), num(x.principal), num(x.interest), num(x.balance)]));
  doc.moveDown(1).font("r").fontSize(8.5).fillColor("#3c4a5a").text(d.calc.disclaimer, 44, doc.y, { width: 507 });
  doc.end();

  const pdf = await done;
  const name = `lizing-jadvali-${model?.slug ?? "hisob"}-${term}oy.pdf`;
  return new Response(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store" },
  });
}
