/**
 * Which inventory components the UI Components Library renders live: component name -> the component whose specimen shows it.
 * (Most are their own host; a few are drawn only inside another component: Pager in Pagination, IconRail in Tabs' rail layout, the status discs in StepSummarySection.) tests/componentCoverage.test.mjs
 * fails if a host is not imported by UiComponentsLibrarySection.tsx, or if a Primitive-layer component is missing from this list.
 * Every other component is still listed, with its source, in the library's Component Catalogue.
 */
export const LIVE_SPECIMENS: Record<string, string> = Object.fromEntries(
  [
    'Badge', 'Button', 'Checkbox', 'DateInput', 'DateTimeInput', 'ChoiceCards', 'CloseButton', 'ConnectionTypeTag', 'CountryMarker', 'DataTable', 'Drawer', 'EmptyState', 'ErrorBanner',
    'Icon', 'IconButton', 'Input', 'Modal', 'NestedTabs', 'OptionToggle', 'OverlayPortal', 'Pagination', 'PageLevelTabs', 'PanelIcon', 'PhoneNumberInput', 'Radio',
    'SearchField', 'Select', 'SelectedCardTexture', 'SelectedPlanFigure', 'SelectedTick', 'ServiceTypeTag', 'SignaturePad', 'Spinner', 'Switch',
    'TabStrip', 'Tabs', 'Textarea', 'Tooltip', 'TooltipGroup', 'VodafoneMark', 'VodafoneWordmark', 'PageHeader', 'StarStat',
    'StatusPortal', 'StatusSlot', 'StatusSlotProvider',
    'AbandonDialog', 'SaveExitDialog', 'LeaveJourneyDialog', 'RemoveDocumentDialog', 'SideDrawer', 'SignatureCapture', 'CommentsField', 'SummaryTables', 'EntityMissing', 'OsmEmbed',
    'WizardTitleBand', 'WizardStepHeader', 'WizardStepPanel', 'WizardFooter', 'StandaloneStepPage', 'StepSummarySection', 'SummaryFieldRow', 'CustomerViewButton',
    'CustomerMirrorPanel', 'KeyInformationPanel', 'OrderConfirmationScreen',
    'DocumentCaptureActions', 'CameraCaptureButton', 'DocumentFileMeta', 'FileImagePreview', 'FilePagesPreview', 'ScanFailureNotice',
  ].map((n) => [n, n]),
);
LIVE_SPECIMENS.Pager = 'Pagination';
LIVE_SPECIMENS.Calendar = 'DateInput';
LIVE_SPECIMENS.TimeColumns = 'DateTimeInput';
LIVE_SPECIMENS.IconRail = 'Tabs';
LIVE_SPECIMENS.InProgressDisc = 'StepSummarySection';
LIVE_SPECIMENS.PendingDisc = 'StepSummarySection';

/** The groups of the UI Components Library, in the order of its left-hand navigation: [id, label]. */
export const UI_LIBRARY_GROUPS: [string, string][] = [
  ['buttons', 'Buttons'],
  ['forms', 'Form Controls'],
  ['cards', 'Cards'],
  ['tabs', 'Tabs'],
  ['overlays', 'Modals & Drawers'],
  ['alerts', 'Alerts & Notifications'],
  ['tags', 'Tags & Badges'],
  ['tables', 'Tables'],
  ['navigation', 'Navigation'],
  ['pagination', 'Pagination'],
  ['tooltips', 'Tooltips'],
  ['empty', 'Empty States & Loading'],
  ['journey', 'Guided Journey'],
  ['documents', 'Documents'],
  ['other', 'Other'],
  ['catalogue', 'Component Catalogue'],
];
