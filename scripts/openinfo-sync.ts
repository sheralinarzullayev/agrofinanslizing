// openinfo.uz’dan hisobot va faktlarni hozir olish: npm run openinfo-sync
import { getPayload } from "payload";
import config from "@payload-config";
import { syncOpeninfo } from "../cms/openinfo";

const payload = await getPayload({ config });
const r = await syncOpeninfo(payload);
console.log(r ?? "Boshqa jarayon hozir sinxronlayapti");
process.exit(0);
