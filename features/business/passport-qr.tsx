import QRCode from "qrcode";
import { Card } from "@/components/ui/card";
import { getPublicEnv } from "@/config/env";

/** Business Passport: a QR that opens this business's VALI profile. */
export async function PassportQr({ businessId, isDemo }: { businessId: string; isDemo: boolean }) {
  const site = getPublicEnv().NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const svg = site
    ? await QRCode.toString(`${site}/business/${encodeURIComponent(businessId)}`, { type: "svg", margin: 0, errorCorrectionLevel: "M" })
    : null;
  return (
    <Card>
      <h2 className="text-sm font-semibold">Business Passport QR</h2>
      {site ? (
        <>
          <div
            role="img"
            aria-label="QR code linking to this business profile"
            className="mt-3 w-40 rounded-md bg-white p-2 [&>svg]:h-auto [&>svg]:w-full"
            dangerouslySetInnerHTML={{ __html: svg ?? "" }}
          />
          <p className="mt-3 text-xs text-ink-muted">
            Opens {site}/business/…{isDemo ? " This is a demo record; do not print or distribute this QR." : ""}
          </p>
        </>
      ) : (
        <p className="mt-2 text-sm text-ink-muted">
          A QR needs an absolute address. Set <code className="font-mono text-xs">NEXT_PUBLIC_SITE_URL</code> to generate one.
        </p>
      )}
    </Card>
  );
}
