// The billing profile each of a customer's line items (installed assets) is linked to, and how many different ones there are. A line item whose profile is not recorded stays
// "not recorded": it is neither matched to another profile nor counted as the same one.

export interface LineItemProfile {
  id: string;
  product: string;
  serviceId?: string;
  status?: string;
  /** The profile's name, else its id; undefined when the line item records none. */
  profileLabel?: string;
}

export function billingProfileAlignment(
  assets: Record<string, unknown>[],
  profiles: { billingProfileId: string; name?: string }[],
): { rows: LineItemProfile[]; groups: number } {
  const text = (v: unknown) => (typeof v === 'string' && v.trim() ? v : undefined);
  const rows = assets.map((a): LineItemProfile => {
    const id = text(a.billingProfileId) ?? text(a.billingProfile);
    return {
      id: String(a.installedAssetId ?? `${text(a.serviceId)}-${text(a.productServiceName)}`),
      product: text(a.productServiceName) ?? 'Line item',
      serviceId: text(a.serviceId),
      status: text(a.status),
      profileLabel: id ? (text(profiles.find((p) => p.billingProfileId === id)?.name) ?? id) : undefined,
    };
  });
  return { rows, groups: new Set(rows.map((r) => r.profileLabel).filter((l): l is string => !!l)).size };
}
