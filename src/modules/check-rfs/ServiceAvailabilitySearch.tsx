import { useState } from 'react';
import { Badge, Button, Input, Select } from '@vfq-it-stack/dxp-ui';
import { AVAILABILITY_STATUS, type AvailabilityBuilding, type AvailabilityStatusKey, type AvailabilityUnit } from '../../data/reference/serviceAvailabilityData';
import { CARD_IDLE, CARD_SELECTED, SelectedTick } from '../../components/primitives/offerCardParts';
import { isFibreLocation } from '../../engines/kidChange';
import {
  SEARCH_MODES, availabilityAreas, buildingNames, fieldError, isSearchValid, lookupAvailability, modeById, unitNames,
  type AvailabilityResult, type SearchModeId, type SearchValues,
} from './serviceAvailabilityModel';

export interface ServiceAvailabilityChoice {
  building: AvailabilityBuilding;
  unit: AvailabilityUnit;
  status: AvailabilityStatusKey;
}

/**
 * The Service Availability Search of Check RFS, as a part another screen can use: search an address by ZSB, KID, VFID or Area & Building, read what is available there, and choose the unit (KID) to use.
 * It asks the same questions and reads the same inventory as Check RFS (`serviceAvailabilityModel`). `blockedReason` names why a unit cannot be chosen; `fibreOnly` leaves a location with no fibre unchosen.
 */
export function ServiceAvailabilitySearch({ onChoose, chosenKid, blockedReason, fibreOnly = false }: { onChoose: (choice: ServiceAvailabilityChoice | undefined) => void; chosenKid?: string; blockedReason?: (unit: AvailabilityUnit) => string | undefined; fibreOnly?: boolean }) {
  const [modeId, setModeId] = useState<SearchModeId>('zsb');
  const [values, setValues] = useState<SearchValues>({});
  const [result, setResult] = useState<AvailabilityResult | undefined>();
  const mode = modeById(modeId);
  const valid = isSearchValid(mode, values);

  const set = (id: string, v: string) => {
    setValues((cur) => ({ ...cur, [id]: v, ...(id === 'area' ? { bname: '' } : {}) }));
    setResult(undefined);
    onChoose(undefined);
  };
  const check = () => {
    setResult(lookupAvailability(modeId, values));
    onChoose(undefined);
  };

  const status = result ? AVAILABILITY_STATUS[result.status] : undefined;
  const fibre = result ? isFibreLocation(result.status) : false;
  const usable = !fibreOnly || fibre;

  return (
    <div className="stack gap-3">
      <div className="wrap-loose gap-2" role="group" aria-label="Search by">
        {SEARCH_MODES.map((m) => (
          <Button key={m.id} size="sm" variant={m.id === modeId ? 'default' : 'secondary'} aria-pressed={m.id === modeId} onClick={() => { setModeId(m.id); setValues({}); setResult(undefined); onChoose(undefined); }}>
            {m.title}
          </Button>
        ))}
      </div>
      <p className="caption-secondary">{mode.subtitle}</p>

      <div className="fields-sm">
        {mode.fields.map((f) => {
          const error = fieldError(f, values);
          if (f.kind === 'area') {
            return <Select key={f.id} label={f.label} value={values[f.id] ?? ''} onChange={(e) => set(f.id, e.target.value)} placeholder="Select an area" options={availabilityAreas().map((a) => ({ value: a, label: a }))} />;
          }
          if (f.kind === 'building') {
            return <Select key={f.id} label={f.label} value={values[f.id] ?? ''} onChange={(e) => set(f.id, e.target.value)} placeholder="Select a building" options={buildingNames(values.area).map((b) => ({ value: b, label: b }))} />;
          }
          if (f.kind === 'unit') {
            const names = unitNames(values);
            return <Select key={f.id} label={f.label} value={values[f.id] ?? ''} onChange={(e) => set(f.id, e.target.value)} placeholder="No unit" options={[{ value: '', label: '-' }, ...names.map((n) => ({ value: n, label: n }))]} />;
          }
          return <Input key={f.id} label={f.label} value={values[f.id] ?? ''} onChange={(e) => set(f.id, e.target.value)} placeholder={f.watermark} inputMode={f.numeric ? 'numeric' : undefined} required={f.required} error={error} />;
        })}
      </div>
      <div className="actions-end">
        <Button onClick={check} disabled={!valid}>Check Availability</Button>
      </div>

      {result && status && (
        <div className="stack gap-3">
          <div className={fibre ? 'notice-success pad-row' : 'notice-warning pad-row'} role="status">
            <p className="font-semibold">{status.title} · {status.label}</p>
            <p>{status.text}</p>
            {result.building && <p className="caption-secondary mt-1">{result.building.name}, {result.building.area}</p>}
          </div>
          {usable && result.units && result.building && (
            <ul className="stack gap-2" aria-label="Units">
              {result.units.map((u) => {
                const blocked = blockedReason?.(u);
                const selected = chosenKid === u.kid;
                return (
                  <li key={u.kid}>
                    <button
                      type="button"
                      disabled={Boolean(blocked)}
                      aria-pressed={selected}
                      onClick={() => onChoose(selected ? undefined : { building: result.building!, unit: u, status: result.status })}
                      className={`option-card ${selected ? CARD_SELECTED : CARD_IDLE} p-4 text-left w-full`}
                    >
                      {selected && <SelectedTick />}
                      <div className="spread">
                        <span className="value-text">{u.unit ? `Unit ${u.unit}` : 'Address (no unit)'} · {u.kid}</span>
                        <Badge variant="filled-neutral">{u.state}</Badge>
                      </div>
                      <p className="caption-secondary mt-1">
                        {u.vfid !== '-' ? `VFID ${u.vfid} · ` : ''}
                        {u.sla ? `Installation SLA ${u.sla} hours` : 'No installation SLA yet'}
                        {u.splitter ? ` · ${u.splitter === 'full' ? 'Splitter Full' : 'Splitter Not Mapped'}` : ''}
                      </p>
                      {blocked && <p className="caption-secondary mt-1 text-danger">{blocked}</p>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
