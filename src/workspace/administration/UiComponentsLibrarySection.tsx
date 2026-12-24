import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AbandonDialog, Badge, BOOK_ICON, Button, CameraCaptureButton, Card, CARD_ICON, Checkbox, ChoiceCards, CloseButton, type Column, CommentsField, CountryMarker, CustomerMirrorPanel, CustomerViewButton, DataTable, DateInput, DateTimeInput, DocumentCaptureActions, DocumentFileMeta, DOWNLOAD, Drawer, EmptyState, EntityMissing, ErrorBanner, FileImagePreview, FilePagesPreview, GLOBE_ICON_ALT, HELP_CIRCLE, Icon, IconButton, Input, KeyInformationPanel, Label, LeaveJourneyDialog, Modal, NestedTabs, OptionToggle, OrderConfirmationScreen, OsmEmbed, OverlayPortal, PageHeader, PageLevelTabs, Pagination, PanelIcon, PhoneNumberInput, Radio, RemoveDocumentDialog, SaveExitDialog, ScanFailureNotice, SearchField, Select, SHIELD_ICON, SignatureCapture, SignaturePad, Spinner, StandaloneStepPage, StarStat, StatusPortal, StatusSlot, StatusSlotProvider, StepSummarySection, SummaryFieldRow, type SummaryTable, SummaryTables, Switch, Tabs, TabStrip, Textarea, Tooltip, TooltipGroup, TRASH, VodafoneMark, VodafoneWordmark, WizardFooter, type WizardStep, WizardStepHeader, WizardStepPanel, WizardTitleBand } from '@vfq-it-stack/dxp-ui';
import { ConnectionTypeTag } from '../../components/primitives/ConnectionTypeTag';
import { CARD_HIGHLIGHT, CARD_IDLE, CARD_SELECTED, SelectedCardTexture, SelectedPlanFigure, SelectedTick } from '../../components/primitives/offerCardParts';
import { ServiceTypeTag } from '../../components/primitives/ServiceTypeTag';
import { SideDrawer } from '../../components/primitives/SideDrawer';
import { sampleDocumentPage } from '../../data/synthetic/sampleDocument';
import { EligibilityChecksList } from '../../components/domain/EligibilityRows';
import { ValidationStatus } from '../../components/patterns/ValidationStatus';
import { SERVICE_TYPE_TAGS, type ServiceTypeTagKey } from '../../lib/serviceTypeTag';
import { CONNECTION_TAG } from '../../lib/connectionType';
import { badgeVariantFor } from '../../lib/statusTone';
import { ComponentCatalogue } from './ComponentCatalogue';
import { UI_LIBRARY_GROUPS } from './uiLibraryCoverage';
import { notificationActions } from '../../stores/notificationSlice';
import { store } from '../../stores/store';
import { ELIGIBILITY_SAMPLE_ROWS } from '../../capabilities/eligibilitySampleRows';


// The UI Components Library: every distinct UI component the application uses, rendered as it is - the real component with throwaway local state,
// never a redrawn copy - grouped by kind, each shown once with its applicable variants and states. A change to a component shows here and in
// every screen that uses it. (The Capability Library tab beside it covers whole journey capabilities; this one covers the parts they are built from.)

/** One rendered example with its name beneath it. */
function Specimen({ name, note, children, wide = false }: { name: string; note?: string; children: ReactNode; wide?: boolean }) {
  return (
    <figure className={`stack gap-2 ${wide ? 'sm:col-span-2 xl:col-span-3' : ''}`}>
      <div className="cluster specimen-row p-4">{children}</div>
      <figcaption className="px-1">
        <span className="caption-strong">{name}</span>
        {note && <span className="caption-muted"> - {note}</span>}
      </figcaption>
    </figure>
  );
}

/** A named group of specimens. */
function Group({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="panel-soft p-5 space-y-4">
      <div>
        <h3 id={`${id}-title`} className="title title-lg">
          {title}
        </h3>
        <p className="caption-muted">{description}</p>
      </div>
      <div className="fields-2 xl:grid-cols-3">{children}</div>
    </section>
  );
}

const ID_CARDS = [
  { key: 'qid', label: 'Qatar ID (QID)', icon: CARD_ICON },
  { key: 'passport', label: 'Passport', icon: BOOK_ICON },
  { key: 'gcc', label: 'GCC ID', icon: GLOBE_ICON_ALT },
  { key: 'dip', label: 'Diplomatic ID', icon: SHIELD_ICON },
];

interface SampleRow {
  id: string;
  name: string;
  plan: string;
  amount: number;
}
const SAMPLE_ROWS: SampleRow[] = [
  { id: 'ORD-1001', name: 'Ahmed Al-Sulaiti', plan: 'Postpaid Plus Extra', amount: 145 },
  { id: 'ORD-1002', name: 'Sophie Laurent', plan: 'Postpaid Essential', amount: 115 },
  { id: 'ORD-1003', name: 'Farhan Chaudhry', plan: 'Postpaid Max', amount: 180 },
];
const SAMPLE_COLUMNS: Column<SampleRow>[] = [
  { key: 'id', header: 'Order', strong: true },
  { key: 'name', header: 'Customer' },
  { key: 'plan', header: 'Plan' },
  { key: 'amount', header: 'Monthly (QAR)', numeric: true },
];

const toastDemo = (kind: 'success' | 'error' | 'warning' | 'info') => () =>
  store.dispatch(notificationActions.pushToast(kind, `${kind[0].toUpperCase()}${kind.slice(1)} notification`, { detail: 'This is how a notification of this kind looks.' }));

/** The date field: typed as DD/MM/YYYY or picked from the calendar its icon opens. */
function DateInputSpecimen() {
  const [date, setDate] = useState('2026-11-09');
  return <DateInput label="Date" format="iso" value={date} onChange={(e) => setDate(e.target.value)} />;
}

/** The date and time field: typed as DD/MM/YYYY HH:mm or picked from the calendar its icon opens (Select date beside Select time); Apply needs both. */
function DateTimeInputSpecimen() {
  const [value, setValue] = useState('');
  return <DateTimeInput label="Date and Time" required value={value} onChange={(e) => setValue(e.target.value)} />;
}

const SAMPLE_STEP: WizardStep = {
  key: 'plan',
  label: 'Plan Selection',
  eyebrow: 'Configure Service',
  subheading: 'Choose the plan for this connection.',
  render: () => <p className="body-text">Step content sits here.</p>,
};
const SAMPLE_TABLES: SummaryTable[] = [
  { boldLabels: true, rows: [{ label: 'Plan', value: 'Postpaid Plus Extra' }, { label: 'Contract', value: '12 Months' }] },
  { title: 'Due Today', rows: [{ label: 'SIM Card', value: 'QAR 0' }, { label: 'Total', value: 'QAR 145', boldLabel: true, boldValue: true }] },
];
const SAMPLE_PAGES = [sampleDocumentPage(1), sampleDocumentPage(2)];

type SampleDialog = 'abandon' | 'save' | 'leave' | 'remove' | 'drawer';

/** The confirmations a guided journey raises, and the app's side drawer: each opens from its own button. */
function JourneyDialogSpecimens() {
  const [open, setOpen] = useState<SampleDialog>();
  const [comments, setComments] = useState('');
  const close = () => setOpen(undefined);
  const opener = (dialog: SampleDialog, label: string) => (
    <Button variant="secondary" onClick={() => setOpen(dialog)}>
      {label}
    </Button>
  );
  return (
    <>
      <Specimen name="Abandon Dialog" note="a comment is required before the order can be abandoned">
        {opener('abandon', 'Open Abandon Dialog')}
        <AbandonDialog open={open === 'abandon'} noKeep={false} comments={comments} onCommentsChange={setComments} onClose={close} onConfirm={close} />
      </Specimen>
      <Specimen name="Save and Exit Dialog" note="saves the order as a draft, with an optional comment">
        {opener('save', 'Open Save Dialog')}
        <SaveExitDialog open={open === 'save'} comments={comments} onCommentsChange={setComments} onClose={close} onConfirm={close} />
      </Specimen>
      <Specimen name="Leave Journey Dialog" note="shown when the agent navigates away from an unfinished journey">
        {opener('leave', 'Open Leave Dialog')}
        <LeaveJourneyDialog open={open === 'leave'} busy={false} onSave={close} onAbandon={close} onStay={close} />
      </Specimen>
      <Specimen name="Remove Document Dialog" note="confirms before an attached document is removed">
        {opener('remove', 'Open Remove Dialog')}
        <RemoveDocumentDialog fileName={open === 'remove' ? 'passport.pdf' : undefined} onConfirm={close} onCancel={close} />
      </Specimen>
      <Specimen name="Side Drawer" note="the app's drawer: a large title with its subject as the muted line under it">
        {opener('drawer', 'Open Side Drawer')}
        <SideDrawer open={open === 'drawer'} onClose={close} title="Modify Plan - ORD-1001" footer={<Button onClick={close}>Done</Button>}>
          <p className="text-secondary">The content scrolls while the title and the footer stay in place.</p>
        </SideDrawer>
      </Specimen>
    </>
  );
}

/** The parts every guided journey's page is built from. */
function JourneySpecimens() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [sharing, setSharing] = useState(false);
  const [open, setOpen] = useState(true);
  const noop = () => {};
  const goNext = async () => {};
  return (
    <Group id="journey" title="Guided Journey" description="The title band, step card, action bar, summary and completion page every guided journey is built from.">
      <Specimen name="Wizard Title Band" note="the journey's name with Save as Draft and Abandon Order" wide>
        <div className="w-full">
          <WizardTitleBand title="New Postpaid" onSaveExit={noop} onAbandon={noop} />
        </div>
      </Specimen>
      <Specimen name="Wizard Step Header" note="the step's heading, with Customer view at its right" wide>
        <div className="w-full">
          <WizardStepHeader currentStep={SAMPLE_STEP} allowCustomerView viewOpen={sharing} toggleCustomerView={() => setSharing((v) => !v)} stepHeadingRef={headingRef} />
        </div>
      </Specimen>
      <Specimen name="Wizard Step Panel" note="the step card, with a summary column beside it" wide>
        <div className="w-full">
          <WizardStepPanel bottomClass="" aside={<p className="caption-muted">Summary Column</p>}>
            <p className="body-text">Step content sits here.</p>
          </WizardStepPanel>
        </div>
      </Specimen>
      <Specimen name="Wizard Footer" note="Back and Continue; Continue stays disabled until the step is complete" wide>
        <div className="w-full">
          <WizardFooter currentStep={SAMPLE_STEP} currentIndex={1} stepCount={3} values={{}} isLocked={false} canProceed submitting={false} goBack={noop} goNext={goNext} setValue={noop} onAbandonStep={noop} />
          <WizardFooter currentStep={SAMPLE_STEP} currentIndex={0} stepCount={3} values={{}} isLocked={false} canProceed={false} submitting={false} goBack={noop} goNext={goNext} setValue={noop} onAbandonStep={noop} />
        </div>
      </Specimen>
      <Specimen name="Standalone Step Page" note="the same band and step card for a screen that is not itself a journey" wide>
        <div className="w-full">
          <StandaloneStepPage title="Number Management" description="Reserve and release numbers" step={SAMPLE_STEP}>
            <p className="body-text">Page content sits here.</p>
          </StandaloneStepPage>
        </div>
      </Specimen>
      <Specimen name="Step Summary Section" note="completed, milestone, in progress (half-filled disc) and pending (empty disc)">
        <div className="w-full">
          <StepSummarySection title="Contact" open={open} onToggle={() => setOpen((v) => !v)} onEdit={noop}>
            <SummaryFieldRow label="Name" value={{ text: 'Ahmed Al-Sulaiti', empty: false }} />
          </StepSummarySection>
          <StepSummarySection title="CAF & Signature" open={false} onToggle={noop} milestone>
            {null}
          </StepSummarySection>
          <StepSummarySection title="Payment" open={false} onToggle={noop} current>
            {null}
          </StepSummarySection>
          <StepSummarySection title="Order Submitted" open={false} onToggle={noop} onGo={noop}>
            {null}
          </StepSummarySection>
        </div>
      </Specimen>
      <Specimen name="Summary Field Row" note="a value, a long list that expands, and nothing entered">
        <dl className="w-full">
          <SummaryFieldRow label="Plan" value={{ text: 'Postpaid Plus Extra', empty: false }} />
          <SummaryFieldRow label="Add-Ons" value={{ text: 'Roaming, Data, Voice +1 more', fullList: ['Roaming', 'Data', 'Voice', 'SMS'], empty: false }} />
          <SummaryFieldRow label="Email" value={{ text: 'Not provided', empty: true }} />
        </dl>
      </Specimen>
      <Specimen name="Customer View Button" note="click to switch between idle and sharing">
        <CustomerViewButton viewOpen={sharing} onToggle={() => setSharing((v) => !v)} />
      </Specimen>
      <Specimen name="Customer Mirror Panel" note="the step as the customer sees it, without the agent's controls" wide>
        <CustomerMirrorPanel step={SAMPLE_STEP} values={{}} interactive={false} onSetValue={noop} />
      </Specimen>
      <Specimen name="Key Information Panel" note="the terms shown before signing" wide>
        <KeyInformationPanel items={['The contract runs for 12 months.', 'The first bill includes a pro-rated charge.']} />
      </Specimen>
      <Specimen name="Order Confirmation Screen" note="the result page after an order is submitted" wide>
        <div className="w-full">
          <OrderConfirmationScreen
            heading="Order Submitted"
            orderId="ORD-1001"
            activityId="ACT-2001"
            summaryLines={[
              { label: 'Customer', value: 'Ahmed Al-Sulaiti' },
              { label: 'Plan', value: 'Postpaid Plus Extra' },
            ]}
            actions={[{ label: 'View Order', onClick: noop, variant: 'primary' }, { label: 'Back to Dashboard', onClick: noop }]}
            printActions={[{ label: 'Print Receipt', onClick: noop }]}
          />
        </div>
      </Specimen>
    </Group>
  );
}

/** Taking a document and showing what was taken. A capture or an upload here stays in this page's memory. */
function DocumentSpecimens() {
  const [taken, setTaken] = useState(SAMPLE_PAGES[0]);
  const [pages, setPages] = useState(SAMPLE_PAGES);
  return (
    <Group id="documents" title="Documents" description="Scanning, photographing or uploading a document, and the preview of what was taken.">
      <Specimen name="Document Capture Actions" note="on the web: Initiate Scan, with Upload Document where the screen allows it">
        <DocumentCaptureActions device="web" uploadOnWeb onFile={setTaken} />
      </Specimen>
      <Specimen name="Document Capture Actions - Tablet" note="Open Camera takes the place of the scanner">
        <DocumentCaptureActions device="tablet" what="tablet document" onFile={setTaken} />
      </Specimen>
      <Specimen name="Camera Capture Button" note="secondary, primary, disabled">
        <CameraCaptureButton onCapture={setTaken} />
        <CameraCaptureButton onCapture={setTaken} variant="primary" />
        <CameraCaptureButton onCapture={setTaken} disabled />
      </Specimen>
      <Specimen name="Document File Meta" note="a chosen file's size, with its page count when it is a PDF">
        <p className="body-text">
          {taken.name} <DocumentFileMeta file={taken} />
        </p>
      </Specimen>
      <Specimen name="File Image Preview" note="the picture last taken by the controls above">
        <FileImagePreview file={taken} />
      </Specimen>
      <Specimen name="File Pages Preview" note="a multi-page scan; deleting a page asks first" wide>
        <FilePagesPreview files={pages} onDelete={(index) => setPages((all) => all.filter((_, i) => i !== index))} />
      </Specimen>
      <Specimen name="Scan Failure Notice" note="what happened, what to do next, and the condition that applies" wide>
        <StatusSlotProvider>
          <div className="w-full">
            <StatusSlot />
            <ScanFailureNotice lines={['The document could not be read.', 'Place it flat on the scanner and scan again.', 'After three attempts, enter the details by hand.']} />
          </div>
        </StatusSlotProvider>
      </Specimen>
    </Group>
  );
}

/** The map loads from OpenStreetMap, so it is fetched only when asked for. */
function MapSpecimen() {
  const [shown, setShown] = useState(false);
  return (
    <div className="w-full stack gap-2">
      <Button variant="secondary" aria-expanded={shown} onClick={() => setShown((v) => !v)}>
        {shown ? 'Hide' : 'Show'} Map
      </Button>
      {shown && <OsmEmbed title="Sample Map" />}
    </div>
  );
}

/** `initialGroup`: the group shown first (tests render each group in turn). */
export function UiComponentsLibrarySection({ initialGroup = 'buttons' }: { initialGroup?: string }) {
  const [tab, setTab] = useState('open');
  const [segment, setSegment] = useState('offers');
  const [frequency, setFrequency] = useState('monthly');
  const [choice, setChoice] = useState<string | undefined>('passport');
  const [card, setCard] = useState<'idle' | 'selected'>('selected');
  const [page, setPage] = useState(3);
  const [phone, setPhone] = useState('');
  const [selectValue, setSelectValue] = useState('');
  const [modal, setModal] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [group, setGroup] = useState(initialGroup);
  const [portal, setPortal] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [signed, setSigned] = useState(false);
  const [padKey, setPadKey] = useState(0);
  const [comment, setComment] = useState('');
  const [saved, setSaved] = useState(false);
  const options = [
    { value: 'one', label: 'Option One' },
    { value: 'two', label: 'Option Two' },
  ];
  const noop = () => {};

  return (
    <div className="space-y-6 pt-4">
      <div>
        <h2 className="title title-xl">UI Components Library</h2>
        <p className="text-secondary">
          Every distinct UI component in use across the application, rendered live from the real component and shown once with its applicable variants and states.
        </p>
      </div>

      <div className="sidebar-grid">
        <aside aria-label="Component groups" className="space-y-3">
          <p className="caption-muted">{UI_LIBRARY_GROUPS.length} groups</p>
          <ul className="space-y-1">
            {UI_LIBRARY_GROUPS.map(([id, label]) => (
              <li key={id}>
                <Button variant={id === group ? 'default' : 'secondary'} size="sm" aria-pressed={id === group} onClick={() => setGroup(id)}>
                  {label}
                </Button>
              </li>
            ))}
          </ul>
        </aside>
        <div className="space-y-6">
      {group === 'buttons' && (
      <Group id="buttons" title="Buttons" description="The Button component's variants and sizes, the icon-only button, and the close control.">
        <Specimen name="Button - Primary" note="the page's main action">
          <Button>Continue</Button>
          <Button disabled>
            Disabled
          </Button>
        </Specimen>
        <Specimen name="Button - Secondary" note="supporting actions">
          <Button variant="secondary">Back</Button>
          <Button variant="secondary" disabled>
            Disabled
          </Button>
        </Specimen>
        <Specimen name="Button - Tertiary" note="text-link actions">
          <Button variant="tertiary">View Details</Button>
          <Button variant="tertiary" disabled>
            Disabled
          </Button>
        </Specimen>
        <Specimen name="Button - Link" note="a link-styled action: red text, underline on hover">
          <Button variant="link">Forgot password?</Button>
          <Button variant="link" disabled>
            Disabled
          </Button>
        </Specimen>
        <Specimen name="Button - Ghost" note="no fill or border; the icon sizes are the 36px and 28px icon buttons">
          <Button variant="ghost" size="icon" aria-label="Download">
            <Icon path={DOWNLOAD} className="icon-md" />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Download Small">
            <Icon path={DOWNLOAD} className="icon-sm" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Remove" disabled>
            <Icon path={TRASH} className="icon-md" />
          </Button>
        </Specimen>
        <Specimen name="Button - Destructive" note="removes or discards">
          <Button variant="destructive">Remove</Button>
        </Specimen>
        <Specimen name="Button - Sizes" note="compact, default, large">
          <Button size="sm">
            Compact
          </Button>
          <Button>Default</Button>
          <Button size="lg">
            Large
          </Button>
        </Specimen>
        <Specimen name="Button - With icon">
          <Button variant="secondary">
            <Icon path={DOWNLOAD} className="icon-sm " />
            Download
          </Button>
        </Specimen>
        <Specimen name="Icon Button" note="default, bordered, danger, small">
          <IconButton icon={DOWNLOAD} label="Download" />
          <IconButton icon={DOWNLOAD} label="More Actions" bordered />
          <IconButton icon={TRASH} label="Remove" tone="danger" />
          <IconButton icon={DOWNLOAD} label="Download Small" size="sm" />
        </Specimen>
        <Specimen name="Close Button" note="closes dialogs and drawers">
          <CloseButton onClick={noop} />
        </Specimen>
      </Group>
      )}

      {group === 'forms' && (
      <Group id="forms" title="Form Controls" description="Fields and choice controls with their default, filled, error, read-only and disabled states.">
        <Specimen name="Input - Default and helper text">
          <div className="w-full space-y-3">
            <Input label="Full Name" placeholder="" defaultValue="" />
            <Input label="Email" type="email" helperText="We send the receipt here." defaultValue="" />
          </div>
        </Specimen>
        <Specimen name="Input - Filled, error, read-only, disabled">
          <div className="w-full space-y-3">
            <Input label="Filled" defaultValue="Ahmed Al-Sulaiti" />
            <Input label="Error" defaultValue="abc" error="Enter a valid value." />
            <Input label="Read-Only" defaultValue="28456701234" readOnly />
            <Input label="Disabled" defaultValue="Not editable" disabled />
          </div>
        </Specimen>
        <Specimen name="Input - Types" note="email, phone, number, password, date and time fields">
          <div className="w-full space-y-3">
            <Input label="Email" type="email" defaultValue="name@example.qa" />
            <Input label="Phone" type="tel" defaultValue="+974 5551 2001" />
            <Input label="Amount" type="number" defaultValue="250" />
            <Input label="Password" type="password" defaultValue="secret" />
            <DateInputSpecimen />
            <Input label="Time" type="time" defaultValue="10:30" />
          </div>
        </Specimen>
        <Specimen name="Date & Time Input" note="one field for a date and a time; the time is mandatory, so Apply stays disabled until both are chosen">
          <div className="w-full">
            <DateTimeInputSpecimen />
          </div>
        </Specimen>
        <Specimen name="Input - With leading addon" note="the phone number field uses it">
          <div className="w-full">
            <PhoneNumberInput label="Mobile Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
        </Specimen>
        <Specimen name="Select" note="searchable dropdown: default, error, disabled">
          <div className="w-full space-y-3">
            <Select label="Plan Type" options={options} value={selectValue} onChange={(e) => setSelectValue(e.target.value)} placeholder="Select" />
            <Select label="With Error" options={options} value="" error="Choose an option." />
            <Select label="Disabled" options={options} value="one" disabled />
          </div>
        </Specimen>
        <Specimen name="Search Field" note="with clear button once it has text">
          <div className="w-full space-y-3">
            <SearchField aria-label="Search" placeholder="Search customers" value="" onChange={noop} />
            <SearchField aria-label="Search filled" value="Al-Sulaiti" onChange={noop} onClear={noop} />
          </div>
        </Specimen>
        <Specimen name="Textarea" note="default and error">
          <div className="w-full space-y-3">
            <Textarea label="Comments" rows={2} defaultValue="" />
            <Textarea label="Required Comment" rows={2} defaultValue="" error="Enter a comment." />
          </div>
        </Specimen>
        <Specimen name="Label" note="names a control; clicking it focuses or toggles the control">
          <div className="w-full space-y-3">
            <div className="row gap-2">
              <Checkbox id="lib-label-check" />
              <Label htmlFor="lib-label-check" className="body-text">
                I agree to the terms
              </Label>
            </div>
            <div className="row gap-2">
              <Checkbox id="lib-label-disabled" disabled />
              <Label htmlFor="lib-label-disabled" className="body-text">
                Disabled control
              </Label>
            </div>
          </div>
        </Specimen>
        <Specimen name="Checkbox" note="unchecked, checked, disabled">
          <Label className="row gap-2 body-text">
            <Checkbox /> Unchecked
          </Label>
          <Label className="row gap-2 body-text">
            <Checkbox defaultChecked /> Checked
          </Label>
          <Label className="row gap-2 body-text">
            <Checkbox disabled /> Disabled
          </Label>
        </Specimen>
        <Specimen name="Switch" note="off, on, disabled - the switch on the left, its label just after it">
          <Label className="row gap-3 body-text w-fit">
            <Switch /> Off
          </Label>
          <Label className="row gap-3 body-text w-fit">
            <Switch defaultChecked /> On
          </Label>
          <Label className="row gap-3 body-text w-fit">
            <Switch disabled /> Disabled
          </Label>
        </Specimen>
        <Specimen name="Radio" note="unselected, selected, disabled">
          <Label className="row gap-2 body-text">
            <Radio name="lib-radio" readOnly /> Unselected
          </Label>
          <Label className="row gap-2 body-text">
            <Radio name="lib-radio" defaultChecked /> Selected
          </Label>
          <Label className="row gap-2 body-text">
            <Radio name="lib-radio-d" disabled /> Disabled
          </Label>
        </Specimen>
        <Specimen name="Choice Cards" note="icon cards: default and selected (the ID type choice)" wide>
          <div className="w-full">
            <ChoiceCards legend="ID Type" items={ID_CARDS} value={choice} onChange={setChoice} />
          </div>
        </Specimen>
        <Specimen name="Signature Pad" note="draw to enable Clear and Done; the ink is a fixed dark colour so it reads on a white form" wide>
          <div className="stack gap-2">
            <SignaturePad key={padKey} onDone={() => setSigned(true)} onCancel={() => { setSigned(false); setPadKey((k) => k + 1); }} />
            {signed && <p className="caption-muted">Signature captured.</p>}
          </div>
        </Specimen>
        <Specimen name="Signature Capture" note="the signing control on the CAF: a labelled pad with Clear and Save, and disabled until the terms are agreed" wide>
          <SignatureCapture onSave={() => setSaved(true)} />
          <SignatureCapture label="Please Sign (Disabled)" onSave={noop} disabled />
          {saved && <p className="caption-muted">Signature saved.</p>}
        </Specimen>
        <Specimen name="Comments Field" note="the comments box that ends a guided flow">
          <div className="w-full">
            <CommentsField label="Closing Comments" value={comment} onChange={setComment} />
          </div>
        </Specimen>
      </Group>
      )}

      {group === 'cards' && (
      <Group id="cards" title="Cards" description="The card surface and the selectable-card states every card grid shares.">
        <Specimen name="Card" note="the standard surface">
          <Card className="p-4 w-full body-text">Standard Card</Card>
        </Specimen>
        <Specimen name="Card - Quiet surface">
          <Card className="card-surface p-4 w-full body-text">Card on the Quieter Fill</Card>
        </Specimen>
        <Specimen name="Selectable Card - Default, selected, highlighted" note="click the first to toggle it" wide>
          <button
            type="button"
            aria-pressed={card === 'selected'}
            onClick={() => setCard((c) => (c === 'selected' ? 'idle' : 'selected'))}
            className={`specimen-card p-4 ${card === 'selected' ? CARD_SELECTED : CARD_IDLE}`}
          >
            {card === 'selected' && <SelectedTick />}
            <span className="block title title-sm">{card === 'selected' ? 'Selected' : 'Default'}</span>
            <span className="block caption-secondary">Hover changes the fill only</span>
          </button>
          <div className={`min-w-[var(--size-specimen-card-min-w)] card-frame p-4 ${CARD_HIGHLIGHT}`}>
            <span className="block title title-sm">Highlighted</span>
            <span className="block caption-secondary">A card the app singles out</span>
          </div>
        </Specimen>
        <Specimen name="Selected Card Tick" note="the corner mark on a selected card">
          <Card className="relative p-4 w-40">
            <SelectedTick />
            <span className="body-text">Card</span>
          </Card>
        </Specimen>
        <Specimen name="Selected Card Texture" note="the faint circles behind a selected card's content">
          <Card className="relative isolate p-4">
            <SelectedCardTexture />
            <span className="body-text">Selected Card</span>
          </Card>
        </Specimen>
        <Specimen name="Stat" note="a label over a bold value; the alert tone is the amount to pay">
          <StarStat label="Price" value="QAR 18,000" />
          <StarStat label="Amount to Pay" value="QAR 9,000" alert />
        </Specimen>
        <Specimen name="Selected Figure" note="the chosen plan's price">
          <SelectedPlanFigure label="Monthly Plan">QAR 145</SelectedPlanFigure>
        </Specimen>
      </Group>
      )}

      {group === 'tabs' && (
      <Group id="tabs" title="Tabs" description="One Tab Strip, two variants: the underline for navigating between sections, the segmented pill for filtering what is shown.">
        <Specimen name="Tab Strip" note="Navigation (default) - underline" wide>
          <div className="w-full">
            <TabStrip
              items={[
                { key: 'open', label: 'Open Tasks', count: 4 },
                { key: 'drafts', label: 'Drafts', count: 3 },
                { key: 'done', label: 'Completed' },
              ]}
              active={tab}
              onChange={setTab}
              className="mb-0"
            />
          </div>
        </Specimen>
        <Specimen name="Tabs" note="horizontal: the underline strip with its panel" wide>
          <div className="w-full">
            <Tabs
              label="Specimen Sections"
              items={[
                { key: 'summary', label: 'Summary', content: <p className="text-secondary">Summary panel content.</p> },
                { key: 'history', label: 'History', content: <p className="text-secondary">History panel content.</p> },
              ]}
            />
          </div>
        </Specimen>
        <Specimen name="NestedTabs" note="inside a tab panel, a Tab Strip is Level 2 and keeps the underline">
          <NestedTabs>
            <TabStrip items={[{ key: 'a', label: 'First' }, { key: 'b', label: 'Second' }]} active="a" onChange={noop} className="mb-0" />
          </NestedTabs>
        </Specimen>
        <Specimen name="PageLevelTabs" note="resets to page level: the same Tab Strip is Level 1">
          <NestedTabs>
            <PageLevelTabs>
              <TabStrip items={[{ key: 'a', label: 'First' }, { key: 'b', label: 'Second' }]} active="a" onChange={noop} className="mb-0" />
            </PageLevelTabs>
          </NestedTabs>
        </Specimen>
        <Specimen name="Tabs - Vertical rail (IconRail)" note="the numbered step rail the guided wizards use" wide>
          <div className="w-full">
            <Tabs
              orientation="vertical"
              rail
              label="Specimen Steps"
              items={[
                { key: 'contact', label: 'Contact', content: <p className="text-secondary">Contact step content.</p> },
                { key: 'address', label: 'Address', content: <p className="text-secondary">Address step content.</p> },
                { key: 'plan', label: 'Plan', content: <p className="text-secondary">Plan step content.</p> },
              ]}
            />
          </div>
        </Specimen>
        <Specimen name="Tab Strip, filter" note="variant=filter - segmented pill" wide>
          <TabStrip variant="filter"
            items={[
              { key: 'offers', label: 'Offers' },
              { key: 'standard', label: 'Standard Plans' },
              { key: 'special', label: 'Special Offers' },
            ]}
            active={segment}
            onChange={setSegment}
          />
        </Specimen>
        <Specimen name="Option Toggle" note="values of one field - an add-on's billing frequency" wide>
          <div className="w-full max-w-xl">
            <OptionToggle
              label="Billing Frequency Specimen"
              items={[
                { key: 'monthly', label: 'Monthly · QAR 20' },
                { key: 'weekly', label: 'Weekly · QAR 5' },
                { key: 'one-time', label: 'One-Time · QAR 8' },
              ]}
              active={frequency}
              onChange={setFrequency}
            />
          </div>
        </Specimen>
      </Group>
      )}

      {group === 'overlays' && (
      <Group id="overlays" title="Modals & Drawers" description="Open each to see the real dialog: the modal for short confirmations, the side drawer for forms and reference.">
        <Specimen name="Modal" note="centred confirmation dialog">
          <Button variant="secondary" onClick={() => setModal(true)}>
            Open Modal
          </Button>
          <Modal
            open={modal}
            onClose={() => setModal(false)}
            title="Confirm Action"
            icon={HELP_CIRCLE}
            footer={
              <>
                <Button variant="secondary" onClick={() => setModal(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setModal(false)}>
                  Confirm
                </Button>
              </>
            }
          >
            <p className="text-secondary">A short confirmation message sits here.</p>
          </Modal>
        </Specimen>
        <Specimen name="OverlayPortal" note="renders its children on the page body, outside the opener, so nothing paints over it">
          <Button variant="secondary" onClick={() => setPortal((v) => !v)}>
            {portal ? 'Hide' : 'Show'} Portal Content
          </Button>
          {portal && (
            <OverlayPortal>
              <Card role="status" className="portal-specimen body-text">
                Rendered on the page body.
              </Card>
            </OverlayPortal>
          )}
        </Specimen>
        <Specimen name="Drawer" note="side panel with title, body and footer">
          <Button variant="secondary" onClick={() => setDrawer(true)}>
            Open Drawer
          </Button>
          <Drawer
            open={drawer}
            onClose={() => setDrawer(false)}
            title="Details"
            footer={
              <>
                <Button variant="secondary" onClick={() => setDrawer(false)}>
                  Close
                </Button>
                <Button onClick={() => setDrawer(false)}>
                  Select
                </Button>
              </>
            }
          >
            <p className="text-secondary">Reference material is read here without leaving the list.</p>
          </Drawer>
        </Specimen>
        <JourneyDialogSpecimens />
      </Group>
      )}

      {group === 'alerts' && (
      <Group id="alerts" title="Alerts & Notifications" description="Inline error banners and the four notification kinds (click to raise one).">
        <Specimen name="Error Banner" note="inline, role=alert">
          <div className="w-full">
            <ErrorBanner message="This ID type is not supported." />
          </div>
        </Specimen>
        <Specimen name="Eligibility Result Cards" note="one card per outcome - hue and icon: hard stop red cross, soft stop amber triangle, approval violet clock, advisory blue info, pass green tick" wide>
          <div className="w-full">
            <EligibilityChecksList rows={ELIGIBILITY_SAMPLE_ROWS} />
          </div>
        </Specimen>
        <Specimen name="Validation Status" note="the five states of a check: success, business failure (red), technical (amber), pending, retry" wide>
          <div className="w-full stack">
            <ValidationStatus variant="success" title="Identity Validated">MOI confirmed the document.</ValidationStatus>
            <ValidationStatus variant="business-failure" title="ID Not Found in MOI">No MOI record found for this ID - try again.</ValidationStatus>
            <ValidationStatus variant="technical" title="MOI Is Unavailable">Nothing is decided; retry or save as a draft.</ValidationStatus>
            <ValidationStatus variant="pending" title="Validating the Identity Document">Checking MOI and the customer records.</ValidationStatus>
            <ValidationStatus variant="retry" title="Trying Again">Attempt 2 of 3.</ValidationStatus>
          </div>
        </Specimen>
        <Specimen name="StatusSlotProvider / StatusSlot / StatusPortal" note="a step's one status area under its title: a StatusPortal raised at the bottom of the step renders in the StatusSlot at the top" wide>
          <StatusSlotProvider>
            <div className="w-full stack">
              <p className="title title-md">Customer Verification</p>
              <StatusSlot />
              <p className="body-text">Step content - the fields and the scan that raise the message sit here.</p>
              <StatusPortal>
                <ErrorBanner message="Raised below the fields, shown under the title." />
              </StatusPortal>
            </div>
          </StatusSlotProvider>
        </Specimen>
        <Specimen name="Notification - Success / Error / Warning / Info" note="raises a real notification" wide>
          <Button variant="secondary" size="sm" onClick={toastDemo('success')}>
            Success
          </Button>
          <Button variant="secondary" size="sm" onClick={toastDemo('error')}>
            Error
          </Button>
          <Button variant="secondary" size="sm" onClick={toastDemo('warning')}>
            Warning
          </Button>
          <Button variant="secondary" size="sm" onClick={toastDemo('info')}>
            Info
          </Button>
        </Specimen>
      </Group>
      )}

      {group === 'tags' && (
      <Group id="tags" title="Tags & Badges" description="Status pills, category tags and the service-type tags.">
        <Specimen name="Badge - Status" note="outlined-red, neutral, success, warning, danger, info (violet: new, needs approval, in review)" wide>
          <Badge variant="outlined-red">Outlined Red</Badge>
          <Badge variant="filled-neutral">Neutral</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="danger">Danger</Badge>
          <Badge variant="info">Info</Badge>
        </Specimen>
        <Specimen name="Badge - Solid" note="a single state that must not be missed">
          <Badge variant="success-solid">Validated</Badge>
          <Badge variant="danger-solid">Blocked</Badge>
          <Badge variant="accent">Accent</Badge>
        </Specimen>
        <Specimen name="Badge - Category tags" note="soft-filled">
          <Badge variant="tag-blue">Blue</Badge>
          <Badge variant="tag-amber">Amber</Badge>
          <Badge variant="tag-green">Green</Badge>
          <Badge variant="tag-red">Red</Badge>
          <Badge variant="tag-violet">Violet</Badge>
          <Badge variant="tag-primary">Primary</Badge>
        </Specimen>
        <Specimen name="Badge - By Status Meaning" note="a status word -> its badge (lib/statusTone): done green, waiting amber, stopped red, new / informational violet, anything else neutral" wide>
          {['Completed', 'Pending', 'Rejected', 'New', 'Not Applicable'].map((status) => (
            <Badge key={status} variant={badgeVariantFor(status)}>
              {status}
            </Badge>
          ))}
        </Specimen>
        <Specimen name="Service Type Tag" note="every tag of the one table (lib/serviceTypeTag): wording and colour from one definition" wide>
          {(Object.keys(SERVICE_TYPE_TAGS) as ServiceTypeTagKey[]).map((k) => (
            <ServiceTypeTag key={k} type={k} />
          ))}
        </Specimen>
        <Specimen name="Connection Type Tag" note="maps a record's category to its tag; an unknown category is shown neutral under its own name" wide>
          {Object.keys(CONNECTION_TAG).map((c) => (
            <ConnectionTypeTag key={c} category={c} />
          ))}
          <ConnectionTypeTag category="A Category Nobody Defined" />
        </Specimen>
      </Group>
      )}

      {group === 'tables' && (
      <Group id="tables" title="Tables" description="The one data table: sortable columns, numeric alignment, row selection by click.">
        <Specimen name="Data Table" note="click a header to sort" wide>
          <div className="w-full">
            <DataTable columns={SAMPLE_COLUMNS} rows={SAMPLE_ROWS} rowKey={(r) => r.id} pageSize={10} onRowClick={noop} />
          </div>
        </Specimen>
        <Specimen name="Data Table - Plain" note="inside a card that already frames it: no outer border, the header stays in view while the rows scroll" wide>
          <Card className="w-full p-4">
            <DataTable variant="plain" columns={SAMPLE_COLUMNS} rows={SAMPLE_ROWS} rowKey={(r) => r.id} pageSize={10} onRowClick={noop} />
          </Card>
        </Specimen>
        <Specimen name="Data Table - Empty" note="no rows" wide>
          <div className="w-full">
            <DataTable columns={SAMPLE_COLUMNS} rows={[]} rowKey={(r) => r.id} emptyMessage="No orders match your filters." />
          </div>
        </Specimen>
        <Specimen name="Summary Tables" note="the bordered label and value tables of Checkout and the CAF" wide>
          <div className="w-full">
            <SummaryTables tables={SAMPLE_TABLES} />
          </div>
        </Specimen>
      </Group>
      )}

      {group === 'navigation' && (
      <Group id="navigation" title="Navigation" description="The page header band and the back control. Breadcrumbs and the sidebar are on every page of the app.">
        <Specimen name="Page Header" note="title, description and actions" wide>
          <div className="w-full overflow-hidden rounded-[var(--radius-card)]">
            <PageHeader bleed={false} level={2} title="Page Title" description="A one-line description of the page." actions={<Button variant="secondary" size="sm">Action</Button>} />
          </div>
        </Specimen>
        <Specimen name="Back Button" note="the breadcrumb bar's back control">
          <button type="button" className="breadcrumb-back back-link">
            Back
          </button>
        </Specimen>
      </Group>
      )}

      {group === 'pagination' && (
      <Group id="pagination" title="Pagination" description="The page bar and the pager inside it.">
        <Specimen name="Pagination" note="Page n of N, with its pager: Previous, numbered pages with gaps, Next" wide>
          <div className="w-full">
            <Pagination page={page} total={95} pageSize={10} onPage={setPage} />
          </div>
        </Specimen>
      </Group>
      )}

      {group === 'tooltips' && (
      <Group id="tooltips" title="Tooltips" description="The hover and focus label for icon-only controls.">
        <Specimen name="Tooltip" note="hover or focus the button">
          <Tooltip content="Download" placement="bottom">
            <IconButton icon={DOWNLOAD} label="Download" />
          </Tooltip>
        </Specimen>
        <Specimen name="Tooltip - Placement" note="top, right, bottom and left of the control">
          <Tooltip content="Above" placement="top">
            <IconButton icon={DOWNLOAD} label="Download Above" />
          </Tooltip>
          <Tooltip content="Right" placement="right">
            <IconButton icon={DOWNLOAD} label="Download Right" />
          </Tooltip>
          <Tooltip content="Below" placement="bottom">
            <IconButton icon={DOWNLOAD} label="Download Below" />
          </Tooltip>
          <Tooltip content="Left" placement="left">
            <IconButton icon={DOWNLOAD} label="Download Left" />
          </Tooltip>
        </Specimen>
        <Specimen name="TooltipGroup" note="wraps an icon row: after the first tooltip shows, the next ones skip the delay">
          <TooltipGroup>
            <Tooltip content="Download" placement="bottom">
              <IconButton icon={DOWNLOAD} label="Download" />
            </Tooltip>
            <Tooltip content="Delete" placement="bottom">
              <IconButton icon={TRASH} label="Delete" />
            </Tooltip>
            <Tooltip content="Security" placement="bottom">
              <IconButton icon={SHIELD_ICON} label="Security" />
            </Tooltip>
          </TooltipGroup>
        </Specimen>
      </Group>
      )}

      {group === 'empty' && (
      <Group id="empty" title="Empty States & Loading" description="What a list shows when it has nothing, and the busy indicator.">
        <Specimen name="Empty State" note="with title and message" wide>
          <div className="w-full">
            <EmptyState title="No Reserved Numbers" message="No numbers have been reserved for this customer." />
          </div>
        </Specimen>
        <Specimen name="Empty State - Compact, with action">
          <div className="w-full">
            <EmptyState compact message="No orders match your search or filters." action={<Button variant="tertiary">Clear Filters</Button>} />
          </div>
        </Specimen>
        <Specimen name="Spinner" note="small and large">
          <Spinner size={20} label="Loading" />
          <Spinner size={32} label="Scanning the Document" />
        </Specimen>
        <Specimen name="Entity Missing" note="a record page while loading, when the load failed, and when there is no such record" wide>
          <EntityMissing what="order" loading backTo="/orders" backLabel="Back to Orders" />
          <EntityMissing what="order" loading={false} error onRetry={noop} backTo="/orders" backLabel="Back to Orders" />
          <EntityMissing what="order" loading={false} backTo="/orders" backLabel="Back to Orders" />
        </Specimen>
      </Group>
      )}

      {group === 'journey' && <JourneySpecimens />}

      {group === 'documents' && <DocumentSpecimens />}

      {group === 'other' && (
      <Group id="other" title="Other" description="Smaller shared pieces.">
        <Specimen name="Country Marker" note="the flag beside a dial code">
          <CountryMarker iso="QA" />
          <CountryMarker iso="IN" />
        </Specimen>
        <Specimen name="Vodafone Mark" note="the red disc with the speech-mark">
          <VodafoneMark className="size-10" />
        </Specimen>
        <Specimen name="Vodafone Wordmark" note="the full logo's lettering, shown beside the mark">
          <VodafoneMark className="size-8" />
          <VodafoneWordmark />
        </Specimen>
        <Specimen name="Panel Icon" note="the sidebar toggle: click to flip expanded / collapsed">
          <button type="button" aria-label={panelOpen ? 'Collapse navigation' : 'Expand navigation'} aria-expanded={panelOpen} onClick={() => setPanelOpen((v) => !v)} className="btn-icon">
            <PanelIcon expanded={panelOpen} className="size-5" />
          </button>
        </Specimen>
        <Specimen name="Icon" note="the shared SVG icon (24px grid)">
          <Icon path={DOWNLOAD} className="size-6 text-fg" />
          <Icon path={SHIELD_ICON} className="size-6 text-accent" />
        </Specimen>
        <Specimen name="Map" note="an OpenStreetMap frame; with no coordinates on file it shows Doha and says so">
          <MapSpecimen />
        </Specimen>
      </Group>
      )}

      {group === 'catalogue' && (
      <section id="catalogue" aria-labelledby="catalogue-title" className="panel-soft p-5 space-y-4">
        <div>
          <h3 id="catalogue-title" className="title title-lg">
            Component Catalogue
          </h3>
          <p className="caption-muted">Every component in the application with where it is shown: live above, inside a capability, or listed here with its source.</p>
        </div>
        <ComponentCatalogue />
      </section>
      )}
        </div>
      </div>
    </div>
  );
}
