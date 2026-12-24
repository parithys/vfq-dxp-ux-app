# Library gaps

Components and helpers the prototype still owns because they are NOT in `dxp-ui` yet. They are listed here instead of being duplicated in the library. Each is generic in shape but still carries product wording, business rules or an application dependency; when that is removed it can move to the library.

| Prototype file | Why it is not in the library yet | Needed before it can move |
|---|---|---|
| `components/primitives/ConnectionTypeTag.tsx`, `ServiceTypeTag.tsx`, `lib/serviceTypeTag.ts`, `lib/connectionType.ts` | Tags for Postpaid / Prepaid / Fixed Line / MNP: the connection types are product knowledge. | A generic `Tag` taking a tone and a label; the journey mapping stays here. |
| `components/primitives/offerCardParts.tsx`, `offerCardModel.ts` | `SelectedPlanFigure` and the offer-card model know QAR amounts and plan/pack wording. (The generic parts - `CARD_SELECTED`, `CARD_IDLE`, `CARD_HIGHLIGHT`, `SelectedTick`, `SelectedCardTexture` - are in the library and re-exported here.) | A neutral `Price` / `Figure` component without currency or plan terms. |
| `components/domain/FileImagePreview.tsx`, `DocumentCaptureActions.tsx`, `CameraCaptureButton.tsx`, `ScanFailureNotice.tsx`, `DocumentFileMeta.tsx`, `documentUploadRules.ts` | A generic upload/scan/preview toolkit, but wired to the PDF/JPG 2 MB rules and the desk-scanner engine. | Rules and scanner passed in as props; scanner engine behind an interface. |
| `components/domain/ScanReview.tsx`, `useScanReview.ts`, `ScanStatusBadge.tsx`, `UploadDropZone.tsx`, `DocumentList.tsx`, `DocumentPreviewDrawer.tsx`, `documentScanStore.ts`, `useDocumentScans.ts`, `heldDocuments.ts` | The shared pieces of the four document capabilities (Additional Documents, Attachments Section / Side-Drawer, View All Journey Documents): scan review with Add Page, drop zone, rich file rows, simulated scan result. Generic in shape, but the scan result and wording are this product's and the design is still being finalised in the Capability Library. | Finalise the capabilities, then move the presentational parts (review, drop zone, rows, badge) to `dxp-ui` and inject the scan service. |
| `components/patterns/PageHeader.tsx`, `EntityMissing.tsx`, `KeyInformationPanel.tsx` | Page-level pieces with no business logic, but they use the application's `useKindPending` / router. | Drop the data-layer coupling (take a `loading`/`missing` prop). |
| `components/patterns/wizard/*` (WizardStepPanel, WizardStepHeader, WizardFooter, StepSummarySection, CustomerViewButton) | A guided-wizard shell; generic layout, but tied to the journey draft store and the Customer view pop-up. | Separate presentational shell from the draft/mirror logic. |
| `modules/trouble-ticketing-complaints/screens/ViewSwitch.tsx`, `TicketsGlance.tsx` | `ViewSwitch` (a soft tray of icon-and-name options, one raised: a switch between views of the same data) and the Tickets dashboard's At a Glance panel are generic in shape, but the design system has neither a view switch nor a KPI / stat card. | A library `ViewSwitch`, and a `StatCard` / `ProgressRing`; the ticket counting stays here. |
| `hooks/useSubmit.ts` | One-at-a-time async submit with a toast on failure: the toast is the application's Redux notification system. | Inject the notifier. |
| `lib/format.ts`, `lib/statusTone.ts`, `lib/values.ts` | Formatting with QAR and status wording specific to the product. | Locale/currency as parameters. |
| The toast system (`stores/notificationSlice` + `ToastContainer`) | Redux based. A presentational `Toast` (no store) would belong in the library; the store stays here. | A store-free `Toast` + `ToastRegion`. |
| `components/domain/QidInput.tsx`, `ContactPhoneInput.tsx` | Qatar-specific ID and phone behaviour (QID rules, +974). | A neutral masked-number input; the QID rules stay here. |
| `lib/router.ts`, `routerHooks.ts`, `routerLinks.tsx` | The application's Next.js navigation layer. Not a design-system concern; the library receives its link through `LinkProvider`. | Nothing - stays in the application. |

Also: `Select` in `dxp-ui` discards its `placeholder` prop, so the Check RFS "Area" dropdown cannot show a watermark. Needed: an opt-in `watermark` on `Select`, like `Input`'s.

Also: the Check RFS result verdicts (the supplied layout) call for four glyphs `dxp-ui` does not have - an infinity (RFS Unlimited), a house with a signal (FWA Indoor & Outdoor), a building with a clock (Building Is RFA) and a magnifier with a cross (Not Found). The page uses the nearest existing icons (layers, installation wifi, building, search) until they are added to the library.

Also: `dxp-ui`'s `.toggle-group` (OptionToggle) is full width with equal segments, while its filter tabs (`.tab-strip-filter`) are as wide as their tabs. The application overrides it to content width and a compact 36px height (14px text) in `src/app-components.css` (`.toggle-group`, `.toggle-option`); the library's own default should become that, and the override can then go.

Also: `dxp-ui`'s `DataTable` column `header` is typed as a string, so a leading selection column cannot officially carry a Select All checkbox in its header cell. The Tickets dashboard passes the checkbox as the header of its (non-sortable) selection column with a type cast, which works only because the table renders a non-sortable header as given. Needed: a `header` typed as a node (with an accessible name), or a built-in row-selection option.

Also: `dxp-ui`'s `Pagination` has no slot for a summary at the row's middle or left, so the Tickets dashboard lays its "N tickets" count over the middle of the bar with `.pager-count` in `src/app-components.css`. Needed: an optional `summary` node on `Pagination` (the row stays "Page a of b" / summary / pager), after which the overlay can go.

Also: the Tickets dashboard's view switch wants a table glyph (a grid of rows and columns) that `dxp-ui` does not have; the Full View option uses the three-line menu icon until it is added.

Also: the Tickets dashboard's Date filter (`modules/trouble-ticketing-complaints/screens/DatePeriodMenu.tsx`, `dateMenuModel.ts`) is a tray whose options each open a panel directly below them (a day or range calendar, a week list, a month list, a year list). `dxp-ui` has no popover and no standalone calendar (the `DateInput` calendar is inside the field). Needed: a `Popover` anchored to its trigger and a `Calendar` (single, week and range selection).

Also: `dxp-ui`'s `DataTable` with `fixedLayout` has no minimum width, so on a phone or tablet its percentage columns shrink until cell text (order numbers, names) runs into the next column. My Orders and the Approval Queue work around it in the app (`.orders-table .data-table { min-width: var(--size-orders-table-min-w) }`, so the table scrolls inside DataTable's own `overflow-x-auto` wrapper). Needed: a `minWidth` option (or a default minimum for `fixedLayout`), after which the app rule can go.

## Removable filter chip

The library's `.chip` class has no component with a remove button. The Tickets dashboard (`TicketsDashboard.tsx`) shows its active filters as chips built from `.chip` + `IconButton` (CLOSE) with the app classes `.filter-chips` / `.filter-chip`. Move it to a library `FilterChip` (label, `onRemove`, accessible remove name) when one exists.


`ChoiceCards` also requires an `icon` on every card and always shows its `legend`. The probing answers and the guided-action outcomes are text-only: the application hides the icon tile with `.choice-text`, and the guided actions' legend (the step title above names them) with `.choice-no-legend`. The library should make `icon` optional and take a `hideLegend` (visually hidden, still the group's name) prop.

Also: the guided-action Check button (Troubleshoot Issue and Customer 360's "How can we help today?") is specified with a "search a list" glyph - three horizontal lines of decreasing length at the left and a magnifier at the right - that `dxp-ui` does not have. The button uses the library's plain magnifier (`SEARCH`) until the glyph is added to `assets/icons`.

Also: the guided-conversation composer's send button wants a paper-plane glyph (as in a chat app) that `dxp-ui` does not have; it uses the library's right arrow (`ARROW_RIGHT`) until one is added to `assets/icons`.

## Icon menu name

`dxp-ui`'s vertical `Tabs` with `rail` always names its `<nav>` "Customer sections" and ignores the `label` prop, and remembers open / collapsed under one key for the whole application. The Ticket Details page uses it too, so a screen reader hears "Customer sections" there, and collapsing one menu collapses the other. Needed: use `label` for the name, and an optional storage key.
