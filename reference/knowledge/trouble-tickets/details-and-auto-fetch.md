# Ticket details view, preview applicability and auto-fetch rules

Generated from `Ticket Type Categorization_DRAFT.xlsx`. Do not edit.

## Details visible when starting a ticket-type journey (sheet `Ticket Type vs Details View`)

### Network Related | Mobile Complaints (row 2)

```
1. MSISDN
2. Account Number
3. Plan Name
4. Billing Profile
5. Surepay Balance (Data, SMS, Voice, Text, QR Balance)
6. Bill Limit 
7. Credit Limit 
8. Asset Barring including OG/IC Bar (Y/N)
9. Network Barring (Y/N)
10. Open Order (Y/N)
11. In Progress Ticket (Y/N)
12. SIM State
```

Ticket description (auto-stamp), source cell: `=C2` (a formula in the workbook)

### Network Related | Fixed/5G Complaints (row 3)

```
1. Open Order
2. Open Order Type (PYN, FNP, Home Move, Plan Change, Device Replacement, Add-ons, Subscription)
3. Barring Status (OG/IC Bar)
4. Plan Name
5. Plan Benefits (Surepay Balance)
6. Device Type
7. Device Serial Number
8. Spend Limit
9. Bell Notification
10. Mesh Count
11. Installation Remarks
12. Previous Fixed Tickets (Last 3 Months)
13. STB Count
14. FUP (applicable to 5G/FWA)
15. Throttling (applicable to 5G/FWA)
16. 5G Site Lock (applicable to 5G/FWA)
```

Ticket description (auto-stamp), source cell: `MSISDN:
Notification No:
Primary Contact No:
Plan Name:
Count of Mesh:
ONT Type:
ONT S/N:
CPE S/N:
STB S/N:
Address: Z/S/B
Kahramaa/Vodafone ID: 
Open Orders: Yes / No [If yes Home Move / Modification / IPTV Add on, etc.]
Barring Status:
FUP Status: [Applicable for 5G]
Surepay last bucket used: [Applicable for 5G]
Spend limt:
Installation Date:
Installation Remarks:
Previous Tickets: [Last 3Months]
Bell Notification/5G site lock/Throttling:`

### Service Related | Mobile Complaints (row 4)

```
1. MSISDN
2. Account Number
3. Plan Name
4. Billing Profile
5. Surepay Balance (Data, SMS, Voice, Text, QR Balance)
6. Bill Limit 
7. Credit Limit 
8. Asset Barring including OG/IC Bar (Y/N)
9. Network Barring (Y/N)
10. Open Order (Y/N)
11. In Progress Ticket (Y/N)
12. Recent OOB Charge Type & Amount & Date
13. SIM State
14. Last Recharge Date
15. Last Recharge Amount
```

Ticket description (auto-stamp), source cell: `=C4` (a formula in the workbook)

### Service Related | Fixed/5G Complaints (row 5)

```
1. Open Order
2. Open Order Type (PYN, FNP, Home Move, Plan Change, Device Replacement, Add-ons, Subscription)
3. Barring Status (OG/IC Bar)
4. Plan Name
5. Plan Benefits (Surepay Balance)
6. Device Type
7. Device Serial Number
8. Spend Limit
9. Bell Notification
10. Mesh Count
11. Installation Remarks
12. Previous Fixed Tickets (Last 3 Months)
13. STB Count
14. FUP (applicable to 5G/FWA)
15. Throttling (applicable to 5G/FWA)
16. 5G Site Lock (applicable to 5G/FWA)
```

Ticket description (auto-stamp), source cell: `Default information to be available in each ticket.

•	MSISDN:
•	Notification No:
•	Primary Contact No:
•	Plan Name:
•	Count of Mesh
•	ONT Type:
•	ONT S/N:
•	CPE S/N:
•	STB S/N:
•	Address: Z/S/B
•	Electricity No / Vodafone ID: 
•	Open Orders: Yes / No [If yes Home Move / Modification / IPTV Add on, etc.]
•	Barring Status:
•	FUP Status: [Applicable for 5G]
•	Surepay last bucket used: [Applicable for 5G]
•	Spendlimt:
•	Installation Date:
•	Installation Remarks:
•	Previous Tickets: [Last 3Months]
•	Bell Notification /  5G site lock / Throttling`

### Digital & eShop Related | Mobile Complaints (row 6)

```
1. MSISDN
2. Account Number
3. Plan Name
4. Billing Profile
5. Surepay Balance (Data, SMS, Voice, Text, QR Balance)
6. Asset Barring including OG/IC Bar (Y/N)
7. Network Barring (Y/N)
8. ODS Sync Status (Y/N)
9. SIM State
10. App Version
11. Device Version
12. Last/Recent Login Date & Time
```

Ticket description (auto-stamp), source cell: `=C6` (a formula in the workbook)

### Billing & Payment Related | Mobile/Fixed/5G Complaints (row 7)

```
1. MSISDN
2. Account Number
3. Plan Name
4. Billing Profile
5. Surepay Balance (Data, SMS, Voice, Text, QR Balance)
6. Bill Limit 
7. Credit Limit 
8. In Progress Ticket (Y/N)
9. Recent Payment amount & date
10. Recent OOB Charge Type & Amount & Date
11. Advance Credit Taken
12. SIM State
13. Last Recharge Date
14. Last Recharge Amount
```

Ticket description (auto-stamp), source cell: `=C7` (a formula in the workbook)

### Requests | Mobile Requests (row 8)

```
1. MSISDN
2. Account Number
3. Billing Profile
4. Recent OOB Charge Type, Amount & Date
5. Recent Payment Amount & Date
6. Campaign Language
7. Balance Language
8. Preferred Language
```

Ticket description (auto-stamp), source cell: `=C8` (a formula in the workbook)

### Requests | Fixed/5G Request (row 9)

```
1. MSISDN
2. Plan Name
3. Account
4. Installation Remarks
5. Previous Tickets (Last 3 Months)
```

Ticket description (auto-stamp), source cell: `=C9` (a formula in the workbook)

### Requests | Any (row 10)

```
1. MSISDN
2. Plan Name
3. Account
4. QID
5. Blacklist Overdue Amount
6. Blacklist Account Number
7. Reason for Blacklist
8. Credit Limit
9. Nationality
10. Total Outstanding Amount
11. Asset Barring including OG/IC Bar (Y/N)
12. VAS Charges (Last 3 Months)
13. Last/Recent Payment amount & date
14. Total Number of Connections Prepaid + Postpaid
```

Ticket description (auto-stamp), source cell: `=C10` (a formula in the workbook)

### Account & Order Related | Mobile Complaints (row 11)

```
1. MSISDN
2. Account Number
3. Plan Name
4. Billing Profile
5. Surepay Balance (Data, SMS, Voice, Text, QR Balance)
6. Bill Limit 
7. Credit Limt 
8. In Progress Ticket (Y/N)
9. SIM State
10. Recent Order
11. Recent Order Type
12. Recent Order Created On
13. Recent Order Created By
```

Ticket description (auto-stamp), source cell: `=C11` (a formula in the workbook)

### Account & Order Related | Fixed/5G Complaints (row 12)

```
1. MSISDN
2. Account Number
3. Plan Name
4. Billing Profile
5. Surepay Balance (Data, SMS, Voice, Text, QR Balance)
6. Bill Limit 
7. Credit Limt 
8. In Progress Ticket (Y/N)
9. SIM State
10. Recent Order
11. Recent Order Type
12. Recent Order Created On
13. Recent Order Created By
```

Ticket description (auto-stamp), source cell: `=C12` (a formula in the workbook)

### Human Error | Any (row 13)

```
1. MSISDN
2. Account Number
3. Plan Name
4. Recent Order
5. Recent Order Type
6. Recent Order Created On
7. Recent Order Created By
```

Ticket description (auto-stamp), source cell: `=C13` (a formula in the workbook)

### Retention | Any (row 14)

```
1. MSISDN
2. Account Number
3. Plan Name
4. Billing Profile
5. Asset Barring including OG/IC Bar (Y/N)
6. Recent Payment amount & date
7. Recent OOB Charge Type & Amount & Date
8. Last Recharge Date & Amount
9. Lock-Ins Applied/Breaching
10. Applicable Penalties
```

Ticket description (auto-stamp), source cell: `=C14` (a formula in the workbook)

## Details field applicability (sheet `Ticket Type Preview Details`)

Source: Ticket Type vs Details View, column C | Y = applicable; N = not applicable

| Details field | TODAY | Network Related / Mobile Complaints | Network Related / Fixed/5G Complaints | Service Related / Mobile Complaints | Service Related / Fixed/5G Complaints | Digital & eShop Related / Mobile Complaints | Billing & Payment Related / Mobile/Fixed/5G Complaints | Requests / Mobile Requests | Requests / Fixed/5G Request | Requests / Any | Account & Order Related / Mobile Complaints | Account & Order Related / Fixed/5G Complaints | Human Error / Any | Retention / Any |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Account Number | From Account of Customer | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| Plan Name | Assets >> MSISDN >> Plan Name | Y | Y | Y | Y | Y | Y | N | Y | Y | Y | Y | Y | Y |
| MSISDN | BAU | Y | N | Y | N | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| Billing Profile | Assets >> MSISDN >> Billing Profile | Y | N | Y | N | Y | Y | Y | N | N | Y | Y | N | Y |
| Surepay Balance (Data, SMS, Voice, Text, QR Balance) | MSISDN >> Surepay Balance | Y | Y | Y | Y | Y | Y | N | N | N | Y | Y | N | N |
| Asset Barring including OG/IC Bar (Y/N) | MSISDN >> Assets >> OG Bar or IC Bar (MSISDN Status (Suspened)) | Y | Y | Y | Y | Y | N | N | N | Y | N | N | N | Y |
| Credit Limit | Account >> Credt Limit | Y | N | Y | N | N | Y | N | N | Y | Y | Y | N | N |
| SIM State | MSISDN >> Surepay Balance >> SIM State | Y | N | Y | N | Y | Y | N | N | N | Y | Y | N | N |
| Bill Limit | MSISDN >> Account View >> Bill Limit tab | Y | N | Y | N | N | Y | N | N | N | Y | Y | N | N |
| In Progress Ticket (Y/N) | MSISDN or Account >> Trouble Ticket >> In Progress Ticket Status | Y | N | Y | N | N | Y | N | N | N | Y | Y | N | N |
| Open Order | Account or MSISDN >> Order History >> In Progress Order Status | Y | Y | Y | Y | N | N | N | N | N | N | N | N | N |
| Recent OOB Charge Type & Amount & Date | Postpaid : Assets >> MSISDN >> Billing Profile >> Unbilled Usage >> Airtime Usage >> Charge Amount, Date, Event Type<br>Prepaid: Assets >> MSISDN >> Billing Profile >> CDR Logs >> Charge amount, Date, Event Type | N | N | Y | N | N | Y | Y | N | N | N | N | N | Y |
| Recent Payment amount & date | Account or MSISDN >> Payments >> Amount & Date | N | N | N | N | N | Y | Y | N | Y | N | N | N | Y |
| Installation Remarks | TBC | N | Y | N | Y | N | N | N | Y | N | N | N | N | N |
| Last Recharge Date & Amount | MSISDN >> Surepay Balance >> SIM Details >> Last Recharge Amount & Date | N | N | Y | N | N | Y | N | N | N | N | N | N | Y |
| Network Barring (Y/N) | Assets >> MSISDN >> Billing Profile >> Network View >> Barrings | Y | N | Y | N | Y | N | N | N | N | N | N | N | N |
| Previous Fixed Tickets (Last 3 Months) | MSISDN or Account >> Trouble Ticket >> Ticket Type (Category) - Fixed_QA | N | Y | N | Y | N | N | N | Y | N | N | N | N | N |
| Recent Order | Account or MSISDN >> Order History >> Latest Order | N | N | N | N | N | N | N | N | N | Y | Y | Y | N |
| Recent Order Created By | Account or MSISDN >> Order History >> Latest Order >> Created By | N | N | N | N | N | N | N | N | N | Y | Y | Y | N |
| Recent Order Created On | Account or MSISDN >> Order History >> Latest Order >> Created On | N | N | N | N | N | N | N | N | N | Y | Y | Y | N |
| Recent Order Type | Account or MSISDN >> Order History >> Latest Order >> Order Type or Sub Type | N | N | N | N | N | N | N | N | N | Y | Y | Y | N |
| 5G Site Lock (applicable to 5G/FWA) | TBC | N | Y | N | Y | N | N | N | N | N | N | N | N | N |
| Bell Notification | MSISDN >> Customer 360 View | N | Y | N | Y | N | N | N | N | N | N | N | N | N |
| Device Serial Number | TBC | N | Y | N | Y | N | N | N | N | N | N | N | N | N |
| Device Type | TBC | N | Y | N | Y | N | N | N | N | N | N | N | N | N |
| FUP & Throttling  (applicable to 5G/FWA.Mobile) | MSISDN >> Surepay Balance >> Bucket Value and Bucket Type | N | Y | N | Y | N | N | N | N | N | N | N | N | N |
| Mesh Count | TBC | N | Y | N | Y | N | N | N | N | N | N | N | N | N |
| Open Order Type (PYN, FNP, Home Move, Plan Change, Device Replacement, Add-ons, Subscription) | Account or MSISDN >> Order History >> In Progress Order Status >> Order Type & Sub Type | N | Y | N | Y | N | N | N | N | N | N | N | N | N |
| Spend Limit | MSISDN >> Account View >> Installed Assets >> Spend Limit Line Item | N | Y | N | Y | N | N | N | N | N | N | N | N | N |
| STB Count | TBC | N | Y | N | Y | N | N | N | N | N | N | N | N | N |
| Advance Credit Taken | MSISDN >> Surepay Balance >> SIM Details >> Loan Taken | N | N | N | N | N | Y | N | N | N | N | N | N | N |
| App Version | New Requirement | N | N | N | N | Y | N | N | N | N | N | N | N | N |
| Applicable Penalties | New Requirement | N | N | N | N | N | N | N | N | N | N | N | N | Y |
| Balance Language | MSISDN >> Assets >> Voicemail | N | N | N | N | N | N | Y | N | N | N | N | N | N |
| Blacklist Account Number | New Requirement | N | N | N | N | N | N | N | N | Y | N | N | N | N |
| Blacklist Overdue Amount | New Requirement | N | N | N | N | N | N | N | N | Y | N | N | N | N |
| Campaign Language | Assets >> MSISDN >> Campaign history >> Language | N | N | N | N | N | N | Y | N | N | N | N | N | N |
| App - Device Version | New Requirement | N | N | N | N | Y | N | N | N | N | N | N | N | N |
| App Last/Recent Login Date & Time | New Requirement | N | N | N | N | Y | N | N | N | N | N | N | N | N |
| Lock-Ins Applied/Breaching | New Requirement | N | N | N | N | N | N | N | N | N | N | N | N | Y |
| Nationality | Account >> Contact >> Nationality | N | N | N | N | N | N | N | N | Y | N | N | N | N |
| ODS Sync Status (Y/N) | Account >> ODS Status>> MSISDN >> SYNC Details | N | N | N | N | Y | N | N | N | N | N | N | N | N |
| Preferred Language | Account >> Contact >> Preferred Language | N | N | N | N | N | N | Y | N | N | N | N | N | N |
| Previous Mobile Tickets (Last 3 Months) | MSISDN or Account >> Trouble Ticket >> Ticket Type (Category) - Complaints | N | N | N | N | N | N | N | Y | N | N | N | N | N |
| QID Number | Account >> Contact >> ID Number | N | N | N | N | N | N | N | N | Y | N | N | N | N |
| Reason for Blacklist | Blacklist View >> Query | N | N | N | N | N | N | N | N | Y | N | N | N | N |
| Total Number of Connections Prepaid + Postpaid | New Requirement | N | N | N | N | N | N | N | N | Y | N | N | N | N |
| Total Outstanding Amount | Assets >> Billing Profile >> Total Outstanding amount | N | N | N | N | N | N | N | N | Y | N | N | N | N |
| VAS Charges (Last 3 Months) | Postpaid : Assets >> MSISDN >> Billing Profile >> Unbilled Usage >> VAS Charges >> Charge Amount, Date, Event Type<br>Prepaid: Assets >> MSISDN >> Billing Profile >> CDR Logs >> Charge amount, Date, Event Type | N | N | N | N | N | N | N | N | Y | N | N | N | N |

## Fixed / 5G details by summary (sheet `Sheet1`, hidden)

| Ticket Type | Service Type | Summary | Sub Area | Fiber | 5G |
|---|---|---|---|---|---|
| Network Related | Fixed/5G Complaints | 3rd Party Application Support | 3rd Party Application Support | Installation Remarks, Previous Tickets [Last 3 Months] | Installation Remarks, Previous Tickets [Last 3 Months] |
| Network Related | Fixed/5G Complaints | Broadband - Speed Issues | Broadband - Speed Issues | Open Orders (PYN, Plan Upgrade), Plan Details & Speed, Bell Notification, Device Type & Serial Numbers, Mesh Count, Installation Remarks, Previous Tickets [Last 3 Months] | Open Orders (Plan Upgrade), FUP, Throttling, 5G Site Lock, Bell Notification, Plan Details, Device Type & Serial Numbers, Mesh Count, Installation Remarks, Previous Tickets [Last 3 Months] |
| Network Related | Fixed/5G Complaints | Broadband - Internet Fluctuates | Broadband - Internet Fluctuates | Open Orders (PYN, Plan Upgrade), Plan Details, Device Type & Serial Numbers, Mesh Count, Bell Notification, Installation Remarks, Previous Tickets [Last 3 Months] | Open Orders (Plan Upgrade), FUP, Plan Details, Device Type & Serial Numbers, Mesh Count, Bell Notification, 5G Site Lock, Installation Remarks, Previous Tickets [Last 3 Months] |
| Network Related | Fixed/5G Complaints | Broadband - Internet Not Working | Broadband - Internet Not Working | Open Orders (FNP, PYN, Home Move, Plan Change, Device Replacement), Barring/Suspended Status, Plan Details, Device Type & Serial Numbers, Mesh Count, Bell Notification, Previous Tickets [Last 3 Months] | Open Orders (PYN, Plan Change, Device Replacement), Barring/Suspended Status, Plan Details, Device Type & Serial Numbers, Mesh Count, Bell Notification, Previous Tickets [Last 3 Months] |
| Requests | Fixed/5G Request | CPE Relocation | CPE Relocation | Installation Remarks, Previous Tickets [Last 3 Months] | Installation Remarks, Previous Tickets [Last 3 Months] |
| Requests | Fixed/5G Request | Equipment Replacement/Damaged | Equipment Replacement/Damaged | Installation Remarks, Previous Tickets [Last 3 Months] | Installation Remarks, Previous Tickets [Last 3 Months] |
| Network Related | Fixed/5G Complaints | Fixed Product Issue | Fixed Product Issue | N/A - No tickets to be raised (for Fixed Back Office Only) | N/A - No tickets to be raised (for Fixed Back Office Only) |
| Network Related | Fixed/5G Complaints | Intermittent Disconnection | Intermittent Disconnection | Open Orders (PYN, Plan Upgrade), Plan Details & Speed, Bell Notification, Device Type & Serial Numbers, Mesh Count, Installation Remarks, Previous Tickets [Last 3 Months] | Open Orders (Plan Upgrade), FUP, Plan Details, Device Type & Serial Numbers, Mesh Count, Bell Notification, 5G Site Lock, Installation Remarks, Previous Tickets [Last 3 Months] |
| Network Related | Fixed/5G Complaints | IPTV - No Signal | IPTV - No Signal | Open Orders (PYN, Plan Upgrade, Add-ons, Subscription), Plan Details, STB Count, Device Type & Serial Numbers, Spend Limit, Bell Notification, Previous Tickets [Last 3 Months] | N/A |
| Network Related | Fixed/5G Complaints | IPTV - Screen Flickering | IPTV - Screen Flickering | Open Orders (PYN, Plan Upgrade, Add-ons, Subscription), Plan Details, STB Count, Device Type & Serial Numbers, Spend Limit, Bell Notification, Previous Tickets [Last 3 Months] | N/A |
| Requests | Fixed/5G Request | Mesh Installation | Mesh Installation | Installation Remarks, Previous Tickets [Last 3 Months] | Installation Remarks, Previous Tickets [Last 3 Months] |
| Requests | Fixed/5G Request | Reset Password | Reset Password | Installation Remarks, Previous Tickets [Last 3 Months] | Installation Remarks, Previous Tickets [Last 3 Months] |
| Network Related | Fixed/5G Complaints | Voice Calling Issue | Voice Calling Issue | Open Orders (PYN, FNP, Home Move, Plan Change, Device Replacement), Barring/Suspended Status, Plan Details, Device Type & Serial Numbers, SurePay Buckets, Spend Limit, Bell Notification | Open Orders (Plan Change, Device Replacement), Barring/Suspended Status, Plan Details, Device Type & Serial Numbers, SurePay Buckets, Spend Limit |
| Network Related | Fixed/5G Complaints | Wi-Fi Coverage | Wi-Fi Coverage | Mesh Count, Installation Remarks, Previous Tickets [Last 3 Months] | Mesh Count, Installation Remarks, Previous Tickets [Last 3 Months]  |

## MSISDN Ticket Details — Auto-Fetch Requirements

Business view of the rules used to show relevant customer details when an agent starts a ticket journey

### 1. Requirement Statement

When an agent selects a Query Type for an MSISDN, the backend shall automatically identify the applicable Service Type. The system shall then resolve the Query Type + Service Type combination, retrieve only the relevant fields configured for that combination, and display the information together in a single agent view without requiring manual navigation across systems.

### 2. End-to-End Process

- 1  Identify MSISDN: Customer context loaded
- 2  Select Query Type: Agent initiates journey
- 3  Auto-check Service Type: Backend validates product/service
- 4  Match Combination: Exact rule is selected
- 5  Fetch Relevant Details: Only applicable fields are retrieved
- 6  Show One Agent View: Results shown together

### 3. Functional Requirements

| Req ID | Requirement | System Rule | Expected Agent Experience | Priority | Acceptance Criterion |
|---|---|---|---|---|---|
| FR-01 | Journey trigger | Trigger processing when the agent selects a Query Type against an MSISDN. | No separate lookup action is required. | Must | Selection starts the backend check automatically. |
| FR-02 | Service Type identification | Derive the Service Type from the MSISDN/product held in backend systems. | Service Type is pre-validated and not manually guessed. | Must | Correct Mobile, Fixed, 5G or request context is returned. |
| FR-03 | Combination matching | Use Query Type + Service Type as the exact applicability key. | Agent receives information relevant to the selected journey. | Must | One configured combination is resolved. |
| FR-04 | Relevant-field retrieval | Fetch fields marked Y for the resolved combination; do not fetch fields marked N. | The view remains focused and avoids unnecessary details. | Must | Displayed field set matches the configuration matrix. |
| FR-05 | Single-view presentation | Display all returned field labels and values in one consolidated panel. | Agent can review context without switching screens. | Must | All configured fields are visible in one view. |
| FR-06 | No-match handling | If no valid combination is found, show a clear controlled message and no unrelated data. | Agent understands why details are unavailable. | Must | No-match scenario returns an actionable message. |
| FR-07 | Data freshness | Retrieve the latest available backend values at journey start or refresh. | Agent works with current customer context. | Should | Refresh returns the latest source values. |
| FR-08 | Auditability | Log MSISDN reference, Query Type, detected Service Type, timestamp and retrieval status. | Operational teams can trace failures and usage. | Should | Transaction can be traced in backend logs. |

### 4. Query Type + Service Type Field Rules

| Rule ID | Query Type | Service Type | Backend Match Key | Field Count | Relevant Details Auto-Fetched |
|---|---|---|---|---|---|
| MAP-01 | Network Related | Mobile Complaints | Network Related \| Mobile Complaints | 12 | Account Number<br>Asset Barring including OG/IC Bar (Y/N)<br>Bill Limit<br>Billing Profile<br>Credit Limit<br>In Progress Ticket (Y/N)<br>MSISDN<br>Network Barring (Y/N)<br>Open Order (Y/N)<br>Plan Name<br>SIM State<br>Surepay Balance (Data, SMS, Voice, Text, QR Balance) |
| MAP-02 | Network Related | Fixed/5G Complaints | Network Related \| Fixed/5G Complaints | 16 | 5G Site Lock (applicable to 5G/FWA)<br>Barring Status (OG/IC Bar)<br>Bell Notification<br>Device Serial Number<br>Device Type<br>FUP (applicable to 5G/FWA)<br>Installation Remarks<br>Mesh Count<br>Open Order<br>Open Order Type (PYN, FNP, Home Move, Plan Change, Device Replacement, Add-ons, Subscription)<br>Plan Benefits (Surepay Balance)<br>Plan Name<br>Previous Fixed Tickets (Last 3 Months)<br>Spend Limit<br>STB Count<br>Throttling (applicable to 5G/FWA) |
| MAP-03 | Service Related | Mobile Complaints | Service Related \| Mobile Complaints | 15 | Account Number<br>Asset Barring including OG/IC Bar (Y/N)<br>Bill Limit<br>Billing Profile<br>Credit Limit<br>In Progress Ticket (Y/N)<br>Last Recharge Amount<br>Last Recharge Date<br>MSISDN<br>Network Barring (Y/N)<br>Open Order (Y/N)<br>Plan Name<br>Recent OOB Charge Type & Amount & Date<br>SIM State<br>Surepay Balance (Data, SMS, Voice, Text, QR Balance) |
| MAP-04 | Service Related | Fixed/5G Complaints | Service Related \| Fixed/5G Complaints | 16 | 5G Site Lock (applicable to 5G/FWA)<br>Barring Status (OG/IC Bar)<br>Bell Notification<br>Device Serial Number<br>Device Type<br>FUP (applicable to 5G/FWA)<br>Installation Remarks<br>Mesh Count<br>Open Order<br>Open Order Type (PYN, FNP, Home Move, Plan Change, Device Replacement, Add-ons, Subscription)<br>Plan Benefits (Surepay Balance)<br>Plan Name<br>Previous Fixed Tickets (Last 3 Months)<br>Spend Limit<br>STB Count<br>Throttling (applicable to 5G/FWA) |
| MAP-05 | Digital & eShop Related | Mobile Complaints | Digital & eShop Related \| Mobile Complaints | 12 | Account Number<br>App Version<br>Asset Barring including OG/IC Bar (Y/N)<br>Billing Profile<br>Device Version<br>Last/Recent Login Date & Time<br>MSISDN<br>Network Barring (Y/N)<br>ODS Sync Status (Y/N)<br>Plan Name<br>SIM State<br>Surepay Balance (Data, SMS, Voice, Text, QR Balance) |
| MAP-06 | Billing & Payment Related | Mobile/Fixed/5G Complaints | Billing & Payment Related \| Mobile/Fixed/5G Complaints | 14 | Account Number<br>Advance Credit Taken<br>Bill Limit<br>Billing Profile<br>Credit Limit<br>In Progress Ticket (Y/N)<br>Last Recharge Amount<br>Last Recharge Date<br>MSISDN<br>Plan Name<br>Recent OOB Charge Type & Amount & Date<br>Recent Payment amount & date<br>SIM State<br>Surepay Balance (Data, SMS, Voice, Text, QR Balance) |
| MAP-07 | Requests | Mobile Requests | Requests \| Mobile Requests | 8 | Account Number<br>Balance Language<br>Billing Profile<br>Campaign Language<br>MSISDN<br>Preferred Language<br>Recent OOB Charge Type, Amount & Date<br>Recent Payment amount & date |
| MAP-08 | Requests | Fixed/5G Request | Requests \| Fixed/5G Request | 5 | Account<br>Installation Remarks<br>MSISDN<br>Plan Name<br>Previous Tickets (Last 3 Months) |
| MAP-09 | Requests | Any | Requests \| Any | 14 | Account<br>Asset Barring including OG/IC Bar (Y/N)<br>Blacklist Account Number<br>Blacklist Overdue Amount<br>Credit Limit<br>Last/Recent Payment amount & date<br>MSISDN<br>Nationality<br>Plan Name<br>QID<br>Reason for Blacklist<br>Total Number of Connections Prepaid + Postpaid<br>Total Outstanding Amount<br>VAS Charges (Last 3 Months) |
| MAP-10 | Account & Order Related | Mobile Complaints | Account & Order Related \| Mobile Complaints | 13 | Account Number<br>Bill Limit<br>Billing Profile<br>Credit Limit<br>In Progress Ticket (Y/N)<br>MSISDN<br>Plan Name<br>Recent Order<br>Recent Order Created By<br>Recent Order Created On<br>Recent Order Type<br>SIM State<br>Surepay Balance (Data, SMS, Voice, Text, QR Balance) |
| MAP-11 | Account & Order Related | Fixed/5G Complaints | Account & Order Related \| Fixed/5G Complaints | 13 | Account Number<br>Bill Limit<br>Billing Profile<br>Credit Limit<br>In Progress Ticket (Y/N)<br>MSISDN<br>Plan Name<br>Recent Order<br>Recent Order Created By<br>Recent Order Created On<br>Recent Order Type<br>SIM State<br>Surepay Balance (Data, SMS, Voice, Text, QR Balance) |
| MAP-12 | Human Error | Any | Human Error \| Any | 7 | Account Number<br>MSISDN<br>Plan Name<br>Recent Order<br>Recent Order Created By<br>Recent Order Created On<br>Recent Order Type |
| MAP-13 | Retention | Any | Retention \| Any | 10 | Account Number<br>Applicable Penalties<br>Asset Barring including OG/IC Bar (Y/N)<br>Billing Profile<br>Last Recharge Date & Amount<br>Lock-Ins Applied/Breaching<br>MSISDN<br>Plan Name<br>Recent OOB Charge Type & Amount & Date<br>Recent Payment amount & date |

### 5. Majority-Applicable Fields

- Baseline candidates (applicable to more than half of combinations): Account Number, Billing Profile, MSISDN, Plan Name
- Note: Majority applicability is an analysis indicator only. The exact Query Type + Service Type rule remains the controlling requirement for which fields are displayed.
