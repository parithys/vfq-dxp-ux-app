import { EmptyState } from '@vfq-it-stack/dxp-ui';
import type { Customer360Data } from '../../engines/customer360Engine';
import type { CustomerService } from '../../engines/customerServicesEngine';
import { TopicFieldsSection } from '../../workspace/customer360/sections/TopicFieldsSection';
import { accountInformationResolvers, accountInformationRichFields } from '../../workspace/customer360/sections/accountInformationResolvers';
import { assetsRichFields, buildAssetsFieldResolver } from '../../workspace/customer360/sections/assetsResolvers';
import { billingResolvers } from '../../workspace/customer360/sections/billingResolvers';
import { contactInformationResolvers, contactInformationRichFields } from '../../workspace/customer360/sections/contactInformationResolvers';
import type { FieldTarget } from './customerAccountChecks';

/**
 * Exactly the Customer 360 fields a step is about, and nothing around them: each topic's fields are shown by the same section the Customer 360 tab uses, restricted to the named ones, with
 * the same values, access rules and detail views. With no fields to show it says so.
 */
export function AccountFieldsCheck({
  targets,
  data,
  services,
  service,
  personaId,
}: {
  targets: FieldTarget[];
  data: Customer360Data;
  services: CustomerService[];
  /** The line chosen in Service Selection, for the fields that belong to one line. */
  service: CustomerService | undefined;
  personaId: string | undefined;
}) {
  if (targets.length === 0) return <EmptyState compact message="No customer information is mapped to this step yet." />;
  return (
    <div className="stack gap-4">
      {targets.map((t) => {
        const common = { personaId, topic: t.topic, only: t.details } as const;
        if (t.topic === 'Contact Information')
          return <TopicFieldsSection key={t.topic} {...common} resolveValue={(d) => contactInformationResolvers[d]?.({ data, services })} richFields={contactInformationRichFields({ data })} expandAll />;
        if (t.topic === 'Assets') {
          const resolve = buildAssetsFieldResolver(service, data);
          return <TopicFieldsSection key={t.topic} {...common} resolveValue={(d) => resolve(d)} richFields={assetsRichFields(data)} expandAll />;
        }
        if (t.topic === 'Billing & Payments') return <TopicFieldsSection key={t.topic} {...common} resolveValue={(d) => billingResolvers[d]?.(data)} expandAll />;
        return (
          <TopicFieldsSection
            key={t.topic}
            {...common}
            resolveValue={(d) => accountInformationResolvers[d]?.({ data, services })}
            richFields={accountInformationRichFields({ data, onTicketCreated: () => undefined })}
            expandAll
          />
        );
      })}
    </div>
  );
}
