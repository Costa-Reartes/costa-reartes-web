import { PublicVoucherViewer } from "@/components/public-voucher-viewer";

export default async function VoucherPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <PublicVoucherViewer token={token} />;
}
