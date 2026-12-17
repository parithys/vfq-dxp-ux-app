# Trouble Ticket Guide Data

Source: `Trouble Ticket Guide Data.xlsx`, worksheet `Sheet1`.

This is a full transcription of 404 spreadsheet data rows. Original row numbers are preserved. Blank cells are marked `Not specified`.

## Fields

- Ticket Type
- General notes
- Issue
- Sub-Issue
- Notes
- Source
- TT Category
- Area
- Sub-Area
- TT Template

---

## Row 2: Account Management | Others | SMS Notification

### Ticket Type

Account Management

### General notes

N/A

### Issue

Others

### Sub-Issue

SMS Notification

### Notes

Notes  
System Check  
1. Check customer's current notification number  
2. Check for any barring in network view  
Probing  
1. Verify the MSISDN which should receive all notification SMS in account level.Notes  
Troubleshooting Steps  
1. If the current notification MSISDN is incorrect, Click here to check  
2. Update notification MSISDN with the correct MSISDN and save it on Siebel.  
3. If same issue persists after updating, please raise a trouble ticket.

### Source

System

### TT Category

Complaints

### Area

SMS

### Sub-Area

SMS - General

### TT Template

Issue: Cannot Receive Notification SMS  
MSISDN :  
Account Number :  
Plan:  
Current Notification MSISDN :  
Requested Notification MSISDN :  
Is the correct Notification MSISDN is updated in Siebel ( Yes/ No ) :  
Try to add the notification MSISDN in Siebel and press CTRL+S once:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 3: Account Management | Others | Missing Promotional Item

### Ticket Type

Account Management

### General notes

N/A

### Issue

Others

### Sub-Issue

Missing Promotional Item

### Notes

Notes  
System Checks  
1. Verify any modification on the plan customer has requested previously.  
2. Check for any plan change or disconnection request/order made or not.  
3. Check if there is any TON request  
4. Check if the requested modification was raised correctly.  
  
Probing  
1. Ask the customer about the name of the missing item.  
2. Ask activation date of the item  
  
If order is correctly raised but the promotional line item is still missing, please raise a trouble ticket.

### Source

System

### TT Category

Complaints

### Area

Failed Requests

### Sub-Area

Promotional Line Items

### TT Template

Issue: Missing Promotional Line Item  
MSISDN :  
Plan:  
Account Number :  
Alt Contact #:  
Order number (Modification Request):  
Order Status:  
Order Date :  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 4: Account Management | Others | Billing Profile Update

### Ticket Type

Account Management

### General notes

N/A

### Issue

Others

### Sub-Issue

Billing Profile Update

### Notes

Notes  
System Check  
1. Check the type of billing profile   
2. Check the current billing profile which is attached  
Probing  
1. Verify which billing profile should the MSISDN attach to.  
2. Verify any error message upon updating.Steps to Update Billing Profile  
1. Query MSISDN.  
2. Highlight Promotional Line Item then click Modify.  
3. On the order page, make sure that the correct billing profile is attached in the account.  
4. Update the billing profiles link to each of the line items and make sure they have the same billing profile name.  
5. If it does not work, please raise a TT.

### Source

System

### TT Category

Complaints

### Area

Billing

### Sub-Area

Billing Profile

### TT Template

Issue: Cannot update Billing Profile (MSISDN is linked to multiple Billing Profile/Incorrect Billing Profile)  
MSISDN :  
Account Number :  
Plan :  
Billing Profile name currently linked to the MSISDN :  
Billing Profile name MSISDN should be linked to:  
Are all line items linked to the incorrect billing profile (Yes/No)?:  
If no, which line item:  
Any recent order raised that triggers the incorrect linking of BP (Yes/No)?:  
If yes, please provide details:  
Error message:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 5: Account Management | Others | Contact Details Update

### Ticket Type

Account Management

### General notes

N/A

### Issue

Others

### Sub-Issue

Contact Details Update

### Notes

Notes  
System Checks  
1. Verify all current contact details are correct.  
  
Probing  
1. Verify all details are updated or not in contact portal after doing verification  
2. Ask customer what type of changes he wants to make like Notification number, email etc.Troubleshooting Steps  
1. Check the error message upon updating.  
2. Make sure that all required information (*) are filled in.  
3. Check if there are other accounts in Siebel with the same ID.  
4. If everything has been checked but same issue, please raise a TT.

### Source

System

### TT Category

Requests

### Area

Account Management

### Sub-Area

Contact Details Update

### TT Template

Issue: Cannot update Contact Information  
MSISDN :  
Plan:  
Account Number :  
Information needs to be added ( Address , Segmentation ) :  
( Please mention the info you want to add i.e. : email, Address .. etc. )  
Error Message :  
Is there is any account in Siebel with the same ID :  
Are the Info you need to add is correct ( Yes/ No ) :  
Note : After you add the required info you need to press once in CTRL+S.  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 6: Account Management | Others | Internet Settings

### Ticket Type

Account Management

### General notes

N/A

### Issue

Others

### Sub-Issue

Internet Settings

### Notes

Notes  
Before proceeding further ask the customer which device they using  
Troubleshooting Steps  
1. Verify that customer sends 'internet' to 802.  
NOTE: Messages to 802 are Free  
2. Read the error message upon subscribing for the Internet Settings as it will provide the exact reason for the error. Next steps should be done based on the content of error message.  
3. If it does not work, advise customer to try *100# and select “My Settings” option to request the internet settings.  
4. For android phones, internet settings have to be configured manually.Notes  
Press Settings.  
Press Mobile  
Press Mobile Data Network.  
Enter APN: web.vodafone.com.qa  
Press "APN" below "MOBILE DATA".  
Key in web.vodafone.com.qa  
Save settings  
Press Mobile.  
Press Settings.  
Return to the home screen  
Press the Home key to return to the home screen.  
NOTE: If sky walker is available, you may use sky walker to send the internet settings.  
5. Try another handset if possible.  
6. If all else fails, please raise a trouble ticket.

### Source

System

### TT Category

Requests

### Area

Account Management

### Sub-Area

Internet Settings

### TT Template

Issue: Cannot activate Internet Settings  
MSISDN :  
Account Number :  
Plan:  
Error Message:  
Handset Model:  
2nd Handset Model:  
Did the customer try another handset (Yes/No)?:  
Did the customer send 'internet' to 802 (Yes/No)?:  
Mode of activating internet settings (SMS, USSD, Skywalker or Manual):  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 7: Account Management | Others | Mixed Asset

### Ticket Type

Account Management

### General notes

N/A

### Issue

Others

### Sub-Issue

Mixed Asset

### Notes

Notes  
System Checks  
1.Check for the recent order for plan change  
2.Check the date for plan change  
3. Check the status of the order whether it is failed, pending or opened  
4. Check if migration order was raised correctly.  
If order is incorrectly raised and was completed, please proceed to next step.  
5. Check the status of the order.  
If fulfillment status is failed, follow failed order troubleshooting.  
If fulfillment status is completed, please proceed to next step.  
6. Check which plan appears in installed assets.  
7. Then, cross check Real Time Balance if it is showing the same plan reflecting in installed assets.  
  
Probing  
1. Ask which plan customer migrated to.  
2. Ask when did the customer requested to change the plan.  
  
Please raise a trouble ticket IF:  
  
  a. Both old and new plans are reflecting in installed assets.  
  b. Plan reflected in RTB and installed assets DO NOT match.  
  
 Please confirm if the issue is one of the above and raise TT accordingly

### Source

System

### TT Category

Complaints

### Area

Failed Requests

### Sub-Area

Mixed Assets

### TT Template

Issue: Mixed Assets (Correct RTB - Wrong Assets)  
  
MSISDN:  
Plan:  
Account Number:  
Old Plan:  
New Plan:  
Wrong Assets:  
Correct Assets:  
Migration Order number:  
Order Status:  
Order Date:  
Alternate Contact number:  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 8: Account Management | Others | Mixed Asset

### Ticket Type

Account Management

### General notes

N/A

### Issue

Others

### Sub-Issue

Mixed Asset

### Notes

Notes  
System Checks  
1.Check for the recent order for plan change  
2.Check the date for plan change  
3. Check the status of the order whether it is failed, pending or opened  
4. Check if migration order was raised correctly.  
If order is incorrectly raised and was completed, please proceed to next step.  
5. Check the status of the order.  
If fulfillment status is failed, follow failed order troubleshooting.  
If fulfillment status is completed, please proceed to next step.  
6. Check which plan appears in installed assets.  
7. Then, cross check Real Time Balance if it is showing the same plan reflecting in installed assets.  
  
Probing  
1. Ask which plan customer migrated to.  
2. Ask when did the customer requested to change the plan.  
  
Please raise a trouble ticket IF:  
  
  a. Both old and new plans are reflecting in installed assets.  
  b. Plan reflected in RTB and installed assets DO NOT match.  
  
 Please confirm if the issue is one of the above and raise TT accordingly

### Source

System

### TT Category

Complaints

### Area

Failed Requests

### Sub-Area

Mixed Assets

### TT Template

Issue: Mixed Assets (Wrong RTB - Correct Assets)  
  
MSISDN:  
Plan:  
Account Number:  
Old Plan:  
New Plan:  
Wrong Balance:  
Correct Balance:  
Migration Order number:  
Order Status:  
Order Date:  
Alternate Contact number:  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 9: Account Management | Others | Pre-active Bar-Mobile Full

### Ticket Type

Account Management

### General notes

N/A

### Issue

Others

### Sub-Issue

Pre-active Bar-Mobile Full

### Notes

Notes  
System Checks  
  
1. Check in order history if the customer has activated the sim recently.  
2. Check whether the customer recharged his MSISDN with primary balance within 3 days of activation or not.  
3. Check if customer has made any usage(Calls, SMS, Data) from primary balanceNotes  
Probing  
1. Ask customer to recharge the number with primary balance.  
2, Ask customer to make usage from the primary balance. after first recharge or not.

### Source

Customer

### TT Category

Requests

### Area

Account Management

### Sub-Area

Bar or Unbar

### TT Template

Issue : Preactive Bar-Mobile Full Activated  
MSISDN :  
Account No :  
Plan :  
QID / Passport :  
Sim Serial Number :  
Sim Purchase Date :  
Sim Purchase Place / Store Address ( Mandatory ) :  
Alternate Number ( Mandatory ) :  
Comments :

---

## Row 10: Account Management | Language Change | Balance SMS Language

### Ticket Type

Account Management

### General notes

N/A

### Issue

Language Change

### Sub-Issue

Balance SMS Language

### Notes

Notes  
Balance SMS Language - Customer is not receiving balance related sms in their preferred language  
  
Campaign SMS Language - Customer is not receiving offer related sms sent via vodafone in their preferred language  
  
Medallia Survey language - Customer is not receiving TNPS sms in their preferred languageSystem Checks  
1. Check which SMS language customer receives currently in notification Language.  
  
Probing  
1. Is customer complaining about SMS language which sent from Vodafone?  
2. If customer confirmed its Vodafone SMS, then ask if its advertainment SMS or balance check SMS?   
3. If customer is unable to understand/read the SMS, then ask if customer receiving his balance SMS in right language?  
4. If  customer is receiving the balance SMS in correct language then then please check Campaign SMS Language  
5. If its Balance check, please ask customer to change it from *100# (Check Steps here)  
6. If customer confirmed, however still receiving in wrong language, please check from Open UI (steps here)  
7. If call above done, however customer still receiving SMS in wrong language, please Raise TT.

### Source

System

### TT Category

Requests

### Area

Account Management

### Sub-Area

Language Change

### TT Template

Issue: Balance SMS Language Change  
MSISDN:  
Plan:  
Account Number:  
Notification Language:  
Balance SMS language received by the customer:  
Balance SMS language customer wanted to receive:  
Last Date/Time customer received the correct balance SMS language:  
Date/Time issue started:  
Performed Basic troubleshooting (Yes/No)?:  
Preferred Time for Callback (MANDATORY) :  
Alternate Contact number :  
Comments (MANDATORY):

---

## Row 11: Account Management | Language Change | Campaign SMS Language

### Ticket Type

Account Management

### General notes

N/A

### Issue

Language Change

### Sub-Issue

Campaign SMS Language

### Notes

Notes  
System Checks  
1. Check which SMS language customer receives currently.  
2. Check when was the last time he was able to receive the correct SMS language.  
3. Check when did the customer start receiving incorrect SMS language.  
  
Probing  
1 Ask when did the customer start receiving incorrect SMS language.  
2. Ask which SMS language customer wants to receive.

### Source

System

### TT Category

Requests

### Area

Account Management

### Sub-Area

Language Change

### TT Template

Issue: Campaign SMS Language Change  
MSISDN :  
Plan:  
Account Number :  
Notification Language:  
Campaign SMS language received by the customer :  
Campaign SMS language customer wanted to receive:  
Last Date/Time customer received the correct Campaign SMS language:  
Date/Time issue started:  
Performed Basic troubleshooting (Yes/No)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 12: Billing (Postpaid) | Non-Renewal

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Non-Renewal

### Sub-Issue

N/A

### Notes

Notes  
Probing:  
  
1. Verify which bundle /bucket did not renew.  
2. Verify how many (MB/SMS/ MIN) the customer is supposed to receive.  
3. Verify how many (MB/SMS/ MIN) the customer used.  
4. Verify if there are recent orders created to modify the plan.Notes  
Troubleshooting Steps:  
  
1. Check orders for any plan changes. If orders match the assets in Open UI, then follow the next step.  
2. Check sure pay view if it matches the assets in Open UI . (Take into consideration also the expiry date of each bundle)  
3. if there's a mismatch on the plans - treat the case as Mixed asset issue and follow troubleshooting steps accordingly.  
4.  Otherwise, ask customer to check balance via my Vodafone App or via *129# as it will trigger renewal of plan bundles.  
5. Validate balance SMS received by the customer and confirm it in RTB.  
6. If no success - please raise a TT.  
  
NOTE: For incorrect charges/unreceived/missing credits issues, customers are advised to restart their handsets as part of the troubleshooting steps.

### Source

Customer

### TT Category

Complaints

### Area

Billing

### Sub-Area

Non-Renewal

### TT Template

Issue: Non-Renewal Offers/Add-ons  
MSISDN:  
Plan:  
Bill cycle:  
Name of Missing Product:  
Credits that did not renew: ( Data, Calls , SMS , Flex, Roaming):  
How much ( MB/SMS/ MIN ) the customer was supposed to receive :  
How much (Data, Calls, SMS, Flex, Roaming) is missing:  
How much ( MB/SMS/ MIN ) the customer used after renewal:  
Is the product subscribed showing in Installed Assets/Siebel Line Item (Yes/No):  
Is the product subscribed showing in RTB (Yes/No):  
Start date for the product as per Siebel:  
Is the product renewable for 3 months/6months/ etc.:  
Alternate Contact number :  
Preferred Time for Call-back (MANDATORY) :  
Comments (MANDATORY):

---

## Row 13: Billing (Postpaid) | Incorrect Charges | Incorrect order of consumption

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Incorrect Charges

### Sub-Issue

Incorrect order of consumption

### Notes

Notes  
Probing:  
  
· Verify which product customer was charged incorrectly and the date/time of the incident.  
· Identify the customer's plan, extras and bonuses and categorize which one is for Voice, Data or SMS.  
· Make sure that the usages are complying with the order of consumption  
· Check broadcasts for any product changes related to the dispute.  
· For more details about order of consumption, please check the link in attachment.Troubleshooting Steps:  
  
· Perform End Data Session  
·Check "airtime usages" to check customer's dispute following the correct order of consumption.  
· If you see that customer was charged incorrectly from a different bucket or order of consumption is really incorrect, please raise a trouble ticket.  
· For fast data consumption, ask customer to check his data usages in his mobile internet setting.  
For Android :- Settings > Network & internet > Internet > Next to your carrier, tap Settings  
At the top you'll see how much total data you use(To see graphs and details, tap App data usage).  
For iPhone :- Settings > Mobile Data or Settings > Cellular  
Scroll down to find out which apps are using mobile data. If you don't want an app to use mobile data, you can turn it off for that app.  
  
For incorrect charges/unreceived/missing credits issues, customers are advised to restart their handsets as part of the troubleshooting steps.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Order of Consumption

### TT Template

Issue: Incorrect Order of Consumption (Postpaid)  
  
MSISDN:  
Account Number:  
Plan:  
Extras:  
Current Balance:  
Service type (Data/SMS/Voice):  
Product customer should be charged from:  
Product customer was charged incorrectly:  
Date of Incident:  
Did the customer have enough credit on the product customer should have been charged from (Yes/No)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY)

---

## Row 14: Billing (Postpaid) | Incorrect Charges | Incorrect Charges

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Incorrect Charges

### Sub-Issue

Incorrect Charges

### Notes

Notes  
Probing:  
  
1. Verify the type of incorrect charges.  
  
2. Verify the date of incorrect charges.  
  
3. Verify total Out of Bundle Charges (if any).  
  
4. Verify total Incorrect Charges on the Bill/Airtime Usage.  
  
5. Verify current active addon if there is any recent modification orders for the MSISDN (verify order source ; what is the channel created that order “ USSD -MVA- CRM)  
  
6. Verify date of order request.  
  
7. Verify order status.Troubleshooting Steps:  
  
·       Perform end data session.  
  
·       Check bill limit history if bill limit was changed recently.  
  
·       Check current active extras & any recent modification orders for the MSISDN.  
  
·       NOTE: If the bill type is Detail, check the last part of the bill for the usages.  
  
·       If disputes are for unbilled charges, check "airtime usages" to confirm.  
  
·       If you see any discrepancy, please raise a trouble ticket.  
  
NOTE: For VAS /DOB Charges disputes, please check the VAS TT Guide  
  
·       NOTE: For incorrect charges/unreceived/missing credits issues, customers are advised to restart their handsets as part of the troubleshooting steps

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Incorrect Charges

### TT Template

Issue: Incorrect Charges  
  
MSISDN :  
Account Number :  
Plan:  
Bill Limit  
Billing Cycle :  
Extra :  
Type of Incorrect Charges ( Data, Calls , SMS , Roaming ) :  
Dates of Incorrect Charges:  
How much ( MB/SMS/ MIN ) should the customer receive :  
How many ( MB/SMS/ MIN ) the customer used :  
Total Bill :  
Total Out of Bundle Charges :  
Total Incorrect Charges :  
Is there any order created to modify the customer plan prior to the incorrect charges dates ?  
If Yes  
Type of order :  
Order Number:  
Date of the order :  
Order status :  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 15: Billing (Postpaid) | Incorrect Charges | Incorrect Price of Plan on Bill

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Incorrect Charges

### Sub-Issue

Incorrect Price of Plan on Bill

### Notes

Notes  
Probing:  
1. Check if there is discount has expired recently.  
2. Verify if the customer has requested to modify his plan via any of the channels.  
3. Verify what type of order & date of order request.  
4. Verify the plan in the bill and those shown in installed assets.  
5.  Verify incorrect bill and bill month.Troubleshooting Steps:  
1. Check open you Orders if their discount that was removed.  
2. Check any recent orders created to modify the customer plan prior to the incorrect price of the plan on the bill.  
3. Check the net price of any provisioning or migration order to see if the price is correct or not.  
4. Check plan reflecting in installed assets and those shown on the Bill.  
5. If you see any discrepancy, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Payment Dispute

### TT Template

Issue: Incorrect Price of Plan on the Bill  
MSISDN :  
Account Number :  
Plan:  
Date of Provisioning:  
Billing Cycle :  
How much the customer supposed to be charged:  
How much the customer was charged :  
Total Bill :  
Total Incorrect Charges :  
Is there any order created to modify the customer plan prior to the incorrect charges dates ?  
If Yes  
What is the order :  
Order Number:  
Date of the order :  
Order status :  
What is the Plan reflected in the installed assets :  
What is the Plan reflected in the Bill :  
Incorrect Bill Number :  
Adjustment Amount:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 16: Billing (Postpaid) | Incorrect Charges | Incorrect Payment

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Incorrect Charges

### Sub-Issue

Incorrect Payment

### Notes

Notes  
Probing:  
1. Verify the MSISDN customer made the payment for, and the billing profile chosen while making the payment.  
2. Verify the payment channel ( refer to payment modes )  
3. Verify the payment amount & date.  
4. Check if payment was posted successfully and allocated to the outstanding bills  
Troubleshooting Steps:  
1. Validate the payment channels ( my Vodafone APP- Web- Bank ATM – Bank App- recharge card )  
2. If you see any discrepancy, please raise a trouble ticket through Payment complaint guide

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Payment Dispute

### TT Template

Issue: Incorrect Payment Posted  
MSISDN :  
Plan:  
Account Number:  
Bill Cycle :  
Payment number :  
Payment date :  
Amount :  
Payment method ( IVR , CASH , ONLINE, SSM.. etc )  
Amount posted on the bill:  
Did customer provide any proof of payment (Yes/No)?:  
Was the full amount of the payment being allocated to the respective bill (Yes/No)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 17: Billing (Postpaid) | Incorrect Charges | Discount is not reflected on the Bill

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Incorrect Charges

### Sub-Issue

Discount is not reflected on the Bill

### Notes

Notes  
Probing:  
  
1. Verify any recent order customer has requested to modify his plan.  
  
2. Verify any recent order of plan downgrade as this will result discount removal.  
  
3. Verify if recent order was resumption from park your number as this will result discount removal.  
  
4. Verify incorrect bill in which discount was not reflected

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Discount & Promotion

### TT Template

Issue: Discount is not reflected on the Bill  
  
MSISDN :  
Account Number :  
Plan:  
Bill Cycle :  
Discount :  
Is the customer is eligible for the discount (Yes/No)?:  
Order Date discount was added :  
Order Number:  
Order Status:  
Is the order of adding the discount created correctly :  
Is the order Completed before the bill cycle Date (Yes or No)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 18: Billing (Postpaid) | Incorrect Charges | Discount is not reflected on the Bill

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Incorrect Charges

### Sub-Issue

Discount is not reflected on the Bill

### Notes

Mandatory Checks before Raising Ticket:  
- Check the details in Knowmax if the opted plan is eligible for Discount or Not  
- UNICA usually adds the discount after a set time period  
        o For the UNICA discount after the 2 Months Free offer, it is added on 62nd Day from Activation date  
- If the discount is not added for more than 2 days of when it was supposed to be added, then Raise the Ticket.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Discount & Promotion

### TT Template

Issue: Automatic UNICA Discount Not Added  
MSISDN:  
Account#  
Plan:  
Activation Date & Time:  
Activation Order:  
Discount Name:

---

## Row 19: Billing (Postpaid) | Incorrect Charges | Discount is not reflected on the Bill

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Incorrect Charges

### Sub-Issue

Discount is not reflected on the Bill

### Notes

Mandatory Checks before Raising Ticket:  
- Check if the discount removal order was triggered by UNICA.  
- Check the offer’s business rules if the discount should have been removed or not.  
  
Criteria For Removal for Fiber/5G offer:  
- The 100% for 2 Months Free offer is not available if the customer has had a Fiber or 5G connection under their QID within the last 12 months from the activation date of the new connection  
- If they have/had a Fiber connection in the last 12 months, they are not allowed to have 2 months free in their new fiber connection – same for 5G and new 5G connections  
- If the customer did not have any GigaHome connections in the last 12 months, raise a TT

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Discount & Promotion

### TT Template

Issue: Discount Removed by UNICA  
MSISDN:  
Account#  
Plan:  
Activation Date & Time:  
Activation Order:  
Discount Name:  
Discount Removal Order:  
Discount Removal Order Date & Time:  
Discount Removal Order Channel:

---

## Row 20: Billing (Postpaid) | Un-received Plan Benefits / Credit | Voucher/App/Web

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Un-received Plan Benefits / Credit

### Sub-Issue

Voucher/App/Web

### Notes

Notes  
Probing  
  
1. Verify which recharge card type was recharged.  
2. Verify recharge card value.  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
4. Verify date/time of the recharge.  
5. Verify balance before the recharge.  
6. Verify any error or confirmation message.  
7. Verify any usages right after the rechargeTroubleshooting Steps:  
  
For Recharge Cards:  
1. Get the serial number of the recharge card.  
2. If RMS is available, check recharge card status (Click here to view RMS guide)  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to Recharge Voucher.  
·       If used, proceed with the below.  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
4. Perform End Data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
For Online:  
Online Recharge via Vodafone Website/Vodafone App  
Online Recharge via Bank/ATM/App  
Online Recharge via Vodafone Website/Vodafone App  
Ask customer for proof of transaction (eg. Bank Statement, Bank SMS notification, Bank Email notification).  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
If issue persist, click on Issue not solved.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit (Voucher)  
MSISDN:  
Account Number:  
Plan:  
Recharge Card Type:  
Recharge Value:  
Recharge Date and Time:  
[Mandatory]Card Serial Number:  
[Mandatory]Card PIN Number:  
Status of the Card in RMS:  
Balance before the recharge:  
Alternate Contact number:  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 21: Billing (Postpaid) | Un-received Plan Benefits / Credit | Voucher/App/Web

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Un-received Plan Benefits / Credit

### Sub-Issue

Voucher/App/Web

### Notes

Notes  
Probing  
  
1. Verify which recharge card type was recharged.  
2. Verify recharge card value.  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
4. Verify date/time of the recharge.  
5. Verify balance before the recharge.  
6. Verify any error or confirmation message.  
7. Verify any usages right after the rechargeTroubleshooting Steps:  
  
For Recharge Cards:  
1. Get the serial number of the recharge card.  
2. If RMS is available, check recharge card status (Click here to view RMS guide)  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to Recharge Voucher.  
·       If used, proceed with the below.  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
4. Perform End Data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
For Online:  
Online Recharge via Vodafone Website/Vodafone App  
Online Recharge via Bank/ATM/App  
Online Recharge via Vodafone Website/Vodafone App  
Ask customer for proof of transaction (eg. Bank Statement, Bank SMS notification, Bank Email notification).  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
If issue persist, click on Issue not solved.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit (Online - Website)  
MSISDN:  
Account Number:  
Plan:  
[Mandatory] Last 4 Digits of the Card used:  
[Mandatory] Is recharge made through a Credit Card or Debit Card:  
[Mandatory] Online reload Date and Time:  
Recharge Type:  
Recharge Value:  
Balance before the recharge:  
Alternate Contact number:  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 22: Billing (Postpaid) | Un-received Plan Benefits / Credit | Voucher/App/Web

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Un-received Plan Benefits / Credit

### Sub-Issue

Voucher/App/Web

### Notes

Notes  
Probing  
  
1. Verify which recharge card type was recharged.  
2. Verify recharge card value.  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
4. Verify date/time of the recharge.  
5. Verify balance before the recharge.  
6. Verify any error or confirmation message.  
7. Verify any usages right after the rechargeTroubleshooting Steps:  
  
For Recharge Cards:  
1. Get the serial number of the recharge card.  
2. If RMS is available, check recharge card status (Click here to view RMS guide)  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to Recharge Voucher.  
·       If used, proceed with the below.  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
4. Perform End Data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
For Online:  
Online Recharge via Vodafone Website/Vodafone App  
Online Recharge via Bank/ATM/App  
Online Recharge via Vodafone Website/Vodafone App  
Ask customer for proof of transaction (eg. Bank Statement, Bank SMS notification, Bank Email notification).  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
If issue persist, click on Issue not solved.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit (Online - MyVodafoneApp)  
MSISDN:  
Account Number:  
Plan:  
[Mandatory] Last 4 digits of Card:  
[Mandatory] Is recharge made through a Credit Card/Debit Card/Apple Pay/Google Pay:  
[Mandatory] Online reload Date and Time:  
Balance before the recharge:  
Recharge Type:  
Recharge Value:  
Alternate Contact number:  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 23: Billing (Postpaid) | Un-received Plan Benefits / Credit | Voucher/App/Web

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Un-received Plan Benefits / Credit

### Sub-Issue

Voucher/App/Web

### Notes

Notes  
Probing  
  
1. Verify which recharge card type was recharged.  
2. Verify recharge card value.  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
4. Verify date/time of the recharge.  
5. Verify balance before the recharge.  
6. Verify any error or confirmation message.  
7. Verify any usages right after the rechargeTroubleshooting Steps:  
  
For Recharge Cards:  
1. Get the serial number of the recharge card.  
2. If RMS is available, check recharge card status (Click here to view RMS guide)  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to Recharge Voucher.  
·       If used, proceed with the below.  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
4. Perform End Data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
For Online:  
Online Recharge via Vodafone Website/Vodafone App  
Online Recharge via Bank/ATM/App  
Online Recharge via Vodafone Website/Vodafone App  
Ask customer for proof of transaction (eg. Bank Statement, Bank SMS notification, Bank Email notification).  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
If issue persist, click on Issue not solved.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit (Online - Bank)  
MSISDN:  
Account Number:  
Plan:  
[Mandatory] Is recharge made through a Credit Card or Debit Card:  
[Mandatory] Last 4 digits of Card:  
[Mandatory] Online reload Date and Time:  
Recharge PIN number (Received via SMS from Bank):  
Recharge Type:  
Recharge Value:  
Balance before the recharge:  
[Mandatory] Attached Proof of Payment (Yes/No):  
Alternate Contact number:  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 24: Billing (Postpaid) | Un-received Plan Benefits / Credit | Voucher/App/Web

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Un-received Plan Benefits / Credit

### Sub-Issue

Voucher/App/Web

### Notes

Notes  
Probing  
  
1. Verify which recharge card type was recharged.  
2. Verify recharge card value.  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
4. Verify date/time of the recharge.  
5. Verify balance before the recharge.  
6. Verify any error or confirmation message.  
7. Verify any usages right after the rechargeTroubleshooting Steps:  
  
For Recharge Cards:  
1. Get the serial number of the recharge card.  
2. If RMS is available, check recharge card status (Click here to view RMS guide)  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to Recharge Voucher.  
·       If used, proceed with the below.  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
4. Perform End Data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
For Online:  
Online Recharge via Vodafone Website/Vodafone App  
Online Recharge via Bank/ATM/App  
Online Recharge via Vodafone Website/Vodafone App  
Ask customer for proof of transaction (eg. Bank Statement, Bank SMS notification, Bank Email notification).  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
If issue persist, click on Issue not solved.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit (USSD Promotion Activation).  
MSISDN:  
Account Number:  
Plan:  
USSD Promotion Type:  
USSD Promotion Value:  
USSD Activation Date:  
USSD Code Used:  
Error Message:  
Did the Flash Message Appear (Yes or No):  
Did the customer receive confirmation SMS (Yes or No):  
Is the customer is eligible to this offer (Yes or No):  
Did the customer try in other phone (Yes or No):  
Is the account is barred (Yes or No):  
Is the balance of the customer reflected correctly in RTB (Yes or No):  
Did the customer receive the balance (Check RTB ) (Yes or No):  
Did the customer consume the balance (Check Usage) Yes or No):  
Alternate Contact number:  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 25: Billing (Postpaid) | Un-received Plan Benefits / Credit | After Migration

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Un-received Plan Benefits / Credit

### Sub-Issue

After Migration

### Notes

Notes  
 Probing:  
  
1. Verify which bundle was not received after the migration.  
2. Verify how many (MB/SMS/ MIN) the customer supposed to receive.  
3. Verify how many (MB/SMS/ MIN) the customer used.  
4. Verify if there are recent order created to modify the plan.Notes  
Troubleshooting Steps:  
  
1. Check orders for any plan changes. If orders match the assets on Siebel, then follow next step.  
2. Check RTB bundles if they matches the assets in Siebel . (Take into account  also the expiry date of each bundles)  
3. In case there's a mismatch on the plans - treat the case as Mixed asset issue and follow troubleshooting steps accordingly.  
4.  Otherwise, ask customer to check his balance via *129# as it will trigger renewal of plan bundles.  
5. Validate balance SMS received by the customer and confirm it in RTB.  
5. Perform End Data session.  
6. If no success - please raise a TT.  
  
NOTE: For incorrect charges/unreceived/missing credits issues, customers are advised to restart their handsets as part of the troubleshooting steps.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Credits not Received after Migration  
  
MSISDN :  
Account Number :  
Plan:  
Spend Limit:  
Billing Cycle :  
Bonus :  
Extra :  
Credits that was not received after Migration: ( Data, Calls , SMS , Roaming )  
How many ( MB/SMS/ MIN ) the customer supposed to receive :  
How many ( MB/SMS/ MIN ) the customer used :  
Did the customer try to dial *129# (Y/N):  
Is there any order created to modify the customer plan prior to the non-renewal?  
If Yes  
What is the order :  
Order Number  
Date of the order :  
Order status :  
Is the customer’s balance reflecting correctly in the RTB ?  
If No  
What is the balance that is not reflected ?  
How many ( MIN/SMS/MB ) the customer should have ?  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 26: Billing (Postpaid) | Missing Plan Benefits | Minutes

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Missing Plan Benefits

### Sub-Issue

Minutes

### Notes

Notes  
Probing:  
  
1. Verify the benefits value before it was reported missing.  
2. Verify when the exact date was the benefits were lost.  
3. Verify customer usage (Data/SMS/Calls).Troubleshooting Steps:  
  
1. Check "airtime usage" & "usages"  
2. On airtime usage, check the usages on the disputed time period then compare the charged amount and "post event balance".  
3. Perform End Data session  
4. If you see any discrepancy, raise a TT.  
  
NOTE: For incorrect charges/unreceived/missing credits issues, customers are advised to restart their handsets as part of the troubleshooting steps.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Missing Credit

### TT Template

Issue: Missing Credit (Mins)  
  
MSISDN:  
Account Number:  
Plan:  
Extras:  
Balance before credit was missing:  
When did the customer lose his credit? (Mention Time and Date):  
Last Recharge date of the customer:  
Did the customer use the credit for calling (Y/N)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 27: Billing (Postpaid) | Missing Plan Benefits | Data

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Missing Plan Benefits

### Sub-Issue

Data

### Notes

Notes  
Probing:  
  
1.  Verify what was the benefits before the customer reports missing benefits.  
2.  Verify when the exact date was the plan benefits lost.  
3.  Verify customer usage (Data/SMS/Calls).Troubleshooting Steps:  
  
1. Check "airtime usage" & "usages"  
2. On airtime usage, check the usages on the disputed time period then compare the charged amount and "post event balance".  
3. Perform End Data session.  
4. If you see any discrepancy, raise a TT.  
  
NOTE: For incorrect charges/unreceived/missing credits issues, customers are advised to restart their handsets as part of the troubleshooting steps.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Missing Credit

### TT Template

Issue: Missing Credit (Mins)  
  
MSISDN:  
Account Number:  
Plan:  
Extras:  
Balance before credit was missing:  
When did the customer lose his credit? (Mention Time and Date):  
Last Recharge date of the customer:  
Did the customer use the credit for calling (Y/N)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 28: Billing (Postpaid) | Missing Plan Benefits | QAR

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Missing Plan Benefits

### Sub-Issue

QAR

### Notes

Notes  
Probing:  
  
This will apply only if customer recharged voucher while being on Postpaid  
1. Verify balance before credit was missing.  
2. Verify disputed Missing Credit (QAR)  
3. Verify when the exact date was the credits were lost.  
4. Verify the last recharge.  
5. Verify if customer used advance credit previously.  
6. Verify customer usage (Data/SMS/Calls).Troubleshooting Steps:  
  
1. Check "airtime usage" & "usages" .  
2. On airtime usage, check the usages on the disputed time period then compare the charged amount and "post event balance".  
3. Perform End Data session.  
4. If you see any discrepancy, raise a TT.  
  
NOTE: For incorrect charges/unreceived/missing credits issues, customers are advised to restart their handsets as part of the troubleshooting steps.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Missing Credit

### TT Template

Issue: Missing Credit (Mins)  
  
MSISDN:  
Account Number:  
Plan:  
Extras:  
Balance before credit was missing:  
When did the customer lose his credit? (Mention Time and Date):  
Last Recharge date of the customer:  
Did the customer use the credit for calling (Y/N)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 29: Billing (Postpaid) | Missing Plan Benefits | Flex

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Missing Plan Benefits

### Sub-Issue

Flex

### Notes

Notes  
Probing :  
  
1. Verify remaining flex before it went missing.  
2. Verify when the exact date was the flex was lost.  
3. Verify any flex boosters/add on added recently.  
4. Verify customer usage (Data/SMS/Calls).

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Missing Credit

### TT Template

ssue: Missing Flex  
  
MSISDN:  
  
Account Number:  
  
Plan:  
  
Extras:  
  
Remaining flex before it went missing:  
  
When did the customer lose the flex? (Mention Time and Date):  
  
Did the customer use data/SMS/Calls (Y/N)?:  
  
Alternate Contact number :  
  
Preferred Time for Callback (MANDATORY) :  
  
Comments (MANDATORY):

---

## Row 30: Billing (Postpaid) | Billing Profile | Bill Not Received

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Billing Profile

### Sub-Issue

Bill Not Received

### Notes

Notes  
Probing:  
1. Verify when was the last time customer received the bill.  
2. Verify customer's email address in the billing profile.  
Troubleshooting Steps:  
1. Verify that the bill is generated under bills tab and the Bill is not "empty" ie. Zero value.  
2. Update customer's email address.  
3. Check if the bills are viewable on OpenUI.  
4. Attempt to resend the bill and verify with the customer during the call or visit if it has been received.   
NOTE: You may advise the customer to check junk folders too as some Business Email provider may be blocking Vodafone Emails.  
5. Try another Email Address if available.  
6. If all else fails, please raise a trouble ticket

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Billing Profile

### TT Template

Issue: Bill Not Received  
MSISDN :  
Account Number :  
Plan :  
Billing Profile :  
Date of provisoning :  
Bill Date :  
Bill Number ( In case the bill generated but not sent) :  
Last time the customer received the bill ?  
Is there any Bar on the customer account (Yes/No)? :  
Email Address :  
Date when email address has been updated ?  
Is the Bill is visible in Siebel (Yes/No)?  
Attempt to Re-send the Email, Verfy with the customer if he received it :  
Did customer check junk folders (Yes/No)? :  
Did the customer try another email address and receive it (Yes/No)?:  
If yes, provide the email address.  
NOTE: Some Business Emails Will block Vodafone Emails, Try another Email with the customer  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY) :

---

## Row 31: Billing (Postpaid) | Billing Profile | Billing Profile is not Opening

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Billing Profile

### Sub-Issue

Billing Profile is not Opening

### Notes

Notes  
Probing:  
  
1. Verify any error message appears upon opening billing profile.  
2. Verify if any number is attached under that billing profile.Troubleshooting Steps:  
  
1. Sync the billing profile via a Cntl+S operation and then re-verify.  
2. Check the primary billing profile and it should be postpaid (if applicable).  
3. Check any communicated outage advisories.  
4. If no outage and you're tried syncing the BP thrice, raise a trouble ticket

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Billing Profile

### TT Template

Issue: Cannot Open Billing Profile  
  
MSISDN :  
Account Number :  
Billing Profile Name :  
Error when opening the billing Profile :  
Is the billing Profile correctly connected to the MSISDN (Yes/No)?:  
Did you try to Press CTRL+ S and Re-Open the Billing Profile (Yes/No)?:  
Is there is an outage in Siebel/Billing Profile ( Yes/ No ):  
Is the Primary Billing ticked correctly ( Should be the postpaid Billing Profile ) in case there is a postpaid Number (Yes/No)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 32: Billing (Postpaid) | VAS Charges Disputes | Yes

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

VAS Charges Disputes

### Sub-Issue

Yes

### Notes

Notes  
1. Validate security, security in attachments.Notes  
1. Are you able to check the VAS name & date where customer is raising the dispute?  
   
 Click here to view how to check VAS Charges- VAS types -Purchase channelNotes  
Check the attachment of TIMWE Portal.

### Source

Customer

### TT Category

complaint

### Area

Billing

### Sub-Area

Billing Related

### TT Template

VAS Complaint - (Service name)  
Issue: Cannot to See Details for Service  
MSISDN:  
Name:  
Service & Merchant Name:  
Amount:  
Error:  
Date & Time :  
Attachment of Error ( Mandatory ):  
Additional Comments :  
*Note ask the customer to remove DOB.

---

## Row 33: Billing (Postpaid) | VAS Charges Dispute | Yes

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

VAS Charges Dispute

### Sub-Issue

Yes

### Notes

Notes  
1. Validate security, security in attachments. NotesNotes  
1.      Check the attachment  of TIMWE Portal   
1. Are you able to check the VAS name & date where customer is raising the dispute?  
   
 Click here to view how to check VAS Charges- VAS types -Purchase channelNotes  
1.      Check the attachment  of TIMWE Portal

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Missing Credit

### TT Template

VAS Complaint - (Service type)  
Issue: Unable to Unsubscribe and Blacklist  
Customer  
MSISDN:  
Name:  
Service & Merchant Name:  
Amount:  
Period of Charges:  
Error:  
Date & Time :  
Attachment of Error ( Mandatory ):  
Additional Comments :

---

## Row 34: Billing (Postpaid) | Others | Wrong Bucket Expiration

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Others

### Sub-Issue

Wrong Bucket Expiration

### Notes

Probing:  
  
1. Verify which product / bucket has the wrong expiry date.  
2. Verify the correct expiration date product should expire.  
3. Verify if there are recent orders created to modify the plan.  
4. Verify if this issue for an Add-on (non-recurring) or plan bucketsTroubleshooting Steps:  
  
1. Check orders for any plan changes. If orders match the assets in Siebel, then follow next step.  
2. Validate any renewal or recharges made by the customer and confirm it in RTB.  
3. If expiration date is incorrect, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Wrong credit expiry date

### TT Template

Issue: Wrong Expiration Date  
  
MSISDN :  
Account Number :  
Plan:  
Billing Cycle :  
Bonus :  
Extra :  
Affected product:  
Expiration Date reflected on RTB:  
Correct expiration date product should expire:  
Recent recharge made:  
Date of Recharge:  
How many days is the validity of the recharge:  
Is there any order created to modify the customer (Yes/No)?:  
If Yes  
What is the order :  
Order Number  
Date of the order :  
Order status :  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 35: Billing (Postpaid) | Others | Cannot Pay Bill Online

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Others

### Sub-Issue

Cannot Pay Bill Online

### Notes

Probing:  
  
1. Verify if MSISDN is still active in Open UI .  
2. Verify the mode of the recharge (online- Vouchers .etc)  
3. Verify Recharge Type, Value and Date.  
4. Verify any error message that appears upon recharging.Troubleshooting Steps:  
  
1. Read the error message upon recharging online as it will provide the exact reason for the error.  
2. Query MSISDN on Open UI and check if it is still active or not. If YES, proceed with the below.  
3. Check for any communicated outage on online recharges (if via digital channel).  
4. Advise customers to double check the payment details as well.  
5. You may ask the customer to restart the session or their handset and try recharging again.  
6. If no progress, please raise a trouble ticket

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Other

### TT Template

Issue: Unable to Recharge Online  
  
MSISDN :  
Account Number :  
Plan:  
Recharge Type:  
Recharge Value:  
Reload Date :  
Error received during recharge:  
Was there any communicated outages related to online recharge (Yes/No)?:  
Is MSISDN still active in Vodafone Network (Yes/No)?:  
Did the customer receive the balance ( Check RTB ) (Yes or No):  
Are the payment details correct (Yes/No)?:  
Did the customer try to restart the session/handset (Yes/No)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 36: Billing (Postpaid) | Others | Unable to Reload (Cards- e voucher- SSM)

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Others

### Sub-Issue

Unable to Reload (Cards- e voucher- SSM)

### Notes

Probing:  
1. Verify Recharge Type, Value and Date.  
2. Verify any error message appears upon reloading the voucher.  
3. Verify channel of the transaction (Scratch Card/SSM).  
4. Verify the Voucher Serial Number in RMS (click here to view RMS guide)Troubleshooting Steps:  
1. If RMS is available, check serial number and verify the status and if voucher has been reloaded successfully or not. (click here to view RMS guide)  
2. Check unbilled usages and verify if the recharge reflects or not ( check if advanced credit was taken before)  
3. Then, cross-check RTB for the display of the bundles.  
4. You may ask customer to restart their handset also if the recharge was not successful.  
5. If same issue persists, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Recharge Card

### TT Template

Issue: Unable to Reload Voucher  
  
MSISDN :  
Account Number :  
Plan:  
Recharge Type:  
Recharge Value:  
Reload Date :  
Channel of Transaction (Scratch Card/SSM):  
Serial Number (Mandatory):  
PIN: (if no scratch number):  
Was there a confirmation message sent to the customer (Yes/No)?:  
Amount of balance the customer should Receive :  
Check the customer usage (Yes/No)?:  
Did the customer received the balance ( Check RTB ) (Yes or No):  
Did the customer consume the balance ( Check Usage ) (Yes or No);  
Error received during recharge:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 37: Billing (Postpaid) | Unreceived Credit (Campaign Offer)

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit (Campaign Offer)

### Sub-Issue

N/A

### Notes

Notes  
Probing and troubleshooting steps  
   
1. Verify what and when did the customer received the campaign (campaign SMS / MVA offer).  
Check MSISDN (by clicking on the MSISDN from the Installed Assets).  
Go to Contact History and validate disputed campaign.  
2. Response History Check:  
If the content mentions that the customer's response was required, ask when the response was made.  
Check the Response History and Provision History if any of the dates mentioned by the customer matches the campaign.  
In Response History, check "Customer Response" if it is ACCEPT. If not, advise the customer to accept  
In Provision History, look for the campaign and check the "Status Details". (Note down)  
If the content mentions that the offer /offer Pack  is  priced with certain ammount , check if credit limit allowes (customer did not exceed the credit limit).  
Check usage on Open UI to verify if the pack was aded  within the promotion period.  
Click here to view the steps to check Cross sales & Campaign History  
3. Open UI Usage Check  
Once all above is verified that the customer is supposed to receive the offer  
Check the usages. If not added , raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit (Campaign Offer)  
MSISDN :  
Account Number :  
Plan:  
Campaign Name (Campaign Description) :  
Campaign Name (Message Text) :  
Campaign Type (Inbound/Outbound) :  
Contacted On:  
Offer Expiry Date:  
Date/Time of Response/offer acceptance  
Provision History - Status Details:  
Source of Activation (USSD/Siebel/IVR/SMS):  
Did the Campaign Offer Reflect in Usage (Yes or No) :  
Did the Campaign Offer Credit Reflect in RTB (Yes or No) :  
(IF APPLICABLE) Error Message:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 38: Billing (Postpaid) | Unreceived Credit (Cross Sales) | Newly Activated Number

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit (Cross Sales)

### Sub-Issue

Newly Activated Number

### Notes

Notes  
If the customer complains that the offer was not added to the newly activated number, please verify below   
If Offer is accepted in Response History. Click here to view the steps to check Cross sales & Campaign History  
Verify offer benefits are available.  
Check SurePay, if offer benefit was added.  
Confirm whether benefits were provisioned.  
If Offer Reflected Inform customer. Close complaint.  
If offer Not Reflected Raise Trouble Ticket.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit - Activation MSISDN Offer  
  
MSISDN:  
  
Account Number:  
  
Plan:  
  
Campaign Name (Campaign Description):  
  
Campaign Name (Message Text):  
  
Activation Order:  
  
Activation MSISDN:  
  
Activation Order (Date & Time):  
  
Order Status:  
  
Provision History - Status Details:  
  
Source of Activation (USSD/Siebel/IVR/SMS):  
  
Did the Campaign Offer Reflect in Usage (Yes or No) :  
  
Did the Campaign Offer Credit Reflect in RTB (Yes or No) :  
  
Alternate Contact number :  
  
Preferred Time for Callback (MANDATORY) :  
  
Comments (MANDATORY):

---

## Row 39: Billing (Postpaid) | Unreceived Credit (Cross Sales) | Secondary Number/Existing Number

### Ticket Type

Billing (Postpaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit (Cross Sales)

### Sub-Issue

Secondary Number/Existing Number

### Notes

Notes  
If the customer complains that the offer was not added to the Secondary number, please verify below:  
Check  the cross sale offer and the response history (Accepted). Click here to view the steps to check Cross sales & Campaign History  
Activation order exist & completed (source is UNICA.)  
Check orders for secondary MSISISN:  
If Order Found, Inform customer and close complaint.  
If no Order Found, Check Installed Assets ( maybe its added without order through UNICA)  
if the same offer is available, close complaint.  
If offer is not available in Installed Assets, raise a Trouble Ticket.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit - Secondary MSISDN Offer  
  
Secondary MSISDN:  
  
Account Number:  
  
Plan:  
  
Campaign Name (Campaign Description):  
  
Campaign Name (Message Text):  
  
Activation Order:  
  
Activation MSISDN:  
  
Activation Order (Date & Time):  
  
Order Status:  
  
Provision History - Status Details:  
  
Source of Activation (USSD/Siebel/IVR/SMS):  
  
Did the Campaign Offer Reflect in Usage (Yes or No) :  
  
Did the Campaign Offer Credit Reflect in RTB (Yes or No) :  
  
Alternate Contact number :  
  
Preferred Time for Callback (MANDATORY) :  
  
Comments (MANDATORY):

---

## Row 40: Billing (Prepaid) | Unreceived Credit/Campaign | Voucher/App/Web/SSM/USSD

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Voucher/App/Web/SSM/USSD

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit (E-voucher)  
MSISDN :  
Account Number :  
Plan:  
Recharge voucher Type:  
Recharge Value:  
Recharge Date and Time:  
[Mandatory]E- voucher Serial Number :  
[Mandatory]Card PIN Number :  
Status of the Card in RMS :  
Balance before the recharge:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 41: Billing (Prepaid) | Unreceived Credit/Campaign | Voucher/App/Web/SSM/USSD

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Voucher/App/Web/SSM/USSD

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit (Online - Website)  
MSISDN:  
Account Number :  
Plan:  
[Mandatory] Last 4 Digits of the Card used:  
[Mandatory] Is recharge made through a Credit Card or Debit Card:  
[Mandatory] Online reload Date and Time :  
Recharge Type:  
Recharge Value:  
Balance before the recharge:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 42: Billing (Prepaid) | Unreceived Credit/Campaign | Voucher/App/Web/SSM/USSD

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Voucher/App/Web/SSM/USSD

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit (Credit Card - MyVodafoneApp)  
MSISDN:  
Account Number :  
Plan:  
[Mandatory] MVA App Version:  
[Mandatory] Last 4 digits of Card:  
[Mandatory] Online reload Date and Time :  
Balance before the recharge:  
Recharge Type:  
Recharge Value:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 43: Billing (Prepaid) | Unreceived Credit/Campaign | Voucher/App/Web/SSM/USSD

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Voucher/App/Web/SSM/USSD

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit (Debit Card - MyVodafoneApp)  
MSISDN:  
Account Number :  
Plan:  
[Mandatory] MVA App Version:  
[Mandatory] Last 4 digits of Card:  
[Mandatory] Online reload Date and Time :  
Balance before the recharge:  
Recharge Type:  
Recharge Value:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 44: Billing (Prepaid) | Unreceived Credit/Campaign | Voucher/App/Web/SSM/USSD

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Voucher/App/Web/SSM/USSD

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit (Apple Pay - MyVodafoneApp)  
MSISDN:  
Account Number :  
Plan:  
[Mandatory] MVA App Version:  
[Mandatory] Bank Name:  
[Mandatory] Date and Time of Payment:  
[Mandatory] Last 4 digits of Apple Pay card (Refer to Steps how to check last 4 digits of card in apple pay):  
[Mandatory] Actual Card used (Debit or Credit)?:  
[Mandatory] Last 4 digits of Actual Card (Debit/Credit):[Mandatory] Online reload Date and Time :  
Balance before the recharge:  
Recharge Type:  
Recharge Value:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 45: Billing (Prepaid) | Unreceived Credit/Campaign | Voucher/App/Web/SSM/USSD

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Voucher/App/Web/SSM/USSD

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit (Google Pay - MyVodafoneApp)  
MSISDN:  
Account Number :  
Plan:  
[Mandatory] MVA App Version:  
[Mandatory] Bank Name:  
[Mandatory] Date and Time of Payment:  
[Mandatory] Last 4 digits of Google Pay card (Refer to Steps how to check last 4 digits of card in google pay):  
[Mandatory] Actual Card used (Debit or Credit)?:  
[Mandatory] Last 4 digits of Actual Card (Debit/Credit):[Mandatory] Online reload Date and Time :  
Balance before the recharge:  
Recharge Type:  
Recharge Value:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 46: Billing (Prepaid) | Unreceived Credit/Campaign | Voucher/App/Web/SSM/USSD

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Voucher/App/Web/SSM/USSD

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit (Online - Bank)  
MSISDN:  
Account Number :  
Plan:  
[Mandatory] Is recharge made through a Credit Card or Debit Card:  
[Mandatory] Last 4 digits of Card:  
[Mandatory] Online reload Date and Time :  
Recharge PIN number (Received via SMS from Bank):  
Recharge Type:  
Recharge Value:  
Balance before the recharge:[Mandatory] Attached Proof of Payment (Yes/No):  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 47: Billing (Prepaid) | Unreceived Credit/Campaign | Voucher/App/Web/SSM/USSD

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Voucher/App/Web/SSM/USSD

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit ( USSD Promotion Activation)  
MSISDN:  
Account Number :  
Plan:  
USSD Promotion Type:  
USSD Promotion Value:  
USSD Activation Date :  
USSD Code Used :  
Error Message :  
Did the Flash Message Appear (Yes or No):  
Did the customer receive confirmation SMS (Yes or No):  
Is the customer is eligible to this offer (Yes or No):  
Did the customer try in other phone (Yes or No):  
Is the account is barred (Yes or No):  
Is the balance of the customer reflected correctly in RTB (Yes or No):  
Did the customer receive the balance ( Check RTB ) (Yes or No): :  
Did the customer consume the balance ( Check Usage) Yes or No):  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 48: Billing (Prepaid) | Unreceived Credit/Campaign | Campaign Offer

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Campaign Offer

### Notes

Notes  
Probing and troubleshooting steps  
  
1.Verify what and when did the customer received the campaign (campaign SMS / MVA offer).  
  
·       Check MSISDN (by clicking on the MSISDN from the Installed Assets).  
  
·       Go to Contact History and validate disputed campaign.  
  
2.   Response History Check:  
  
·       If the content mentions that the customer's response was required, ask when the response was made.  
  
·       Check the Response History and Provision History if any of the dates mentioned by the customer matches the campaign.  
  
·       in Response History, check "Customer Response" if it is ACCEPT. If not, advise the customer to accept  
  
·       In Provision History, look for the campaign and check the "Status Details". (Note down)  
  
·       If the content mentions that the customer needs to recharge to receive the offer, ask when the recharge was.  
  
·       Check usage on Open UI to verify if the recharge was made within the promotion period.  
  
3.Open UI Usage Check  
  
·       Once all above is verified that the customer is supposed to receive the offer  
  
·       check the usages. If no crediting related to the disputed campaign offer is found, raise TT.  
  
4. Perform End data session.  
  
NOTE: For incorrect charges/unreceived/missing credits issues, customers are advised to restart their handsets as part of the troubleshooting steps.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit (Campaign Offer)  
MSISDN :  
Account Number :  
Plan:  
Campaign Name (Campaign Description) :  
Campaign Name (Message Text) :  
Campaign Type (Inbound/Outbound) :  
Contacted On:  
Offer Expiry Date:  
Date/Time of Response/Recharge:  
Provision History - Status Details:  
Source of Activation (USSD/Siebel/IVR/SMS):  
Did the Campaign Offer Reflect in Usage (Yes or No) :  
Did the Campaign Offer Credit Reflect in RTB (Yes or No) :  
(IF APPLICABLE) Error Message:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 49: Billing (Prepaid) | Unreceived Credit/Campaign | iPay Unreceived credit on recharge

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

iPay Unreceived credit on recharge

### Notes

N/A

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit (8%Extra Credit on Recharge) via iPAY  
MSISDN :  
Account Number :  
Plan:  
Campaign Name (Campaign Description) :iPay Recharge Promo  
Campaign Name (Message Text) :Receive upto 8% extra benefit on recharge  
Campaign Type (Inbound/Outbound) :iPay  
Offer Expiry Date:  
Date/Time of Response/Recharge:  
Provision History - Status Details:  
Source of Activation :iPay  
Did the Campaign Offer Reflect in Usage (Yes or No) :  
Did the Campaign Offer Credit Reflect in RTB (Yes or No) :  
(IF APPLICABLE) Error Message:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 50: Billing (Prepaid) | Missing credits (QR/Data/Minutes/VAS) | Data

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Missing credits (QR/Data/Minutes/VAS)

### Sub-Issue

Data

### Notes

Notes  
Probing:  
Verify balance before credit was missing.  
Verify when was the exact date the credits were lost.  
Verify the last recharge.  
Verify customer usage (Data/SMS/Calls).  
  
Troubleshooting Steps:  
1. Check "airtime usage" & "usages" (recharges & payments).  
2. On airtime usage, check the usages on the disputed time period then compare the charged amount and "post event balance".  
3. If you see any discrepancy, raise a TT.  
4. Perform End data session  
NOTE: For incorrect charges/unreceived/missing credits issues, customers are advised to restart their handsets as part of the troubleshooting steps

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Missing Credit

### TT Template

Issue: Missing Credit (Data)  
MSISDN:  
Account Number:  
Plan:  
Extras:  
Balance before credit was missing:  
When did the customer lose his credit? (Mention Time and Date):  
Last Recharge date of the customer:  
Did the customer use Data (Y/N)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 51: Billing (Prepaid) | Missing credits (QR/Data/Minutes/VAS) | QAR (Qatari Riyal)

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Missing credits (QR/Data/Minutes/VAS)

### Sub-Issue

QAR (Qatari Riyal)

### Notes

Notes  
Probing:  
1. Verify balance before credit was missing.  
2. Verify Disputed Missing Credit (QAR/MB/Mins).  
3. Verify when was the exact date the credits were lost.  
4. Verify the last recharge.  
5. Verify if he took advance credit previously.  
6. Verify customer usage (Data/SMS/Calls).  
7. Did the customer activate any offer recently. Click on Campaign History Check in the attachment below.    
  
Troubleshooting Steps:  
1. Check "airtime usage" & "usages" (recharges & payments).  
2. On airtime usage, check the usages on the disputed time period then compare the charged amount and "post event balance".  
3. If you see any discrepancy, raise a TT.  
4. Perform End data session.  
NOTE: For incorrect charges/unreceived/missing credits issues, customers are advised to restart their handsets as part of the troubleshooting steps

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Missing Credit

### TT Template

Issue: Missing Credit (Data)  
MSISDN:  
Account Number:  
Plan:  
Extras:  
Balance before credit was missing:  
When did the customer lose his credit? (Mention Time and Date):  
Last Recharge date of the customer:  
Did the customer use Data (Y/N)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 52: Billing (Prepaid) | Missing credits (QR/Data/Minutes/VAS) | Minutes

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Missing credits (QR/Data/Minutes/VAS)

### Sub-Issue

Minutes

### Notes

Notes  
Probing:  
1. Verify balance before credit was missing.  
2. Verify Disputed Missing Credit (QAR/MB/Mins).  
3. Verify when was the exact date the credits were lost.  
4. Verify the last recharge.  
5. Verify if he took advance credit previously.  
6. Verify customer usage (Data/SMS/Calls).  
7. Did the customer activate any offer recently. Click on Campaign History Check in the attachment below.    
  
Troubleshooting Steps:  
1. Check "airtime usage" & "usages" (recharges & payments).  
2. On airtime usage, check the usages on the disputed time period then compare the charged amount and "post event balance".  
3. If you see any discrepancy, raise a TT.  
4. Perform End data session.  
NOTE: For incorrect charges/unreceived/missing credits issues, customers are advised to restart their handsets as part of the troubleshooting steps

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Missing Credit

### TT Template

Issue: Missing Credit (Mins)  
MSISDN:  
Account Number:  
Plan:  
Extras:  
Balance before credit was missing:  
When did the customer lose his credit? (Mention Time and Date):  
Last Recharge date of the customer:  
Did the customer use the credit for calling (Y/N)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 53: Billing (Prepaid) | Missing credits (QR/Data/Minutes/VAS) | VAS

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Missing credits (QR/Data/Minutes/VAS)

### Sub-Issue

VAS

### Notes

Notes  
1. Validate security, security in attachments. Notes  
1. Are you able to check the VAS name & date where customer is raising the dispute?  
   
 Click here to view how to check VAS Charges- VAS types -Purchase channelNotes  
1.      Check the attachment  of TIMWE Portal

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Billing Related

### TT Template

VAS Complaint - (Service name)  
Issue: Cannot to See Details for Service  
MSISDN:  
Name:  
Service & Merchant Name:  
Amount:  
Error:  
Date & Time :  
Attachment of Error ( Mandatory ):  
Additional Comments :  
*Note ask the customer to remove DOB.

---

## Row 54: Billing (Prepaid) | Missing credits (QR/Data/Minutes/VAS) | VAS

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Missing credits (QR/Data/Minutes/VAS)

### Sub-Issue

VAS

### Notes

Notes  
1. Validate security, security in attachments. Notes  
1. Are you able to check the VAS name & date where customer is raising the dispute?  
   
 Click here to view how to check VAS Charges- VAS types -Purchase channelNotes  
1.      Check the attachment  of TIMWE Portal

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Billing Related

### TT Template

VAS Complaint - (Service type)  
Issue: Unable to Unsubscribe and Blacklist  
Customer  
MSISDN:  
Name:  
Service & Merchant Name:  
Amount:  
Period of Charges:  
Error:  
Date & Time :  
Attachment of Error ( Mandatory ):  
Additional Comments :

---

## Row 55: Billing (Prepaid) | Incorrect order of consumption for Prepaid

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Incorrect order of consumption for Prepaid

### Sub-Issue

N/A

### Notes

Notes  
Mandatory System check   
1. Verify the type of incorrect order of consumption (Data/Calls/SMS).  
2. Verify the date of incorrect order of consumption.  
3. Verify current balance and usages.  
4. Verify total incorrect charges.  
5. Verify last recharge.  
  
Troubleshooting Steps:  
1. Verify with broadcasts for any product changes related to the dispute.  
2. Click on the End Data Session button. Select the mobile service bundle and the End data session will be allowed.  
3. Check Sure pay for any existing extra/addon and expiry dates.  
4.Check "airtime usages" to confirm customer's dispute. If credits are missing, please follow Lost Balance/Missing Credit TT guide.  
5. However, if the customer has all the credits but incorrectly charged, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Order of Consumption

### TT Template

Issue: Incorrect Order of Consumption (Prepaid)  
MSISDN:  
Account Number:  
Plan:  
Extras:  
Current Balance:  
Service type (Data/SMS/Voice):  
Product customer should be charged from:  
Product customer was charged incorrectly:  
Date of Incident:  
Did the customer have enough credit on the product customer should have been charged from (Yes/No)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 56: Billing (Prepaid) | Cannot Transfer Credit-On Hold

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Cannot Transfer Credit-On Hold

### Sub-Issue

N/A

### Notes

Notes  
Probing:  
1. Verify if the customers are both on Vodafone Prepaid Plan.  
2. Verify any error or confirmation message received.  
3. Verify how long does the customer have been active as a Vodafone customer.  
NOTE: Customers need to be active on Vodafone network for 30 days to avail this service.  
4. Verify credit (Primary Balance- only transfer Primary Balance can be transferred,)  
5. Verify amount to be transferred.  
NOTE: Minimum amount: 1QR; Maximum amount: 1,000QR  
6. Verify current balance.  
NOTE: Minimum balance should be 1.50QR.  
7. Verify if the balance (sender & receiver) has changed after the credit transfer.  
8. Verify steps on how they did the transfer.  
NOTE: To transfer credit, customer must send an SMS and type Vodafone recipient number <space> Amount, then send to ‘97800’.  
  
Troubleshooting Steps:  
1. Check unbilled usages and verify if the credit transfer is reflected.  
3. Then, cross-check RTB for the display of the bundles  
4. Cross-check airtime usages to verify if customer has used the bundle already.  
5. If same issue persists, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Billing Profile

### TT Template

Issue: Cannot Transfer Credit  
MSISDN :  
Plan:  
Account Number:  
Sender MSISDN:  
Current Balance:  
Date and time sent:  
Amount sent:  
Recipient MSISDN:  
Are customers both on Vodafone Prepaid plan (Yes/No)?:  
Error /Confirmation Message:  
Are the customer been active on Vodafone network for at least 30 days now (Yes/No)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 57: Billing (Prepaid) | Unable to reload voucher

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unable to reload voucher

### Sub-Issue

N/A

### Notes

Notes  
System Check (Open UI)  
1. Check the latest recharges made in open UI (in case denomination was reloaded already)  
  
Probing:  
1. Verify Recharge Type, Value and Date.  
2. Verify any error message that appears upon reloading the voucher.  
3. Verify channel of the transaction (e-Voucher/SSM/ Online).  
4. Verify the Voucher Serial Number.  
  
Troubleshooting Steps:  
1. Check unbilled usages and verify if the recharge reflects or not.  
2. If RMS is available, check serial number and verify the status and if voucher has been reloaded successfully or not.)  
3. If card status is booked in then sent an email to the TL  
4. Then, cross-check RTB for the display of the bundles.  
5. Cross check if the customer has used advanced credit before  
6. If same issue persists, please raise a trouble ticket.  
7. NOTE:  customer needs to use the correct USSD codes (Click here to check Modes of Recharge)

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Recharge Card

### TT Template

Issue: Unable to Reload Voucher  
MSISDN :  
Account Number :  
Plan:  
Recharge Type:  
Recharge Value:  
Reload Date :  
Channel of Transaction (e-Voucher/SSM):  
Serial Number (Mandatory):  
PIN: (if no scratch number):  
Was there a confirmation message sent to the customer (Yes/No)?:  
Amount of balance the customer should Receive :  
Check the customer usage (Yes/No)?:  
Did the customer received the balance ( Check RTB ) (Yes or No):  
Did the customer consume the balance ( Check Usage ) (Yes or No);  
Error received during recharge:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):Comments (MANDATORY):

---

## Row 58: Billing (Prepaid) | Negative Balance

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Negative Balance

### Sub-Issue

N/A

### Notes

Notes  
Troubleshooting Steps:  
1. Validate any recent  recharges made by the customer and confirm it in RTB.  
2. If RTB is showing negative PB, please raise a trouble ticket

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Billing Profile

### TT Template

Issue: Negative Primary Balance  
MSISDN :  
Account Number :  
Plan:  
Recent recharge made:  
Date of Recharge:  
Negative Balance reflected on RTB:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 59: Billing (Prepaid) | Wrong expiration

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Wrong expiration

### Sub-Issue

N/A

### Notes

Notes  
Troubleshooting Steps:  
1. Verify which product has a wrong expiry date.  
2. Verify the correct expiration date product should expire.  
3. Verify if there are recent order created to modify the plan.  
3. If expiration date is incorrect, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Billing Profile

### TT Template

Issue: Wrong Expiration Date  
MSISDN :  
Account Number :  
Plan:  
Billing Cycle :  
Bonus :  
Extra :  
Affected product:  
Expiration Date reflected on RTB:  
Correct expiration date product should expire:  
Recent recharge made:  
Date of Recharge:  
How many days is the validity of the recharge:  
Is there any order created to modify the customer (Yes/No)?:  
If Yes  
What is the order :  
Order Number  
Date of the order :  
Order status :  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 60: Billing (Prepaid) | Unable to Recharge Online Troubleshooting

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unable to Recharge Online Troubleshooting

### Sub-Issue

N/A

### Notes

Notes  
Open UI Mandatory Checks:  
1. Verify if MSISDN is still active in Open UI  
2. Verify if the recharge was made successfully but it's wrong customer perception.   
  
Probing:  
1. Verify Recharge Type, Value and Date.  
2. Verify any error message appears upon recharging online.  
3. Verify which credit card /payment method was used during the payment.  
  
Troubleshooting Steps:  
1. Read the error message upon recharging online as it will provide the exact reason for the error.  
2. Query MSISDN on Siebel and check if it is still active or not. If YES, proceed with the below.  
3. Check for any communicated outage on online recharges.  
4. Advise customer to double check the payment details as well.  
5. You may ask the customer to restart the session or their handset and try recharging again.  
6. If no progress, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Billing Profile

### TT Template

Issue: Unable to Recharge Online  
MSISDN :  
Account Number :  
Plan:  
Recharge Type:  
Recharge Value:  
Reload Date :  
Error received during recharge:  
Was there any communicated outages related to online recharge (Yes/No)?:  
Is MSISDN still active in Vodafone Network (Yes/No)?:  
Did the customer receive the balance ( Check RTB ) (Yes or No):  
Are the payment details correct (Yes/No)?:  
Did the customer try to restart the session/handset (Yes/No)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 61: Billing (Prepaid) | VAS Charges Dispute | Yes

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

VAS Charges Dispute

### Sub-Issue

Yes

### Notes

Notes  
1. Validate security, security in attachments. NotesNotes  
1.      Check the attachment  of TIMWE Portal   
1. Are you able to check the VAS name & date where customer is raising the dispute?  
   
 Click here to view how to check VAS Charges- VAS types -Purchase channelNotes  
1.      Check the attachment  of TIMWE Portal

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Missing Credit

### TT Template

VAS Complaint - (Service name)  
Issue: Cannot to See Details for Service  
MSISDN:  
Name:  
Service & Merchant Name:  
Amount:  
Error:  
Date & Time :  
Attachment of Error ( Mandatory ):  
Additional Comments :  
*Note ask the customer to remove DOB.

---

## Row 62: Billing (Prepaid) | VAS Charges Dispute | Yes

### Ticket Type

Billing (Prepaid)

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

VAS Charges Dispute

### Sub-Issue

Yes

### Notes

Notes  
1. Validate security, security in attachments. NotesNotes  
1.      Check the attachment  of TIMWE Portal   
1. Are you able to check the VAS name & date where customer is raising the dispute?  
   
 Click here to view how to check VAS Charges- VAS types -Purchase channelNotes  
1.      Check the attachment  of TIMWE Portal

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Missing Credit

### TT Template

VAS Complaint - (Service type)  
Issue: Unable to Unsubscribe and Blacklist  
Customer  
MSISDN:  
Name:  
Service & Merchant Name:  
Amount:  
Period of Charges:  
Error:  
Date & Time :  
Attachment of Error ( Mandatory ):  
Additional Comments :

---

## Row 63: Channel Complaints | Care Agent | Care - Offshore

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

Care Agent

### Sub-Issue

Care - Offshore

### Notes

If Customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
Check the activity left by agent on the same date of the complaint to check if the this issue was mentioned in the activity.  
If issue related to Order or TT is not raised , check Order History & TT tab on the same date of the complaint to check if the order was cancelled or TT is raised wrongly  
If Customer is disputing an agent behavior, please proceed to raise the TT

### Source

Customer

### TT Category

Channel Complaint

### Area

Call Center

### Sub-Area

Offshore

### TT Template

Channel Related Complaint –  Offshore Customer Care   
  
Issue:  
  
MSISDN:  
  
Account #:  
  
Alternate Contact Number:  
  
Agent Name:  
  
Siebel ID (Interacted with the customer):  
  
Activity Number (Interaction Number):  
  
Interaction Type (Chat, SM, Calls)  
  
Date of Interaction:  
  
Preferred Time of Call-back:  
  
Attachments if any:   
  
Customer Requested action/solution:  
  
 Additional Comments:

---

## Row 64: Channel Complaints | Care Agent | Care - Doha-Onshore

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

Care Agent

### Sub-Issue

Care - Doha-Onshore

### Notes

If Customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
Check the activity left by agent on the same date of the complaint to check if the this issue was mentioned in the activity.  
If issue related to Order or TT is not raised, check Order History & TT tab on the same date of the complaint to check if the order was cancelled or TT is raised wrongly  
If Customer is disputing an agent behavior, please proceed to raise the TT

### Source

Customer

### TT Category

Channel Complaint

### Area

Call Center

### Sub-Area

OnShore

### TT Template

Channel Related Complaint –  Customer Care (Doha)   
  
Issue:  
  
MSISDN:  
  
Account #:  
  
Alternate Contact Number:  
  
Agent Name:  
  
Siebel ID (Interacted with the customer):  
  
Activity Number (Interaction Number):  
  
Interaction Type (Chat, SM, Calls)  
  
Date of Interaction:  
  
Preferred Time of Call-back:  
  
Attachments if any:  
  
Customer Requested action/solution:  
  
Additional Comments:

---

## Row 65: Channel Complaints | Tele-Sales/Retention | Telesales

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

Tele-Sales/Retention

### Sub-Issue

Telesales

### Notes

If Customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
Check the activity left by telesales team/retention team to see if the offer was mentioned in the activity  
Check CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF)  
If yes: Raise the TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
If no: advise the customer that this offer not mentioned in the CAF & If customer still insist, please proceed to raise the TT  
. Scanned copy of customer physical QID is attached in OpenUI on the same date of activation.  
Signature in the CAF matches the customer signature In QID.   
If Customer is disputing an agent behavior, please proceed to raise the TT

### Source

Customer

### TT Category

Channel Complaint

### Area

Telesales

### Sub-Area

Onshore or Offshore

### TT Template

Channel Related Complaint –  Telesales  
  
Issue:  
  
MSISDN:  
  
Account #:  
  
Alternate Contact Number:  
  
Agent Name:  
  
Siebel ID (Interacted with the customer):  
  
Activity Number (Interaction Number):  
  
Interaction Type (Chat, SM, Calls)  
  
Date of Interaction:  
  
Preferred Time of Call-back:  
  
Attachments if any:  
  
Customer Requested action/solution:  
  
Additional Comments:

---

## Row 66: Channel Complaints | Tele-Sales/Retention | Retention

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

Tele-Sales/Retention

### Sub-Issue

Retention

### Notes

If Customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below point first  
  
1. Check  Retention TT resolution & the activity left by retention team to see if the offer was mentioned in the activity or in the TT closure /resolution.  
  
if Customer is disputing an agent behavior, please proceed to raise the TT

### Source

Customer

### TT Category

Channel Complaint

### Area

Retention

### Sub-Area

Onshore or Offshore

### TT Template

Channel Related Complaint –  Retention   
  
Issue:  
  
MSISDN:  
  
Account #:  
  
Alternate Contact Number:  
  
Agent Name:  
  
Siebel ID (Interacted with the customer):  
  
Activity Number (Interaction Number):  
  
Interaction Type (Chat, SM, Calls)  
  
Date of Interaction:  
  
Preferred Time of Call-back:  
  
Attachments if any:   
  
Customer Requested action/solution:   
  
Additional Comments:

---

## Row 67: Channel Complaints | Fulfilment/MNP

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

Fulfilment/MNP

### Sub-Issue

N/A

### Notes

Fulfillment team in certain cases are activating numbers wherein sales (direct sales & mass-market ) could not complete the order due to limited failure scenarios. However frontliners should raise the channel  TT against the sales agent not the fulfillment agent .  
  
If Customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF)  
If yes: Raise the TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
If no: advise the customer that this offer not mentioned in the CAF & If customer still insist , please proceed to raise the TT  
Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
Signature in the CAF matches the customer signature In QID.  
Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provsioining orders are created by fullfillment as sales could not complete the order)  
If Customer is disputing an agent behavior, please proceed to raise the TT

### Source

Customer

### TT Category

Channel Complaint

### Area

Fulfilment

### Sub-Area

Mobile

### TT Template

Channel Related Complaint – Fulfilment/MNP  
  
Issue:  
  
MSISDN:  
  
Account #:  
  
Alternate Contact Number:  
  
Agent Name:  
  
Siebel ID:  
  
Activity Number (Interaction Number):  
  
Interaction Type:  
  
Date of Interaction:  
  
Preferred Time of Call-back:  
  
Attachments if any:   
  
Customer Requested action/solution:   
  
Additional Comments:

---

## Row 68: Channel Complaints | Collection Related | Rdue Collection Call

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

Collection Related

### Sub-Issue

Rdue Collection Call

### Notes

N/A

### Source

Customer

### TT Category

Channel Complaint

### Area

Collection

### Sub-Area

Collection

### TT Template

Channel Related Complaint – Collection  
  
Issue:  
  
MSISDN:  
  
Account #:  
  
Alternate Contact Number:  
  
Agent Name:  
  
Siebel ID:  
  
Activity Number (Interaction Number):  
  
Interaction Type:  
  
Date of Interaction:  
  
Preferred Time of Call-back:  
  
Attachments if any:   
  
Customer Requested action/solution:   
  
Additional Comments:

---

## Row 69: Channel Complaints | Collection Related | Collection SMS related Complaint

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

Collection Related

### Sub-Issue

Collection SMS related Complaint

### Notes

N/A

### Source

Customer

### TT Category

Channel Complaint

### Area

Collection

### Sub-Area

Collection SMS

### TT Template

Issue: SMS from collections   
  
MSISDN:  
  
Account #:  
  
Cust. called from which number?  
  
Preferred Time of Call-back:  
  
SMS details ( date & time ):  
  
Type of SMS (Whatsapp/Normal):  
  
Content (attach screenshot) of the SMS:  
  
Describe Complaint:  
  
Short description of SMS in case screen shot can’t be provided:  
  
Compliant Summary:  
  
Customer Requested action/solution:

---

## Row 70: Channel Complaints | Collection Related | 365+ Settlement adjustment not passed

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

Collection Related

### Sub-Issue

365+ Settlement adjustment not passed

### Notes

Check adjustment tab and bulk adjustment tab to check if adjustment was posted .  
Check if there is any TT was raised for the same and its resolution (if there is any)  
if there is not adjustment posted , please proceed with below TT

### Source

Customer

### TT Category

Channel Complaint

### Area

Collection

### Sub-Area

Collection

### TT Template

Channel Related Complaint – Collection  
  
Issue:  
  
MSISDN:  
  
Account #:  
  
Alternate Contact Number:  
  
Agent Name:  
  
Siebel ID:  
  
Activity Number (Interaction Number):  
  
Interaction Type:  
  
Date of Interaction:  
  
Preferred Time of Call-back:  
  
Attachments if any:   
  
Customer Requested action/solution:   
  
Additional Comments:

---

## Row 71: Channel Complaints | Retail/Kisok | Retail

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

Retail/Kisok

### Sub-Issue

Retail

### Notes

If Customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF)  
If yes: Raise the TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
If no: advise the customer that this offer not mentioned in the CAF & If customer still insist , please proceed to raise the TT  
Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
Signature in the CAF matches the customer signature In QID.  
If Customer is disputing an agent behavior, please proceed to raise the TT

### Source

Customer

### TT Category

Channel Complaint

### Area

Retail

### Sub-Area

Store Name

### TT Template

Channel Related Complaint - Retail  
  
Store Name:   
  
Issue:  
  
MSISDN:  
  
Account #:  
  
Alternate Contact Number:  
  
Agent Name:  
  
Siebel ID (Interacted with the customer):  
  
Activity Number/Interaction Number:  
  
Interaction Type:  
  
Date of Interaction:  
  
Preferred Time of Call-back:  
  
Attachments if any:   
  
Customer Requested action/solution:  
  
Additional Comments:

---

## Row 72: Channel Complaints | Retail/Kisok | Franchise/KIOSK

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

Retail/Kisok

### Sub-Issue

Franchise/KIOSK

### Notes

If Customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF)  
If yes: Raise the TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
If no: advise the customer that this offer not mentioned in the CAF & If customer still insist , please proceed to raise the TT  
Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
Signature in the CAF matches the customer signature In QID.  
Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provsioining orders are created by fullfillment as sales could not complete the order).  
If Customer is disputing an agent behavior, please proceed to raise the TT

### Source

Customer

### TT Category

Channel Complaint

### Area

Franchise OR KIOSK

### Sub-Area

Name of Franchise or KIOSK

### TT Template

Channel Related Complaint – Franchise/KIOKS  
  
Store Name:  
  
Mandatory Product name:   
  
Issue:  
  
MSISDN:  
  
Account #:  
  
Alternate Contact Number:  
  
Agent Name:  
  
Siebel ID (Interacted with the customer):  
  
Activity Number/Interaction Number:  
  
Interaction Type:  
  
Date of Interaction:  
  
Preferred Time of Call-back:  
  
Attachments if any:   
  
Customer Requested action/solution:

---

## Row 73: Channel Complaints | Direct Sales | Direst Sales - Voice

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

Direct Sales

### Sub-Issue

Direst Sales - Voice

### Notes

If Customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF)  
If yes: Raise the TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
If no: advise the customer that this offer not mentioned in the CAF & If customer still insist , please proceed to raise the TT  
Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
Signature in the CAF matches the customer signature In QID.  
Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provsioining orders are created by fullfillment as sales could not complete the order)  
If Customer is disputing an agent behavior, please proceed to raise the TT

### Source

Customer

### TT Category

Channel Complaint

### Area

Direct Sales

### Sub-Area

Select the Direct Sales Team Name

### TT Template

Channel Related Complaint – Direct Sales - Voice  
  
Store Name:  
  
Mandatory Product name:   
  
Issue:  
  
MSISDN:  
  
Account #:  
  
Alternate Contact Number:  
  
Agent Name:  
  
Siebel ID (Interacted with the customer):  
  
Activity Number/Interaction Number:  
  
Interaction Type:  
  
Date of Interaction:  
  
Preferred Time of Call-back:  
  
Attachments if any:   
  
Customer Requested action/solution:

---

## Row 74: Channel Complaints | Direct Sales | Direst Sales - Home Internet

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

Direct Sales

### Sub-Issue

Direst Sales - Home Internet

### Notes

If Customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF)  
If yes: Raise the TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
If no: advise the customer that this offer not mentioned in the CAF & If customer still insist , please proceed to raise the TT  
Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
Signature in the CAF matches the customer signature In QID.  
Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provsioining orders are created by fullfillment as sales could not complete the order)  
If Customer is disputing an agent behavior, please proceed to raise the TT

### Source

Customer

### TT Category

Channel Complaint

### Area

Direct Sales

### Sub-Area

Select the Direct Sales Team Name

### TT Template

Channel Related Complaint –  Direct Sales (Home Internet)  
  
Mandatory Product name:   
  
Issue:  
  
MSISDN:  
  
Account #:  
  
Alternate Contact Number:  
  
Agent Name:  
  
Siebel ID (Interacted with the customer):  
  
Activity Number (Interaction Number):  
  
Interaction:  
  
Date of Interaction:  
  
Preferred Time of Call-back:  
  
Attachments if any:   
  
Customer Requested action/solution:   
  
Additional Comments:

---

## Row 75: Channel Complaints | Mass Market | Mass Market

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

Mass Market

### Sub-Issue

Mass Market

### Notes

If Customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF)  
If yes: Raise the TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
If no: advise the customer that this offer not mentioned in the CAF & If customer still insist , please proceed to raise the TT  
Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
Signature in the CAF matches the customer signature In QID.  
Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provsioining orders are created by fullfillment as sales could not complete the order)  
If Customer is disputing an agent behavior, please proceed to raise the TT

### Source

Customer

### TT Category

Channel Complaint

### Area

Mass Market

### Sub-Area

Onshore or Offshore

### TT Template

Channel Related Complaint – Mass Market  
  
Store Name:  
  
Mandatory Product name:   
  
Issue:  
  
MSISDN:  
  
Account #:  
  
Alternate Contact Number:  
  
Agent Name:  
  
Siebel ID (Interacted with the customer):  
  
Activity Number/Interaction Number:  
  
Interaction Type:  
  
Date of Interaction:  
  
Preferred Time of Call-back:  
  
Attachments if any:   
  
Customer Requested action/solution:

---

## Row 76: Channel Complaints | Fraud Activation | Mandatory Guide Lines

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

Fraud Activation

### Sub-Issue

Mandatory Guide Lines

### Notes

Activation Guidelines:  
  
·        It is mandatory that Customer must be 18 years and above to be eligible for a connection.  
  
Note: In case of exceptions, minors can be given connection upon approval from Supreme Judicial Council and Customer Data Management team.  
  
Original physical ID (QID/Passport/GCC ID/Diplomatic ID) to be provided for Prepaid / Postpaid mobile activation.  
ID expiry date to be valid and not expired on the physical ID provided by the customer.  
The owner of the ID to be physically present at the point of registration for all activations apart from eKYC  
Note: In the absence of customer, the representative who takes connection must provide a Power of Attorney (POA) or authorization letter from Ministry of Justice with customer’s QID copy.  
  
Customer signature taken on Customer Application Form &/ other needed documents must match the signature on the provided ID proof.  
System Validations:  
  
Must not be Blacklisted in the System.  
Has not reached maximum of number of connections allowed.  
ID is successfully validated in MOI.

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 77: Channel Complaints | Collections - Clearance Letter | Escalation Matrix

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

Collections - Clearance Letter

### Sub-Issue

Escalation Matrix

### Notes

Escalation Matrix:  
Check the attached link to know the SLA & Escalation Matrix for Fraud Activation Disputes.

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 78: Channel Complaints | Winback - Outstanding amount 100% waiver | Raise TT

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

Winback - Outstanding amount 100% waiver

### Sub-Issue

Raise TT

### Notes

Agent Checklist :-  
  
1. CAF (customer application form) is signed and attached to OpenUI.  
2. Number is activated with QID(Qatar ID).  
3. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
4. Signature in the CAF is matching the customer signature In QID.  
  
Note: If customer still insist despite the signature is matching, please proceed to raise a ticket.  
  
Activation Guidelines :-   
Check the mandatory Guidelines that must be followed for Prepaid, Postpaid, and Fixed Line Activations.  
  
Agent Script: Check the attachment to view Agent Script for Fraud Activation Dispute.  
Agent can raise TT if it's matching below scenarios.  
1. If there is no CAF/QID found under attachment’s tab.  
2. If the original QID was not captured/attached in OpenUI.  
3. If signature does not match with CAF & QID.  
   
Important :- The service number (MSISDN) should be immediately barred in OpenUI to avoid misuse of the service. Add a full-service bar in OpenUI after customer verification. . Click here for steps.  
  
Agent Script:- Click Here to view Agent Script for Fraud Activation Dispute.

### Source

Customer

### TT Category

Channel Complaint

### Area

To be changed based on the channel (Care Agent- Telesales & retention – Fulfillment & MNP- Collection related – Retail & Kiosk – Direct Sales- Mass Market)

### Sub-Area

Team Names i.e. Onshore or Offshore, Landmark, DFC etc.

### TT Template

Issue: Fraud Activation Dispute  
MSISDN:  
Plan:  
Date of Activation:  
Sales Agent:  
Activation order creator Siebel ID:  
Outlet ID:  
Outlet Name:  
ECR User ID:  
CAF attached ( Yes / No )  
There is a usage on the number ( Yes / No )  
Signature matching QID and CAF (Yes /No )  
If Postpaid-there is Payment on the Number( Yes/No)  
Physical Scan of QID attached : ( Yes / No )  
Total amount of bills/usage needs to be adjusted QAR :  
Preferred Time of Call-back:  
Attachments if any:  
Customer Requested action/solution:  
Additional Comments:

---

## Row 79: Channel Complaints | MNP Digital Complaint | Delayed SIM Delivery

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

MNP Digital Complaint

### Sub-Issue

Delayed SIM Delivery

### Notes

N/A

### Source

Customer

### TT Category

Channel Complaint

### Area

Telesales

### Sub-Area

Onshore or Offshore

### TT Template

Channel Related Complaint –  Telesales  
  
Issue: Digital MNP SIM Delivery delay  
  
MSISDN :  
  
Customer QID:  
  
Account #:  
  
Alternate Contact Number:  
  
Agent Name:  
  
Siebel ID (Interacted with the customer):  
  
Activity Number (Interaction Number):  
  
Interaction Type (Chat, SM, Calls)  
  
Date of Interaction:  
  
Preferred Time of Call-back:  
  
Attachments if any:  
  
Customer Requested action/solution:  
  
Additional Comments:

---

## Row 80: Channel Complaints | MNP Digital Complaint | Incorrect SIM serial delivered

### Ticket Type

Channel Complaints

### General notes

Notes  
Below are the scenarios of raising Channel TT  
  
1. Agent Behavior :- Rude, Lack of willingness to help, Promised action not completed, etc.  
  
2. Sales Related Complaint:- Fraud activation claim, misleading sales, incorrect promotion promised, after sales support, etc.  
  
3. Port-In related complaint:- Incorrect plan activated, discount not provided, etc  
  
4. Collection related complaint:- Rude/Abusive behavior over call, Incorrect collection related SMS, 365+ settlement adjustment not passed by Collection agent.  
  
5. Retail/Franchise/Kiosk:- Rude behavior, incorrect/ False promise, etc by Retail Stores/Franchise/Kiosk.  
  
6. Fraud Activation:- Customer is claiming that a service or a number was activated under their QID without their knowledge, consent, or request.  
  
Important Note: - For any sales complaint, If customer is disputing a promise that is not fulfilled such as (discount not added- benefits are not the same as promised) agent should validate below points first  
  
1. CAF (customer application form) is signed and attached in OpenUI (check the offer /extra benefits if mentioned in the CAF and the outlet ID in last page of  the CAF)  
  
·        If yes: Raise TT to the sales agent whose ID mentioned in the CAF to add the missed discount/offer/benefit.  
  
·         If not: advise the customer that this offer not mentioned in the CAF & If customers still insist, please proceed to raise the TT  
  
2. Scanned copy of customer physical QID is attached in OpenUI in the same date of activation.  
  
3. Signature in the CAF matches the customer signature In QID.  
  
4. Check the comment filed in the provisioning order to find out the outlet ID and sales agent ID to raise it against right channel (some provisioning orders are created by fulfillment as sales could not complete the order due to limited failure scenarios).  
  
Who will handle the Channel TT: For any dispute or concerns, agent must raise a channel ticket. Each channel will be responsible of handling the Trouble Ticket once it’s assigned to them. The expectations is to investigate, provide follow up when needed, provide resolution, and contact customer within 24 to 48 hours for COPS and 3 to 5 days for all Sales teams. It’s also important to provide updates in the App Resolution section since these complaints reflect My Vodafone App.  
  
- Please check the attached file (Vodafone User ID) to identify the agent’s LOB. If user doesn’t exist search with outlet ID in file “Outlet IDs”.  
- Copy the Open UI agent ID from the sales order, then search for it in the file to determine the correct LOB against which the TT should be raised.

### Issue

MNP Digital Complaint

### Sub-Issue

Incorrect SIM serial delivered

### Notes

N/A

### Source

Customer

### TT Category

Channel Complaint

### Area

Telesales

### Sub-Area

Onshore or Offshore

### TT Template

Channel Related Complaint –  Telesales  
  
Issue: Incorrect SIM serial delivered  
  
MSISDN :  
  
Customer QID:  
  
Account #:  
  
Alternate Contact Number:  
  
Agent Name:  
  
Siebel ID (Interacted with the customer):  
  
Activity Number (Interaction Number):  
  
Interaction Type (Chat, SM, Calls)  
  
Date of Interaction:  
  
Preferred Time of Call-back:  
  
Attachments if any:  
  
Customer Requested action/solution:  
  
Additional Comments:

---

## Row 81: Credit & Collection Request | Collections Related-Technical TT | Blacklist not auto removed

### Ticket Type

Credit & Collection Request

### General notes

N/A

### Issue

Collections Related-Technical TT

### Sub-Issue

Blacklist not auto removed

### Notes

N/A

### Source

Customer

### TT Category

Requests

### Area

Account Management

### Sub-Area

Collections

### TT Template

Request: Blacklist Not Removed Due to System Glitch  
  
Account #:  
  
QID No:  
  
Overdue Amount:   
  
Are there any billing profiles (check all accounts under the QID) with overdue balances? - Y/N  
  
Reason mentioned on Siebel for BL - (Eg: Blacklisted due to unpaid bills/Refer to Corporate Security etc)  
  
QID is incorrectly blacklisted – Y/N

---

## Row 82: Credit & Collection Request | Collections Related-Technical TT | Credit limit reset

### Ticket Type

Credit & Collection Request

### General notes

N/A

### Issue

Collections Related-Technical TT

### Sub-Issue

Credit limit reset

### Notes

N/A

### Source

Customer

### TT Category

Requests

### Area

Account Management

### Sub-Area

Collections

### TT Template

Request: Credit Limit Reset (credit limit is 0 due to system glitch)  
  
MSISDN:  
  
Account #:  
  
Request Description:

---

## Row 83: Credit & Collection Request | Collections Related-Technical TT | Credit Limit Increase

### Ticket Type

Credit & Collection Request

### General notes

N/A

### Issue

Collections Related-Technical TT

### Sub-Issue

Credit Limit Increase

### Notes

N/A

### Source

Customer

### TT Category

Requests

### Area

Account Management

### Sub-Area

Collections

### TT Template

Request: Credit Limit Increase  
  
MSISDN:  
  
Account #:  
  
Request Description:

---

## Row 84: Credit & Collection Request | Collections Related-Technical TT | HRN Credit Limit Increase Request

### Ticket Type

Credit & Collection Request

### General notes

N/A

### Issue

Collections Related-Technical TT

### Sub-Issue

HRN Credit Limit Increase Request

### Notes

Frontliners should make sure of the below before raising the TT  
  
Customer should not have any pending dues (including current month)  
An active account (no OG bar, IC bar & PYN)  
No VAS usage in last 3 months bills (billed + unbilled)

### Source

Customer

### TT Category

Requests

### Area

Account Management

### Sub-Area

Collections

### TT Template

Request: Credit Limit Increase  
  
MSISDN:  
  
Account #:

---

## Row 85: Credit & Collection Request | Collections Related -Non Technical TT | Rude - Collection Call

### Ticket Type

Credit & Collection Request

### General notes

N/A

### Issue

Collections Related -Non Technical TT

### Sub-Issue

Rude - Collection Call

### Notes

3 Working days

### Source

Customer

### TT Category

Requests

### Area

Account Management

### Sub-Area

Collections

### TT Template

Issue: Rude Collection Call  
  
MSISDN:  
  
Account #:  
  
Cust. called from which number?  
  
Preferred Time of Call-back:  
  
DCA date and time of the call:  
  
DCA Caller ID:  
  
Name of the collection agent:  
  
Compliant Summary:  
  
Customer Requested action/solution:

---

## Row 86: Credit & Collection Request | Collections Related -Non Technical TT | Collections SMS related Complaints

### Ticket Type

Credit & Collection Request

### General notes

N/A

### Issue

Collections Related -Non Technical TT

### Sub-Issue

Collections SMS related Complaints

### Notes

3 Working days

### Source

Customer

### TT Category

Complaints

### Area

Channel Complaints

### Sub-Area

Collections

### TT Template

Issue: SMS from Collections  
  
MSISDN:  
  
Account #:   
  
Cust. called from which number?  
  
Preferred Time of Call-back:  
  
SMS details ( date & time ):  
  
Type of SMS (WhatsApp/Normal):  
  
Content (attach screenshot) of the SMS:  
  
Describe Complaint:  
  
Short description of SMS in case screen shot can’t be provided:  
  
Compliant Summary:  
  
Customer Requested action/solution:

---

## Row 87: Credit & Collection Request | Collections Related -Non Technical TT | 365+ settlement adjustment not passed

### Ticket Type

Credit & Collection Request

### General notes

N/A

### Issue

Collections Related -Non Technical TT

### Sub-Issue

365+ settlement adjustment not passed

### Notes

3 Working daysIf customer paid in last 10 days then do not raise TT, as adj. will be posted within 15 days after payment.

### Source

Customer

### TT Category

Complaints

### Area

Channel Complaints

### Sub-Area

Collections

### TT Template

Issue: 365+ Settlement adjustment not passed  
  
MSISDN:  
  
Account #:   
  
QID#:  
  
Cust. called from which number?  
  
Preferred Time of Call-back:  
  
When customer paid:  
  
Name of the collection agent:  
  
Compliant Summary:  
  
Customer Requested action/solution:

---

## Row 88: Credit & Collection Request | Collections Related -Non Technical TT | Winback - outstanding amount 100 % waiver

### Ticket Type

Credit & Collection Request

### General notes

N/A

### Issue

Collections Related -Non Technical TT

### Sub-Issue

Winback - outstanding amount 100 % waiver

### Notes

N/A

### Source

Customer

### TT Category

Complaints

### Area

Channel Complaints

### Sub-Area

Collections

### TT Template

Issue: Winback - outstanding amount 100 % waiver  
  
Offer Accepted : Pre to Post/Activation/ Port In  
  
MSISDN to be waived off: Mention MSISDN of Pre to Post/Activation/ Port In  
  
Account #:  
  
Outstanding waiver amount :  
  
Requested action/solution: Waive off outstanding for winback

---

## Row 89: Credit & Collection Request | Collections Related -Non Technical TT | Clearance Certificate

### Ticket Type

Credit & Collection Request

### General notes

N/A

### Issue

Collections Related -Non Technical TT

### Sub-Issue

Clearance Certificate

### Notes

Any other concern out of the scope of credit and collections will not be accept it. TT should be raised only if customer requests for Clearance certificate to be submitted to QCB/Court/Employer/Home move.

### Source

Customer

### TT Category

Requests

### Area

Account management

### Sub-Area

Collections

### TT Template

Request: Customer wants Clearance Certificate  
  
MSISDN:  
  
QID #:  
  
Alternate Contact Number:  
  
Update copy of QID in account: (Attachment)  
  
Reason of request (QCB/Court/Employer/Home move):  
  
Comments:

---

## Row 90: Credit & Collection Request | Collections Related -Non Technical TT | 2nd PTP

### Ticket Type

Credit & Collection Request

### General notes

N/A

### Issue

Collections Related -Non Technical TT

### Sub-Issue

2nd PTP

### Notes

A TT must be raised in the below format using the correct LOV provided below.  
It will not be eligible for new customers i.e., if customer has not made a single payment since activation.    
It is not eligible on suspended MSISDNs, if customer insists on activating the line to make a bill payment, then an exceptional approval will be allowed for 1 day only.  
Exceptions will be given by credit & collections team on a case-by-case basis.

### Source

Customer

### TT Category

Requests

### Area

Account management

### Sub-Area

Collections

### TT Template

Request: Customer wants 2nd PTP  
  
MSISDN:  
  
Bill Cycle:  
  
OG barred or IC barred?:  
  
Account Number:  
  
Number of days PTP needed:  
  
Why is customer requesting for 2nd PTP?:  
  
When is the customer promising to make the payment (Enter date):

---

## Row 91: Credit & Collection Request | Collections Related -Non Technical TT | Call back from collections team

### Ticket Type

Credit & Collection Request

### General notes

N/A

### Issue

Collections Related -Non Technical TT

### Sub-Issue

Call back from collections team

### Notes

Please mention the reason whether requesting discount (Bills should be >365 days)/Promised that line will be opened after old bill amount is paid/Promised to disconnect but not disconnected/Any other collection related enquires please specify.

### Source

Customer

### TT Category

Requests

### Area

Account management

### Sub-Area

Collections

### TT Template

Request: Customer Wants Call Back  
  
MSISDN:  
  
QID #:  
  
Account #:  
  
Customer called from which number?:  
  
Alternate Contact Number:  
  
Reason for call back needed:

---

## Row 92: Credit & Collection Request | Collections Related -Non Technical TT | Exceptional request - More than 2 postpaid (Consumer)

### Ticket Type

Credit & Collection Request

### General notes

N/A

### Issue

Collections Related -Non Technical TT

### Sub-Issue

Exceptional request - More than 2 postpaid (Consumer)

### Notes

Note: Check the number of connections rules before raising TT CLICK HERE

### Source

Customer

### TT Category

Requests

### Area

Account management

### Sub-Area

Collections

### TT Template

Request: Customer reached allowed number of postpaid connections and is requesting for additional connections  
  
Account #:  
  
QID:  
  
Nationality:  
  
Expat/Qatari:  
  
Total No of Connections Prepaid within QID:  
  
Total No of connections Postpaid within QID:  
  
Customer Requested action/solution:

---

## Row 93: Credit & Collection Request | Collections Related -Non Technical TT | Cheque Payment Collection

### Ticket Type

Credit & Collection Request

### General notes

N/A

### Issue

Collections Related -Non Technical TT

### Sub-Issue

Cheque Payment Collection

### Notes

This process is for customers who contact the Contact Centre and wish to pay their bills via cheque and they cannot visit the store.  
  
TT to be raised when a customer contacts the contact centre and wishes to pay via cheque.  
Collection Team will then arrange with the DSA Collection team for them to arrange the customer visit and cheque collection appointment.  
Cheque value must be above 1000 QR

### Source

Customer

### TT Category

Requests

### Area

Account management

### Sub-Area

Collections

### TT Template

Request: Cheque Collection Request  
  
MSISDN:  
  
Customer Name:  
  
QID #  
  
Alternate Contact Number:  
  
Date of Interaction:  
  
Preferred Time of Appointment:  
  
Comments:

---

## Row 94: Credit & Collection Request | Collections Related -Non Technical TT | KID in Use

### Ticket Type

Credit & Collection Request

### General notes

N/A

### Issue

Collections Related -Non Technical TT

### Sub-Issue

KID in Use

### Notes

Attach contract copy of the new customer along with metrash photo

### Source

Customer

### TT Category

Requests

### Area

Account management

### Sub-Area

Collections

### TT Template

Request: New customer wants to take a connection in a location where existing KID is in use  
  
Old customer Details:  
  
Old customer Name:  
  
Old Customer contact number:  
  
Fixed MSISDN:  
  
Status: (Active/Suspended)  
  
Outstanding bill:  
  
Suspended Reason: (Collections/PYN Suspension)  
  
Suspended since: (Mention Month and Year)  
  
Old customer QID:  
  
KID:  
  
Comments:  
  
New Customer Details:  
  
New customer Name:  
  
New customer QID:

---

## Row 95: Digital Parking Service | Unable to Activate Digital Valet Pass

### Ticket Type

Digital Parking Service

### General notes

N/A

### Issue

Unable to Activate Digital Valet Pass

### Sub-Issue

N/A

### Notes

Issue: Customer is eligible for Digital Valet but unable to subscribe to it.  
  
Troubleshooting  
  
1.         Validate if the customer eligible for the digital valet (based on plan/add on) in OpenUI.  
  
2.         Request the customer of the error message received/issue faced when they attempted to activate the Digital Valet on the app, capture the error and raise TT

### Source

Customer

### TT Category

Complaints

### Area

iPass

### Sub-Area

Subscription

### TT Template

Issue: Digital Valet - Unable to Activate Digital Valet  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Error Message or Issue Faced:  
  
Which Screen/Section did the error or issue appear?  
  
Timestamp of Error/issue:  
  
Error Screenshot (Mandatory):  
  
User ID (Mandatory) :  
  
The pass that the customer should have (Mandatory):  
  
Confirmation if the customer has ported out and ported back in (Mandatory):  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY) :  
  
Comments (MANDATORY):

---

## Row 96: Digital Parking Service | Unable to Redeem Digital Valet Voucher

### Ticket Type

Digital Parking Service

### General notes

N/A

### Issue

Unable to Redeem Digital Valet Voucher

### Sub-Issue

N/A

### Notes

Issue: Customer is subscribed to Digital Valet but when they try to redeem a voucher they are unable to proceed.  
  
Troubleshooting  
  
1.         Validate if the customer eligible for the digital valet (based on plan/add on) in OpenUI  
  
2.        Request the customer of the error message received/issue faced when they attempted to activate the Digital Valet on the app, capture the error and raise TT

### Source

Customer

### TT Category

Complaints

### Area

iPass

### Sub-Area

Redemption

### TT Template

Issue: Digital Valet - Unable to Redeem Offer  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Offer the customer is trying to redeem:  
  
Merchant/Store:  
  
Error Message or Issue Faced:  
  
Which Screen/Section did the error or issue appear?  
  
Timestamp of Error/issue:  
  
Error Screenshot (Mandatory):  
  
User ID (Mandatory) :  
  
The pass that the customer should have (Mandatory):  
  
Confirmation if the customer has ported out and ported back in (Mandatory):  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY):  
  
Comments (MANDATORY):

---

## Row 97: Digital Parking Service | Pass Offer is Redeemed in App, but Merchant is not able to Redeem the Offer

### Ticket Type

Digital Parking Service

### General notes

N/A

### Issue

Pass Offer is Redeemed in App, but Merchant is not able to Redeem the Offer

### Sub-Issue

N/A

### Notes

Issue: Customer has redeemed the offer, but Merchant is not able to provide the offer benefit to the customer.  
  
Troubleshooting  
  
1.         Request customer of the date and time of when they had redeemed the offer.  
  
2.         Raise TT /Escalate to MyBook

### Source

Customer

### TT Category

Complaints

### Area

iPass

### Sub-Area

Merchant

### TT Template

Issue: Digital Valet - Voucher is Redeemed in App but Merchant is not able to Redeem the Offer  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Name of Pass:  
  
Offer the customer is trying to redeem:  
  
Merchant/Store:  
  
Error Message or Issue Faced:  
  
Timestamp of Error/issue:  
  
Error Screenshot (Mandatory):  
  
User ID (Mandatory) :  
  
The pass that the customer should have (Mandatory):  
  
Confirmation if the customer has ported out and ported back in (Mandatory):  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY):  
  
Comments (MANDATORY):

---

## Row 98: Digital Parking Service | Merchant did not Honor Pass Offer or any issues directly related to Merchant

### Ticket Type

Digital Parking Service

### General notes

N/A

### Issue

Merchant did not Honor Pass Offer or any issues directly related to Merchant

### Sub-Issue

N/A

### Notes

Issue: Merchant did not accept the Pass Offer.  
  
Troubleshooting  
  
1.        Escalate directly to the Merchant (see escalation matrix)

### Source

Customer

### TT Category

Complaints

### Area

iPass

### Sub-Area

Merchant

### TT Template

Issue: Digital Valet - Merchant did not Honor Pass Offer or any issues directly related to Merchant  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Offer the customer is trying to redeem:  
  
Merchant/Store:  
  
Merchant Reason for declining service:  
  
Timestamp of Error/issue:  
  
Error Screenshot (Mandatory):  
  
User ID (Mandatory) :  
  
The pass that the customer should have (Mandatory):  
  
Confirmation if the customer has ported out and ported back in (Mandatory):  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY):  
  
Comments (MANDATORY):

---

## Row 99: eShop Order Complaints | Payment completed while no confirmation email / SMS received

### Ticket Type

eShop Order Complaints

### General notes

Notes  
System Check  
1. The agent to ask the customer about the Order Number or Customer QID  
2. Check the order details on OMS by Order Number or QID (Clickhere to check OMS Guide to track the order)  
Then select if order is present In OMS or not?

### Issue

Payment completed while no confirmation email / SMS received

### Sub-Issue

N/A

### Notes

Notes  
Troubleshooting Steps  
  
1. Check OMS with customer QID /order number (Click here to check OMS Guide to track the order)  
  
2. Validate the contact number in OMS entered by the customer during the purchase ( if valid number raise TT below . if number not valid (wrong) number then click here to check script)  
  
3. Validate Email address in OMS entered by the customer during the purchase ( if valid email ID raise TT below. If wrong email, then click here to check script  
  
4.  Check if the confirmation email is in the Junk, if not then raise TT

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Bill Delivery

### TT Template

TT Template  
  
Issue: eShop Confirmation Email /SMS not Received  
  
QID number:  
  
Oder number (if any):  
  
Email address:  
  
Phone number:  
  
Purchased number:  
  
Prepaid/post-paid (If SIM):  
  
Device model /Specification (If device):  
  
Payment reference number:

---

## Row 100: eShop Order Complaints | Yes, It is present in OMS | Yes, There is delay in delivery

### Ticket Type

eShop Order Complaints

### General notes

Notes  
System Check  
1. The agent to ask the customer about the Order Number or Customer QID  
2. Check the order details on OMS by Order Number or QID (Clickhere to check OMS Guide to track the order)  
Then select if order is present In OMS or not?

### Issue

Yes, It is present in OMS

### Sub-Issue

Yes, There is delay in delivery

### Notes

Notes  
Advice the customer with the expected delivery time as per below.  
  
Device: All devices and accessories purchased from eshop will be delivered on the same day within 3 hours (inside Doha) and within 5 hours (outside Doha) if the order is placed before 4PM. All orders after 4PM will be delivered the next day.  
  
SIM: All online sim orders will be delivered on the same day within 2 hours (within Doha) and within 3 hours (outside Doha city) if the order is placed before 7PM. All orders after 7PM will be delivered the next day.

### Source

Customer

### TT Category

Complaint

### Area

General Complaint

### Sub-Area

Others

### TT Template

TT LOV  
  
Source : Customer  
  
TT Category : Complaint  
  
Area : General Complaint  
  
Sub Area : Others  
  
   
  
   
   
  
TT Template  
  
1.Issue – Delay in Delivery (Device)  
  
Confirmation Order Number (mandatory):  
  
Full Name:  
  
QID #:  
  
Mobile #:  
  
Amount:  
  
Date of Purchase:  
  
Device Make and Model:  
  
Device Colour:  
  
Device Capacity:  
  
Accessories and Colour:  
  
Comments:  
  
Delivery Address Information  
  
Building Name/Number  
  
Street Name/Number  
  
Town/City*  
  
Comments:  
  
2.Issue – Delay in Delivery (SIM)  
  
Confirmation Order Number (mandatory):  
  
Full Name:  
  
QID #:  
  
Mobile #:  
  
Amount:  
  
Date of Purchase:  
  
SIM #:  
  
Comments:  
  
Delivery Address Information:  
  
Building Name/Number:  
  
Street Name/Number:  
  
Town/City*:  
  
Comment :  
____________________________________  
  
TT LOV   
  
Source: Customer  
  
TT Category: Requests  
  
Area: Refunds  
  
Sub Area: Online Refund  
  
   
  
3.Issue: Refund/Order Cancellation Request (Device)  
  
Confirmation Order Number (mandatory):  
  
Full Name:  
  
QID #:  
  
Contact Number:  
  
Amount Paid:  
  
Date of Purchase:  
  
Device Make and Model:  
  
Device Colour:  
  
Device Capacity:  
  
Accessories and Colour:  
  
Last 4 digits of card:  
  
Proof of Payment: Not mandatory  
  
(For calls not needed but for chats -good to have that information)  
  
Comments:  
  
   
  
4.Issue: Refund/Order Cancellation Request (SIM)  
  
Confirmation Order Number (mandatory):  
  
Full Name:  
  
QID #:  
  
Contact Number:  
  
Amount Paid:  
  
Date of Purchase:  
  
SIM #:  
  
Last 4 digits of card:  
  
Proof of Payment: Not mandatory  
  
(For calls not needed but for chats -good to have that information)  
  
Comments:  
  
______________________________  
  
TT LOV  
  
Source : Customer  
  
TT Category : Complaint  
  
Area : General Complaint  
  
Sub Area : Others  
  
5. Issue: Wrong item received or missing items   
  
Confirmation Order Number:  
  
Full Name:  
  
QID #:  
  
Contact Number:  
  
Amount Paid:  
  
Date of Purchase:  
  
Date of delivery:  
  
Device Make and Model:  
  
Device Colour:  
  
Device Capacity:  
  
Missing items:/ accessories  
  
Last 4 digits of the card:  
  
Comments:  
  
(mandatory to mention if the free accessories were visible to the customer while purchasing from the website):  
  
Note: *Town or City Options (Doha, Al Rayyan, Al Wakhra, Al Khawr, Dukhan, Al Shamal, Umm Salal, Mesaieed)  
  
For E-shop complaints from an Ooredoo customer kindly raise TT under Vodafone dummy account #9744045491  
  
   
  
Tagging  
  
Type : Complaint  
  
Topic : Account management  
  
Subtopic : Online Order  
  
Area :Online Order  
  
   
Mandatory Information :  
Once you raise the TT, inform the customer about the automated SMS that is sent now (with TT Number)/. Call-back/SMS will be received from the concerned department if more information is required or to give updates on the ticket status.  
  
Script to be informed to Customer :  
  
“ Your TT is created now, you will receive SMS with the Ticket number. This Ticket number is your reference for updates and follow up. Please note that the ticket will be assigned to the concerned department within the coming 4 hours. They will contact you if more information is required and to give you updates regarding the status of the complaint".  
“Do you know you can now check your TT progress from the Vodafone App,  
Go to Vodafone App> Assistance > My Complaints”.

---

## Row 101: eShop Order Complaints | Yes, It is present in OMS | No, There is no delay

### Ticket Type

eShop Order Complaints

### General notes

Notes  
System Check  
1. The agent to ask the customer about the Order Number or Customer QID  
2. Check the order details on OMS by Order Number or QID (Clickhere to check OMS Guide to track the order)  
Then select if order is present In OMS or not?

### Issue

Yes, It is present in OMS

### Sub-Issue

No, There is no delay

### Notes

Notes  
Advice the customer with the expected delivery time as per below.  
  
Device: All devices and accessories purchased from eshop will be delivered on the same day within 3 hours (inside Doha) and within 5 hours (outside Doha) if the order is placed before 4PM. All orders after 4PM will be delivered the next day.  
  
SIM: All online sim orders will be delivered on the same day within 2 hours (within Doha) and within 3 hours (outside Doha city) if the order is placed before 7PM. All orders after 7PM will be delivered the next day.

### Source

Enquiry

### TT Category

Account management

### Area

Online Order

### Sub-Area

Online Order

### TT Template

Mandatory Information :  
Once you raise the TT, inform the customer about the automated SMS that is sent now (with TT Number)/. Call-back/SMS will be received from the concerned department if more information is required or to give updates on the ticket status.

---

## Row 102: eShop Order Complaints | No, It is not present in OMS

### Ticket Type

eShop Order Complaints

### General notes

Notes  
System Check  
1. The agent to ask the customer about the Order Number or Customer QID  
2. Check the order details on OMS by Order Number or QID (Clickhere to check OMS Guide to track the order)  
Then select if order is present In OMS or not?

### Issue

No, It is not present in OMS

### Sub-Issue

N/A

### Notes

N/A

### Source

Customer

### TT Category

Requests

### Area

Refund

### Sub-Area

Cancelled Order/ Others

### TT Template

TT Template  
  
1.Issue: Refund/Order Cancellation Request  
  
Confirmation Order Number:  
  
Full Name:  
  
QID #:  
  
Contact Number:  
  
Amount Paid:  
  
Date of Purchase:  
  
Device Make and Model:  
  
Device Colour:  
  
Device Capacity:  
  
Accessories and Colour:  
  
Last 4 digits of card:  
  
Proof of Payment: Not mandatory:  
  
(For calls not needed but for chats -good to have that information):  
  
Comments:  
  
   
  
2.Issue: eShop Order not Present in OMS (SIM/Service)  
  
Full Name:  
  
QID #:  
  
Contact Number:  
  
Amount Paid:  
  
Date of Purchase:  
  
Number Purchased (MSISDN):  
  
Prepaid or Postpaid:  
  
Last 4 digits of card:  
  
Proof of Payment: Not mandatory  
  
(For calls not needed but for chats -good to have that information)  
  
Comments:  
  
Delivery Address Information:  
  
Building Name/Number:  
  
Street Name/Number:  
  
Town/City*:  
  
Comments:

---

## Row 103: eShop Order Complaints | Change of mind (Device color - Model - Capacity)

### Ticket Type

eShop Order Complaints

### General notes

Notes  
System Check  
1. The agent to ask the customer about the Order Number or Customer QID  
2. Check the order details on OMS by Order Number or QID (Clickhere to check OMS Guide to track the order)  
Then select if order is present In OMS or not?

### Issue

Change of mind (Device color - Model - Capacity)

### Sub-Issue

N/A

### Notes

N/A

### Source

Customer

### TT Category

Requests

### Area

Refund

### Sub-Area

Online Refund

### TT Template

TT Template  
Issue: Refund/Order Cancellation Request (Device)  
Confirmation Order Number (mandatory):  
  
Full Name:  
  
QID #:  
  
Contact Number:  
  
Amount Paid:   
  
Date of Purchase:  
  
Device Make and Model:  
  
Device Colour:  
  
Device Capacity:  
  
Accessories and Colour:  
  
Last 4 digits of card:  
  
Proof of Payment: Not mandatory   
  
(For calls not needed but for chats -good to have that information)  
  
Comments:

---

## Row 104: eSim | Transfer Fail_Still active in Old Phone

### Ticket Type

eSim

### General notes

N/A

### Issue

Transfer Fail_Still active in Old Phone

### Sub-Issue

N/A

### Notes

• Verify if the customer is on the latest iOS  
• Check if a SIM Swap Order is generated  
• If the Order is generated did the Order Complete? (If failed, proceed with Failed Order BAU)  
• Check if there are any open orders for SIM Swap for the MSISDN (in progress orders need to be completed first)  
• Timestamp of attempt  
• Screenshot of Error  
• Raise TT if issue persists  
  
• Alternative Solution: In case customer needs to transfer their SIM to their eSIM only device immediately, the other option would be activating the eSIM via MVA – Log in with their credentials -> select Activate eSIM  -> perform eKYC

### Source

Customer

### TT Category

Complaint

### Area

General Complaint or Vodafone App

### Sub-Area

Products or Others

### TT Template

Issue: eSIM Transfer Fail_Still active in Old phone  
MSISDN  
Old Device:  
New Device:  
iOS Version:  
(Mandatory)Exact Error Message:  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
Screenshot of Error (Mandatory):  
Mandatory Timestamp Of Attempt (Date & Time):  
Alternate contact number:  
Preferred Time for Callback (MANDATORY):  
Comments:

---

## Row 105: eSim | Transfer/SIM Swap Order Failed

### Ticket Type

eSim

### General notes

N/A

### Issue

Transfer/SIM Swap Order Failed

### Sub-Issue

N/A

### Notes

1. Check the fulfilment status of the order.  
2. If it says Failed, DO NOT escalate orders that have been failed ONLY for less than 12 hours.  
  NOTE : SLA for failed orders is 12 hours  
  
Alternative Solution:  In case customer needs to transfer their SIM to their eSIM only device immediately, the other option would be activating the eSIM via MVA – Log in with their credentials -> select Activate eSIM  -> perform eKYC

### Source

Customer

### TT Category

Complaint

### Area

Failed Requests

### Sub-Area

Failed Order

### TT Template

Issue: Failed Order (eSIM Transfer)  
MSISDN :  
Plan:  
Account Number :  
Order# :  
Order Date :  
Order status :  
NOTE: SLA for failed order is 12 Hrs- If the failed Order is still within SLA , please don't raise TT.  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 106: eSim | eSIM Transfer Enterprise Customer Not Eligible Error

### Ticket Type

eSim

### General notes

N/A

### Issue

eSIM Transfer Enterprise Customer Not Eligible Error

### Sub-Issue

N/A

### Notes

• Check if customer has the Apple Magnolia Product Add on  
• If they do not have the Add on, inform them that they need to request access from their Chooser/AM  
• If they have the Add On and they are receiving the error still, capture the timestamp of the attempt and raise a TT

### Source

Customer

### TT Category

Complaints

### Area

General Complaint or Vodafone App

### Sub-Area

Products or Others

### TT Template

Issue: eSIM Transfer Enterprise Customer (not eligible Error)  
MSISDN  
Old Device:  
New Device:  
iOS Version:  
(Mandatory)Exact Error Message:  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
Screenshot of Error (Mandatory):  
Mandatory Timestamp Of Attempt (Date & Time):  
Alternate contact number:  
Preferred Time for Callback (MANDATORY):  
Comments:

---

## Row 107: eSim | Unable to Transfer eSIM Phone Number (Transfer Failed)

### Ticket Type

eSim

### General notes

N/A

### Issue

Unable to Transfer eSIM Phone Number (Transfer Failed)

### Sub-Issue

N/A

### Notes

• Verify if the customer is on the latest iOS  
• Check if a SIM Swap Order is generated  
• If the Order is generated did the Order Complete? (If failed, proceed with Failed Order BAU)  
• Check if there are any open orders for SIM Swap for the MSISDN (in progress orders need to be completed first)  
• Screenshot of Error  
• Timestamp of Attempt:  
• Raise TT if issue persists  
  
Alternative Solution: In case customer needs to transfer their SIM to their eSIM only device immediately, the other option would be activating the eSIM via MVA – Log in with their credentials -> select Activate eSIM  -> perform eKYC

### Source

Customer

### TT Category

Complaints

### Area

General Complaint or Vodafone App

### Sub-Area

Products or Others

### TT Template

Issue: eSIM Transfer Failed  
MSISDN  
Old Device:  
New Device:  
iOS Version:  
(Mandatory)Exact Error Message:  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
Screenshot of Error (Mandatory):  
Mandatory Timestamp Of Attempt (Date & Time):  
Alternate contact number:  
Preferred Time for Callback (MANDATORY):  
Comments:

---

## Row 108: eSim | Unable to Transfer eSIM Phone Number (Transfer Blocked)

### Ticket Type

eSim

### General notes

N/A

### Issue

Unable to Transfer eSIM Phone Number (Transfer Blocked)

### Sub-Issue

N/A

### Notes

• Verify if the customer is on the latest iOS  
• Check if a SIM Swap Order is generated  
• If the Order is generated did the Order Complete? (If failed, proceed with Failed Order BAU)  
• Check if there are any open orders for SIM Swap for the MSISDN (in progress orders need to be completed first)  
• Check if the MSISDN is Suspended – if they are suspended, customer needs to become an Active customer in order to be able to perform the transfer. If they are Active, proceed with next step  
• Screenshot of Error  
• Timestamp of Attempt:  
• Raise TT if issue persists  
  
Alternative Solution:  In case customer needs to transfer their SIM to their eSIM only device immediately, the other option would be activating the eSIM via MVA – Log in with their credentials -> select Activate eSIM  -> perform eKYC

### Source

Customer

### TT Category

Complaints

### Area

General Complaint or Vodafone App

### Sub-Area

Products or Others

### TT Template

Issue: eSIM Transfer Blocked  
MSISDN  
Old Device:  
New Device:  
iOS Version:  
(Mandatory)Exact Error Message:  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
Screenshot of Error (Mandatory):  
Mandatory Timestamp Of Attempt (Date & Time):  
Alternate contact number:  
Preferred Time for Callback (MANDATORY):  
Comments:

---

## Row 109: InstantSIM eKYC | Cannot complete Buy Journey
 [eKYC, MOI, SIM Failure etc]

### Ticket Type

InstantSIM eKYC

### General notes

N/A

### Issue

Cannot complete Buy Journey  
 [eKYC, MOI, SIM Failure etc]

### Sub-Issue

N/A

### Notes

If the issue is about journey [eKYC, MOI, SIM Failure etc], raise TT and advice below:  
For Prepaid, advise customer to visit the nearest store to assist with Prepaid activation  
For Postpaid, raise a Bitrix Lead and advise customer that they will be contacted  
If issue is order related, raise TT

### Source

Customer

### TT Category

Complaints

### Area

My Vodafone App

### Sub-Area

Others

### TT Template

Issue: Instant SIM - Give details of issue in the Buy journey of Instant SIM  
  
Which Step was the Customer at: (Plan Selection, eKYC verification, SIM Options etc)  
  
Error Message : (If any)  
  
SIM Serial:  
  
QID/Passport:  
  
Plan:  
  
Account Number : If available  
  
Alternate Contact number :  
  
Preferred Time for Callback (MANDATORY) :  
  
Comments (MANDATORY)

---

## Row 110: InstantSIM eKYC | Cannot Access Activation URL

### Ticket Type

InstantSIM eKYC

### General notes

N/A

### Issue

Cannot Access Activation URL

### Sub-Issue

N/A

### Notes

If the issue is about journey [eKYC, MOI, SIM Failure etc], raise TT and advice below:  
For Prepaid, advise customer to visit the nearest store to assist with Prepaid activation  
For Postpaid, raise a Bitrix Lead and advise customer that they will be contacted  
If issue is order related, raise TT

### Source

Customer

### TT Category

Complaints

### Area

My Vodafone App

### Sub-Area

Others

### TT Template

Issue: Instant SIM - Cannot Access Activation Website  
Error Message : (If any)  
  
Instant SIM Pack SIM Serial:  
  
QID/Passport:  
  
Plan:  
  
Account Number : If available  
  
Did the customer InstantSIM have a Prepaid Data bucket: Y/N  
  
Alternate Contact number :  
  
Preferred Time for Callback (MANDATORY) :  
  
Comments (MANDATORY):

---

## Row 111: InstantSIM eKYC | eSIM QR Code/Email Not received

### Ticket Type

InstantSIM eKYC

### General notes

N/A

### Issue

eSIM QR Code/Email Not received

### Sub-Issue

N/A

### Notes

If the issue is about journey [eKYC, MOI, SIM Failure etc], raise TT and advice below:  
For Prepaid, advise customer to visit the nearest store to assist with Prepaid activation  
For Postpaid, raise a Bitrix Lead and advise customer that they will be contacted  
If issue is order related, raise TT

### Source

Customer

### TT Category

Complaints

### Area

Billing

### Sub-Area

Bill Delivery

### TT Template

Issue: Instant SIM - eSIM QR Code/Email Not received  
Email address:  
  
Instant SIM Pack SIM Serial:  
  
QID/Passport:  
  
Alternate Contact number :  
  
Preferred Time for Callback (MANDATORY)  
  
Comments (MANDATORY):  
Refund Required : Yes/No  
  
Comments (MANDATORY):

---

## Row 112: InstantSIM eKYC | Order failure

### Ticket Type

InstantSIM eKYC

### General notes

N/A

### Issue

Order failure

### Sub-Issue

N/A

### Notes

If the issue is about journey [eKYC, MOI, SIM Failure etc], raise TT and advice below:  
For Prepaid, advise customer to visit the nearest store to assist with Prepaid activation  
For Postpaid, raise a Bitrix Lead and advise customer that they will be contacted  
If issue is order related, raise TT

### Source

Customer

### TT Category

Complaints

### Area

My Vodafone App

### Sub-Area

Others

### TT Template

Issue: Instant SIM - Prepaid: MSISDN Swap Failed  
Order Number:  
  
Account Number :  
  
SIM Serial:  
  
QID/Passport:  
  
Plan:  
  
Alternate Contact number :  
  
Preferred Time for Callback (MANDATORY) :  
  
Refund Required : Yes/No  
  
Comments (MANDATORY):

---

## Row 113: InstantSIM eKYC | Order failure

### Ticket Type

InstantSIM eKYC

### General notes

N/A

### Issue

Order failure

### Sub-Issue

N/A

### Notes

If the issue is about journey [eKYC, MOI, SIM Failure etc], raise TT and advice below:  
For Prepaid, advise customer to visit the nearest store to assist with Prepaid activation  
For Postpaid, raise a Bitrix Lead and advise customer that they will be contacted  
If issue is order related, raise TT

### Source

Customer

### TT Category

Complaints

### Area

My Vodafone App

### Sub-Area

Others

### TT Template

Issue: Instant SIM - Prepaid/Postpaid: TON failed  
Order Number:  
  
Account Number :  
  
SIM Serial:  
  
QID/Passport:  
  
Plan:  
  
Alternate Contact number :  
  
Preferred Time for Callback (MANDATORY) :  
  
Refund Required : Yes/No  
  
Comments (MANDATORY):

---

## Row 114: InstantSIM eKYC | Order failure

### Ticket Type

InstantSIM eKYC

### General notes

N/A

### Issue

Order failure

### Sub-Issue

N/A

### Notes

If the issue is about journey [eKYC, MOI, SIM Failure etc], raise TT and advice below:  
For Prepaid, advise customer to visit the nearest store to assist with Prepaid activation  
For Postpaid, raise a Bitrix Lead and advise customer that they will be contacted  
If issue is order related, raise TT

### Source

Customer

### TT Category

Complaints

### Area

My Vodafone App

### Sub-Area

Others

### TT Template

Issue: Instant SIM - Postpaid: Disconnection Order in Bulk Account Failed  
Order Number:  
  
Account Number :  
  
SIM Serial:  
  
QID/Passport:  
  
Plan:  
  
Alternate Contact number :  
  
Preferred Time for Callback (MANDATORY) :  
  
Refund Required : Yes/No  
  
Comments (MANDATORY):

---

## Row 115: InstantSIM eKYC | Order failure

### Ticket Type

InstantSIM eKYC

### General notes

N/A

### Issue

Order failure

### Sub-Issue

N/A

### Notes

If the issue is about journey [eKYC, MOI, SIM Failure etc], raise TT and advice below:  
For Prepaid, advise customer to visit the nearest store to assist with Prepaid activation  
For Postpaid, raise a Bitrix Lead and advise customer that they will be contacted  
If issue is order related, raise TT

### Source

Customer

### TT Category

Complaints

### Area

My Vodafone App

### Sub-Area

Others

### TT Template

Issue: Instant SIM - Postpaid: Activation in Customer Account Failed  
Order Number:  
  
Account Number :  
  
SIM Serial:  
  
QID/Passport:  
  
Plan:  
  
Alternate Contact number :  
  
Preferred Time for Callback (MANDATORY) :  
  
Refund Required : Yes/No  
  
Comments (MANDATORY):

---

## Row 116: International incoming call Block | ICB On but block not working

### Ticket Type

International incoming call Block

### General notes

N/A

### Issue

ICB On but block not working

### Sub-Issue

N/A

### Notes

Verify if addition of ICB order is completed. If failed, proceed with Failed Order TS BAU  
  
- If Order is complete, check Whitelist Profile View and confirm if "International Incoming Call Block" is "Y".  
  
- If it is N or any other value, capture details of the last failed call (MSISDN and Timestamp) and then raise TT

### Source

Customer

### TT Category

Complaints

### Area

Voice Calls

### Sub-Area

Others

### TT Template

Issue: ICB - ICB On but Not Working  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Is ICB Add On in Assets (Y/N):  
  
Is ICB Setting On in MVA (Y/N:  
  
Timestamp of last incoming call:  
  
MSISDN of last incoming call:  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY) :  
  
Comments (MANDATORY):

---

## Row 117: International incoming call Block | Unable to Activate/Deactivate ICB via MVA - Failed

### Ticket Type

International incoming call Block

### General notes

N/A

### Issue

Unable to Activate/Deactivate ICB via MVA - Failed

### Sub-Issue

N/A

### Notes

Verify if the the ICB add on is present in the customer's assets in OpenUI.  
  
-If not present, advise customer that you can add the addon  the product on their behalf  
  
- If it is present, check Whitelist Profile View in Siebel and check if "International Incoming Call Block" is displaying the correct setting either N or Y depending on the customer's preference.  
  
- Raise TT

### Source

Customer

### TT Category

Complaints

### Area

My Vodafone App

### Sub-Area

Others

### TT Template

Issue: ICB - Unable to Activate/Deactivate ICB via MVA - Failed  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Is ICB Add On in Assets (Y/N):  
  
What is the current setting of ICB in MVA: (Active/Inactive)  
  
Issue or Error Faced:  
  
Timestamp of last attempt to change the setting:  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY) :  
  
Comments (MANDATORY):

---

## Row 118: International incoming call Block | Unable to Activate/Deactivate ICB via USSD - failed

### Ticket Type

International incoming call Block

### General notes

N/A

### Issue

Unable to Activate/Deactivate ICB via USSD - failed

### Sub-Issue

N/A

### Notes

Verify what error the customer received when they tried the code.  
  
- If it is "Add On is not present", inform the customer that the ICB Add On needs to be activated first. Assist customer in activating the add on.  
  
- If it is a different error, check if the ICB Add On is present in the customer's Assets. If customer is trying to Activate, advise  
  
- If it is present, ask customer of their last attempt and capture the timestamp. Raise TT.

### Source

Customer

### TT Category

Complaints

### Area

USSD

### Sub-Area

Accessibility

### TT Template

Issue: ICB - Unable to Activate/Deactivate ICB via USSD - Failed  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Is ICB Add on in Assets (Y/N):  
  
Issue or Error Faced:  
  
Timestamp of last attempt to change the setting:  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY) :  
  
Comments (MANDATORY):

---

## Row 119: International incoming call Block | ICB is Off but blocking is still active

### Ticket Type

International incoming call Block

### General notes

N/A

### Issue

ICB is Off but blocking is still active

### Sub-Issue

N/A

### Notes

Verify with the customer the details of the latest call where an international number was not allowed to reach the customer. If the number shared is not an international number, please advise customer accordingly.   
  
- If customer attempted to delete the ICB add on from their side, verify if deletion of ICB order is completed. If failed, proceed with Failed Order TS BAU  
  
- If Delete Order is complete or the customer did not want to delete the add on and has confirmed that the setting appears Off from their end, capture details of the last failed call (MSISDN and Timestamp) and then raise TT

### Source

Customer

### TT Category

Complaints

### Area

Voice Calls

### Sub-Area

Others

### TT Template

Issue: ICB - ICB is Off but blocking is still active  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Is ICB Add On in Assets (Y/N):  
  
Is ICB Setting On in MVA:  
  
Timestamp of last attempted incoming call:  
  
MSISDN of last attempted incoming call:  
  
Alternate Contact number :  
  
Preferred Time for Callback (MANDATORY) :  
  
Comments (MANDATORY):

---

## Row 120: International incoming call Block | ICB Add on Order Failed

### Ticket Type

International incoming call Block

### General notes

N/A

### Issue

ICB Add on Order Failed

### Sub-Issue

N/A

### Notes

1. Check the fulfillment status of the order.  
2. If it says Failed, DO NOT escalate orders that have been failed ONLY for less than 12 hours.  
  NOTE : SLA for failed orders is 12 hours

### Source

Customer

### TT Category

Complaints

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

Issue: Failed Order  
MSISDN :  
Plan:  
Account Number :  
Order# :  
Order Date :  
Order status :  
NOTE: SLA for failed order is 12 Hrs- If the failed Order is still within SLA , please don't raise TT.  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 121: IOT | App | Device location is not being updated

### Ticket Type

IOT

### General notes

N/A

### Issue

App

### Sub-Issue

Device location is not being updated

### Notes

Notes  
Probing:  
I. Open the Device Vitals page. (Dialogue depicting device Vitals) – Add link  
ii. Check whether the device is Online or Offline. If Online then ask customer to check whether the device is charged, or the battery is placed properly in the device.  
  
iii. Check the Signal Strength, to check whether it is in an area of low coverage. If this is the case inform the customer, otherwise proceed to the next step.  
  
iv. Check the Battery Level of the device, whether the device is charged or is at 0%. If this is the case inform the customer, otherwise proceed to the next step.  
  
In case the customer is facing issues with the online/offline status of the device, follow the below mentioned steps to verify the issue.  
Check the Last Updated Time and verify whether it coincides with the customers estimated time of activity.  
  
Reboot the device, to see if the data is updated and confirm from the customer. If the issue persists, log the issue on the Support Portal.  
  
If Issue persist, please raise TT based on the issue.

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: Device location is not being updated  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
When did it last update for the loacation:  
what was the last location:  
What version of the mobile APP are you using:  
Is there any error message displayed (Yes/No):

---

## Row 122: IOT | App | Device is not showing online

### Ticket Type

IOT

### General notes

N/A

### Issue

App

### Sub-Issue

Device is not showing online

### Notes

Notes  
Probing:  
I. Open the Device Vitals page. (Dialogue depicting device Vitals) – Add link  
ii. Check whether the device is Online or Offline. If Online then ask customer to check whether the device is charged, or the battery is placed properly in the device.  
  
iii. Check the Signal Strength, to check whether it is in an area of low coverage. If this is the case inform the customer, otherwise proceed to the next step.  
  
iv. Check the Battery Level of the device, whether the device is charged or is at 0%. If this is the case inform the customer, otherwise proceed to the next step.  
  
In case the customer is facing issues with the online/offline status of the device, follow the below mentioned steps to verify the issue.  
Check the Last Updated Time and verify whether it coincides with the customers estimated time of activity.  
  
Reboot the device, to see if the data is updated and confirm from the customer. If the issue persists, log the issue on the Support Portal.  
  
If Issue persist, please raise TT based on the issue.

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: Device is not showing online  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
Was it online earlier:  
When did it go offline (Exact Time and Date Stamp):  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
Mobile APP version the customer using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 123: IOT | App | Device not moving on the App

### Ticket Type

IOT

### General notes

N/A

### Issue

App

### Sub-Issue

Device not moving on the App

### Notes

Notes  
Probing:  
I. Open the Device Vitals page. (Dialogue depicting device Vitals) – Add link  
ii. Check whether the device is Online or Offline. If Online then ask customer to check whether the device is charged, or the battery is placed properly in the device.  
  
iii. Check the Signal Strength, to check whether it is in an area of low coverage. If this is the case inform the customer, otherwise proceed to the next step.  
  
iv. Check the Battery Level of the device, whether the device is charged or is at 0%. If this is the case inform the customer, otherwise proceed to the next step.  
  
In case the customer is facing issues with the online/offline status of the device, follow the below mentioned steps to verify the issue.  
Check the Last Updated Time and verify whether it coincides with the customers estimated time of activity.  
  
Reboot the device, to see if the data is updated and confirm from the customer. If the issue persists, log the issue on the Support Portal.  
  
If Issue persist, please raise TT based on the issue.

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: Device not moving on the App  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
When did it last move on the map (Exact Time and Date Stamp):  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 124: IOT | App | Device is not being displayed in the App

### Ticket Type

IOT

### General notes

N/A

### Issue

App

### Sub-Issue

Device is not being displayed in the App

### Notes

Notes  
Probing:  
I. Open the Device Vitals page. (Dialogue depicting device Vitals) – Add link  
ii. Check whether the device is Online or Offline. If Online then ask customer to check whether the device is charged, or the battery is placed properly in the device.  
  
iii. Check the Signal Strength, to check whether it is in an area of low coverage. If this is the case inform the customer, otherwise proceed to the next step.  
  
iv. Check the Battery Level of the device, whether the device is charged or is at 0%. If this is the case inform the customer, otherwise proceed to the next step.  
  
In case the customer is facing issues with the online/offline status of the device, follow the below mentioned steps to verify the issue.  
Check the Last Updated Time and verify whether it coincides with the customers estimated time of activity.  
  
Reboot the device, to see if the data is updated and confirm from the customer. If the issue persists, log the issue on the Support Portal.  
  
If Issue persist, please raise TT based on the issue.

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: Device is not being displayed in the App  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
When did it last moved on the App:  
what was the last location:  
What version of the mobile APP are you using:  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 125: IOT | Others | Live tracking feature is not working

### Ticket Type

IOT

### General notes

Notes  
These scenarios don't require any Probing. Ticket needs to be raised right away.

### Issue

Others

### Sub-Issue

Live tracking feature is not working

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: Live tracking feature is not working  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 126: IOT | Others | Map is not working properly or loading

### Ticket Type

IOT

### General notes

Notes  
These scenarios don't require any Probing. Ticket needs to be raised right away.

### Issue

Others

### Sub-Issue

Map is not working properly or loading

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: Map is not working properly or loading  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 127: IOT | Others | I'm unable to add a new asset

### Ticket Type

IOT

### General notes

Notes  
These scenarios don't require any Probing. Ticket needs to be raised right away.

### Issue

Others

### Sub-Issue

I'm unable to add a new asset

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: I’m unable to add a new asset  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 128: IOT | Others | When adding a new Asset, the QR code is stuck on scanning

### Ticket Type

IOT

### General notes

Notes  
These scenarios don't require any Probing. Ticket needs to be raised right away.

### Issue

Others

### Sub-Issue

When adding a new Asset, the QR code is stuck on scanning

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: When adding a new Asset, the QR code is stuck on scanning  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 129: IOT | Others | I'm unable to see Asset's history

### Ticket Type

IOT

### General notes

Notes  
These scenarios don't require any Probing. Ticket needs to be raised right away.

### Issue

Others

### Sub-Issue

I'm unable to see Asset's history

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: I’m unable to see Asset’s history  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
Can you see any historical information:  
Are you able to change the dates:  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 130: IOT | Others | I'm unable to use the playback feature

### Ticket Type

IOT

### General notes

Notes  
These scenarios don't require any Probing. Ticket needs to be raised right away.

### Issue

Others

### Sub-Issue

I'm unable to use the playback feature

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: I’m unable to use the playback feature  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
Are you able to change the dates:  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 131: IOT | Others | I'm unable to add a fence (Geozones)

### Ticket Type

IOT

### General notes

Notes  
These scenarios don't require any Probing. Ticket needs to be raised right away.

### Issue

Others

### Sub-Issue

I'm unable to add a fence (Geozones)

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: I’m unable to add a fence (Geozones)  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 132: IOT | Others | I'm unable to find assets in search when editing fence information

### Ticket Type

IOT

### General notes

Notes  
These scenarios don't require any Probing. Ticket needs to be raised right away.

### Issue

Others

### Sub-Issue

I'm unable to find assets in search when editing fence information

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: I’m unable to find assets in search when editing fence information  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 133: IOT | Others | I'm not receiving fence violation (Geoone violation)

### Ticket Type

IOT

### General notes

Notes  
These scenarios don't require any Probing. Ticket needs to be raised right away.

### Issue

Others

### Sub-Issue

I'm not receiving fence violation (Geoone violation)

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: I’m not receiving fence violation. (Geozone violation)  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 134: IOT | Others | I'm unable to see asset's battery status

### Ticket Type

IOT

### General notes

Notes  
These scenarios don't require any Probing. Ticket needs to be raised right away.

### Issue

Others

### Sub-Issue

I'm unable to see asset's battery status

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: I’m unable to see asset’s battery status  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
What can you currently see in that section  
What was the previous status in that section:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 135: IOT | Others | I'm not receiving new notifications

### Ticket Type

IOT

### General notes

Notes  
These scenarios don't require any Probing. Ticket needs to be raised right away.

### Issue

Others

### Sub-Issue

I'm not receiving new notifications

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: I’m not receiving new notifications  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
When did it last move on the map:  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 136: IOT | Others | I'm not able to update contact details

### Ticket Type

IOT

### General notes

Notes  
These scenarios don't require any Probing. Ticket needs to be raised right away.

### Issue

Others

### Sub-Issue

I'm not able to update contact details

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: I’m not able to update contact details  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 137: IOT | Others | After updating contact details, the changes are not reflected in profile settings

### Ticket Type

IOT

### General notes

Notes  
These scenarios don't require any Probing. Ticket needs to be raised right away.

### Issue

Others

### Sub-Issue

After updating contact details, the changes are not reflected in profile settings

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: After updating contact details, the changes are not reflected in profile settings  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 138: IOT | Others | When I press Assets tab, the screen keeps loading and doesn't show any result

### Ticket Type

IOT

### General notes

Notes  
These scenarios don't require any Probing. Ticket needs to be raised right away.

### Issue

Others

### Sub-Issue

When I press Assets tab, the screen keeps loading and doesn't show any result

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: When I press Assets tab, the screen keeps loading and doesn’t show any result  
IOT MSISDN (That has the issue):  
Account ID:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 139: IOT | Others | I can't log into Smart traker application

### Ticket Type

IOT

### General notes

Notes  
These scenarios don't require any Probing. Ticket needs to be raised right away.

### Issue

Others

### Sub-Issue

I can't log into Smart traker application

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: I can’t log into Smart tracker application  
IOT MSISDN (That has the issue):  
Account ID:  
Account ID Email:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 140: IOT | Others | I'm not receiving email code or/and SMS code after resetting password

### Ticket Type

IOT

### General notes

Notes  
These scenarios don't require any Probing. Ticket needs to be raised right away.

### Issue

Others

### Sub-Issue

I'm not receiving email code or/and SMS code after resetting password

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

Issue: I’m not receiving email code or/and SMS code after resetting password  
IOT MSISDN (That has the issue):  
Account ID:  
Account ID Email:  
Device ID:  
Device Type: Consumer Smart Tracker  
Operating system (iOS or Android):  
Is there any error message displayed (Yes/No):  
If yes, mention the exact error:  
What version of the mobile APP are you using:  
Contact number (MANDATORY)  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 141: iPoints "Loyalty Program" | Registration failure

### Ticket Type

iPoints "Loyalty Program"

### General notes

N/A

### Issue

Registration failure

### Sub-Issue

N/A

### Notes

Issue:  
Customer is eligible for Loyalty Points but unable to Register  
  
Troubleshooting  
  
Check with the customer if they have the latest version of the app. If No, please advise them to update their app  
Verify if the customer is eligible for registration by confirming if the number is Primary  
If all the numbers are Prepaid, the number should match the Mobile Number of the Primary Contact of the account.  
If the number does not match, advise the customer that only the Primary Contact can register for iPoints.  
If the customer wishes to change this, then please proceed with the Primary Contact Details Change (ensure that security checks are performed before this)  
Request what error message the cutsomer is receiving. Raise TT to Zentity.

### Source

Customer

### TT Category

Complaints

### Area

Loyalty Points

### Sub-Area

Others

### TT Template

Issue: Loyalty - Registration Failure  
Primary MSISDN:  
Plan:  
Account Number:  
Device Name & operating system (OS) version (MANDATORY):  
VF App Version (MANDATORY):  
Loyalty Membership ID:  
Error Message or Issue Faced:  
Screenshot of the Error Faced (MANDATORY):  
Timestamp of Error/issue:  
Alternate Contact number:  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 142: iPoints "Loyalty Program" | Can't see correct no of points

### Ticket Type

iPoints "Loyalty Program"

### General notes

N/A

### Issue

Can't see correct no of points

### Sub-Issue

N/A

### Notes

Issue:  
Loyalty/Tier Points reflected are incorrect  
  
Troubleshooting  
  
Verify with the customer if they are referring to a specific transaction they've made and the points for that or are they referring to their points in general?  
If the customer is referring to a transaction where they should have earned points, ask when that was done. If it is less than 48H ago, inform the customer that it could take 48Hs for the new points to reflect.  
If it has surpassed 48H or if the customer is referring to a purchase with points they've made, get the date of when the customer had made that transaction and via which method (bill payment/recharge etc), what should be the points reflected and then raise a TT to My Book

### Source

Customer

### TT Category

Complaints

### Area

Loyalty Points

### Sub-Area

Points Visibility

### TT Template

Issue: Loyalty - Incorrect Number of Points  
Primary MSISDN:  
Plan:  
Account Number:  
Device Name & operating system (OS) version (MANDATORY):  
VF App Version (MANDATORY):  
Loyalty Membership ID:  
Secondary MSISDN (if affected by the issue):  
Error Message or Issue Faced:  
Screenshot of the Error Faced (MANDATORY):  
Timestamp of Error/issue:  
Number of Points Reflected:  
No of Points Missing:  
ALternate Contact Number:  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 143: iPoints "Loyalty Program" | Can't see specific transactions

### Ticket Type

iPoints "Loyalty Program"

### General notes

N/A

### Issue

Can't see specific transactions

### Sub-Issue

N/A

### Notes

Issue:  
Specific transactions are not reflecting for the customer  
  
Troubleshooting  
  
If the customer is referring to a transaction where they should have earned points, ask when that was done. If it is less than 48H ago, inform the customer that it could take 48Hs for the new points to reflect.   
If the transaction being referred was made more than 48 hours ago and Check the iPoints Care Portal and search for the transaction the customer is referring to. If it can be found in the Care Portal but not with the customer, raise a TT to My Book

### Source

Customer

### TT Category

Complaints

### Area

Loyalty Points

### Sub-Area

App Issue

### TT Template

Issue: Loyalty - Transaction Not Reflected  
Primary MSISDN:  
Plan:  
Account Number:  
Device Name & operating system (OS) version (MANDATORY):  
VF App Version (MANDATORY):  
Loyalty Membership ID:  
Secondary MSISDN (if affected by the issue):  
Error Message or Issue Faced:  
Screenshot of the Error Faced (MANDATORY):  
Timestamp of Error/issue:  
Transaction Details (Voucher/Recharge/Bill Payment/Conversion):  
ALternate Contact Number:  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 144: iPoints "Loyalty Program" | Points didn’t reflect after 48H

### Ticket Type

iPoints "Loyalty Program"

### General notes

N/A

### Issue

Points didn’t reflect after 48H

### Sub-Issue

N/A

### Notes

Issue:  
Points are still not reflected after 48H  
  
Troubleshooting  
  
Verify if the customer is registered to Loyalty via their account in Siebel.Primary Contact>Loyalty Tab  
If there are no Loyalty Details in this tab, please advise the customer to register first  
If the customer is registered, request the customer of the date they performed transaction that would have earned them points and request them to check if the details are updated on the customer's My Transactions section of the app. If it does not appear, agent can check on the iPoints Care Portal.  
If the transaction does not appear, obtain the timestamp of the Spin&Win done and then raise a TT to My Book.

### Source

Customer

### TT Category

Complaints

### Area

Loyalty Points

### Sub-Area

Points Visibility

### TT Template

Issue: Loyalty - Points not reflected within 48H  
Primary MSISDN:  
Plan:  
Account Number:  
Device Name & operating system (OS) version (MANDATORY):  
VF App Version (MANDATORY):  
Loyalty Membership ID:  
Secondary MSISDN (if affected by the issue):  
Transaction Details (Voucher/Recharge/Bill Payment/Conversion):  
Timestamp of Transaction:  
Screenshot of the Error Faced (MANDATORY):  
Alternate Contact Number:  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 145: iPoints "Loyalty Program" | Loyalty Point Tier not updated

### Ticket Type

iPoints "Loyalty Program"

### General notes

N/A

### Issue

Loyalty Point Tier not updated

### Sub-Issue

N/A

### Notes

Issue:  
Customer has reached a Tier but it has not reflected to their account  
  
Troubleshooting  
  
Verify in OpenUI the customer's Tier and total Tier Points and confirm if the Tier Points match to what tier the customer is in.  
If it does not match, raise a TT to My Book.

### Source

Customer

### TT Category

Complaints

### Area

Loyalty Points

### Sub-Area

Tier

### TT Template

Issue: Loyalty - Loyalty Point Tier Not Updated  
Primary MSISDN:  
Plan:  
Account Number:  
Device Name & operating system (OS) version (MANDATORY):  
VF App Version (MANDATORY):  
Loyalty Membership ID:  
Tier Reflected:  
Total Tier Points Currently:  
Correct Teir:  
Screenshot of the Error Faced (MANDATORY):  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 146: iPoints "Loyalty Program" | Not able to redeem specific offer

### Ticket Type

iPoints "Loyalty Program"

### General notes

N/A

### Issue

Not able to redeem specific offer

### Sub-Issue

N/A

### Notes

Issue:  
Customer is facing an error when trying to redeem an offer  
  
Troubleshooting  
  
Verify if the customer is registered to Loyalty via their account in Siebel.Primary Contact>Loyalty Tab  
If there are no Loyalty Details in this tab, please advise the customer to register first  
If there are loyalty points, confirm what error the customer sees when they try to access the Loyalty section of the app and when they try to redeem the offer, raise TT to My Book.

### Source

Customer

### TT Category

Complaints

### Area

Loyalty Points

### Sub-Area

Redemption

### TT Template

Issue: Loyalty - Not Able to Redeem Offer  
Primary MSISDN:  
Plan:  
Account Number:  
Device Name & operating system (OS) version (MANDATORY):  
VF App Version (MANDATORY):  
Loyalty Membership ID:  
Transaction Details (Voucher/Recharge/Bill Payment/Conversion):  
Error Message or Issue Faced:  
Screenshot of the Error Faced (MANDATORY):  
Timestamp of Error/issue:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 147: iPoints "Loyalty Program" | Customer disputes on redemption or Spin&Win

### Ticket Type

iPoints "Loyalty Program"

### General notes

N/A

### Issue

Customer disputes on redemption or Spin&Win

### Sub-Issue

N/A

### Notes

Issue:  
Customer did Spin & Win or purchase benefits via points but did not receive the benefit  
  
Troubleshooting  
  
Verify if the customer is registered to Loyalty via their account in Siebel.Primary Contact>Loyalty Tab  
If there are no Loyalty Details in this tab, please advise the customer to register first  
If the customer is complaining that they did not receive their Telco Benefits (Recharge/Add On/Bill Payment) purchased via points or Spin & Win, request the customer of the date they performed the purchase/Spin and Win and request them to check if the details are updated on the customer's My Transactions section of the app. If it does not appear, refer to "Can't see specific transactions" Guide  
If the transaction is present in the customer's My Transaction section of the app, request the customer to Retry.  
If it still not successful after the Retry , check the status of the Voucher in the Rewards section of the Care Portal  
If it is still Available/Failed - raise TT to My Book.

### Source

Customer

### TT Category

Complaints

### Area

Loyalty Points

### Sub-Area

Voucher

### TT Template

Issue: Loyalty - Spin & Win Rewards/ Points  Purchase Benefits Not Received  
Primary MSISDN:  
Plan:  
Account Number:  
Device Name & operating system (OS) version (MANDATORY):  
VF App Version (MANDATORY):  
Loyalty Membership ID:  
Reward Name (Voucher/Recharge/Bill Payment/Conversion):  
Error Message or Issue Faced:  
Screenshot of the Error Faced (MANDATORY):  
Timestamp of Error/issue:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 148: iPoints "Loyalty Program" | Not able to do any redemption

### Ticket Type

iPoints "Loyalty Program"

### General notes

N/A

### Issue

Not able to do any redemption

### Sub-Issue

N/A

### Notes

Issue:  
Customer is unable to perform any redemption of offers even when they are visible for them in the app  
  
Troubleshooting  
  
Check with the customer if they have the latest version of the app. If No, please advise them to update their app  
Verify if the customer is registered to Loyalty via their account in Siebel.Primary Contact>Loyalty Tab  
If there are no Loyalty Details in this tab, please advise the customer to register first  
If there are loyalty points, confirm what error the customer sees when they try to access the Loyalty section of the app and when they try to redeem the offer, raise TT to My Book.

### Source

Customer

### TT Category

Complaints

### Area

Loyalty Points

### Sub-Area

Redemption

### TT Template

Issue: Loyalty - Unable to Redeem Any Offer  
Primary MSISDN:  
Plan:  
Account Number:  
Device Name & operating system (OS) version (MANDATORY):  
VF App Version (MANDATORY):  
Loyalty Membership ID:  
Transaction Details (Voucher/Recharge/Bill Payment/Conversion):  
Error Message or Issue Faced:  
Screenshot of the Error Faced (MANDATORY):  
Timestamp of Error/issue:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 149: iPoints "Loyalty Program" | Can't see specific redemption option

### Ticket Type

iPoints "Loyalty Program"

### General notes

N/A

### Issue

Can't see specific redemption option

### Sub-Issue

N/A

### Notes

Issue:  
Customer is unable to see a specific redemption option  
  
Troubleshooting  
  
Check with the customer if they have the latest version of the app. If No, please advise them to update their app  
Verify if the customer is registered to Loyalty via their account in Siebel.Primary Contact>Loyalty Tab  
If there are no Loyalty Details in this tab, please advise the customer to register first  
If there are loyalty points, confirm what error the customer sees when they try to access the Loyalty section of the app and when they try to redeem the offer, raise TT to My Book.

### Source

Customer

### TT Category

Complaints

### Area

Loyalty Points

### Sub-Area

Redemption

### TT Template

Issue: Loyalty - Unable to See A Specific Redemption Option  
Primary MSISDN:  
Plan:  
Account Number:  
Device Name & operating system (OS) version (MANDATORY):  
VF App Version (MANDATORY):  
Loyalty Membership ID:  
Offer Name (Voucher/Recharge/Bill Payment/Conversion):  
Error Message or Issue Faced:  
Screenshot of the Error Faced (MANDATORY):  
Timestamp of Error/issue:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 150: iPoints "Loyalty Program" | Can't view points section in MVA

### Ticket Type

iPoints "Loyalty Program"

### General notes

N/A

### Issue

Can't view points section in MVA

### Sub-Issue

N/A

### Notes

Issue:  
Unable to see the iPoints/Loyalty Section of the app  
  
Troubleshooting  
  
Check with the customer if they have the latest version of the app. If No, please advise them to update their app  
Verify if the customer is registered to Loyalty via their account in Siebel.Primary Contact>Loyalty Tab  
If there are no Loyalty Details in this tab, please advise the customer to register first  
If there are loyalty points, confirm what error the customer sees when they try to access the points section of the app, raise TT to Zentity.

### Source

Customer

### TT Category

Complaints

### Area

Loyalty Points

### Sub-Area

App Issue

### TT Template

Issue: Loyalty - Unable to see the Points in MVA  
Primary MSISDN:  
Plan:  
Account Number:  
Device Name & operating system (OS) version (MANDATORY):  
VF App Version (MANDATORY):  
Loyalty Membership ID:  
Error Message or Issue Faced:  
Screenshot of the Error Faced (MANDATORY):  
Timestamp of Error/issue:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 151: iPoints "Loyalty Program" | Can't view transaction history section

### Ticket Type

iPoints "Loyalty Program"

### General notes

N/A

### Issue

Can't view transaction history section

### Sub-Issue

N/A

### Notes

Issue:  
Unable to see transaction history section  
  
Troubleshooting  
  
Check with the customer if they have the latest version of the app. If No, please advise them to update their app  
Verify if the customer is registered to Loyalty via their account in Siebel.Primary Contact>Loyalty Tab  
If there are no Loyalty Details in this tab, please advise the customer to register first  
If there are loyalty points, confirm what error the customer sees when they try to access the points section of the app, raise TT to Zentity.

### Source

Customer

### TT Category

Complaints

### Area

Loyalty Points

### Sub-Area

App Issue

### TT Template

Issue: Loyalty - Unable to see the Transaction History Section  
Primary MSISDN:  
Plan:  
Account Number:  
Device Name & operating system (OS) version (MANDATORY):  
VF App Version (MANDATORY):  
Loyalty Membership ID:  
Error Message or Issue Faced:  
Screenshot of the Error Faced (MANDATORY):  
Timestamp of Error/issue:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 152: iPoints "Loyalty Program" | Can't see any redemption option

### Ticket Type

iPoints "Loyalty Program"

### General notes

N/A

### Issue

Can't see any redemption option

### Sub-Issue

N/A

### Notes

Issue:  
Customer is unable to see any offers  
  
Troubleshooting  
  
Check with the customer if they have the latest version of the app. If No, please advise them to update their app  
Verify if the customer is registered to Loyalty via their account in Siebel.Primary Contact>Loyalty Tab  
If there are no Loyalty Details in this tab, please advise the customer to register first  
If there are loyalty points, confirm what error the customer sees when they try to access the Loyalty section of the app and when they try to redeem the offer, raise TT to Zentity.

### Source

Customer

### TT Category

Complaints

### Area

Loyalty Points

### Sub-Area

Redemption

### TT Template

Issue: Loyalty - Unable to see any redemption options  
Primary MSISDN:  
Plan:  
Account Number:  
Device Name & operating system (OS) version (MANDATORY):  
VF App Version (MANDATORY):  
Loyalty Membership ID:  
Error Message or Issue Faced:  
Screenshot of the Error Faced (MANDATORY):  
Timestamp of Error/issue:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 153: iPoints "Loyalty Program" | Can't access the iPoints section on the app

### Ticket Type

iPoints "Loyalty Program"

### General notes

N/A

### Issue

Can't access the iPoints section on the app

### Sub-Issue

N/A

### Notes

Issue:  
Unable to Access the iPoints Section on the App  
  
Troubleshooting  
  
Check with the customer if they have the latest version of the app. If No, please advise them to update their app  
Verify if the customer is registered to Loyalty via their account in Siebel.Primary Contact>Loyalty Tab  
If there are no Loyalty Details in this tab, please advise the customer to register first  
If there are loyalty points, confirm what error the customer sees when they try to access the points section of the app, raise TT to Zentity.

### Source

Customer

### TT Category

Complaints

### Area

Loyalty Points

### Sub-Area

App Issue

### TT Template

Issue: Loyalty - Unable to see the Loyalty/iPoints Section of the App  
Primary MSISDN:  
Plan:  
Account Number:  
Device Name & operating system (OS) version (MANDATORY):  
VF App Version (MANDATORY):  
Loyalty Membership ID:  
Error Message or Issue Faced:  
Screenshot of the Error Faced (MANDATORY):  
Timestamp of Error/issue:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 154: iPoints "Loyalty Program" | Voucher is Redeemed in App but Merchant is not able to Redeem the Offer

### Ticket Type

iPoints "Loyalty Program"

### General notes

N/A

### Issue

Voucher is Redeemed in App but Merchant is not able to Redeem the Offer

### Sub-Issue

N/A

### Notes

Issue:  
  
Voucher is used from the customer's side but the Merchant is not able to redeem the offer  
  
Troubleshooting  
  
Voucher - Request customer of the date and time of when they had redeemed the offer.  
Raise TT /Escalate to MyBook

### Source

Customer

### TT Category

Complaints

### Area

Loyalty Points

### Sub-Area

Merchant

### TT Template

Issue: Loyalty - Merchant unable to Redeem Offer  
Primary MSISDN:  
Plan:  
Account Number:  
Device Name & operating system (OS) version (MANDATORY):  
VF App Version (MANDATORY):  
Loyalty Membership ID:  
Error Message or Issue Faced:  
Screenshot of the Error Faced (MANDATORY):  
Timestamp of Error/issue:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 155: iPoints "Loyalty Program" | Merchant did not accept the voucher or any issues directly related to Merchant

### Ticket Type

iPoints "Loyalty Program"

### General notes

N/A

### Issue

Merchant did not accept the voucher or any issues directly related to Merchant

### Sub-Issue

N/A

### Notes

Issue:  
  
Customer complaints regarding the Merchant - non technical issue  
  
Troubleshooting  
  
Raise TT/Escalate to MyBook

### Source

Customer

### TT Category

Complaints

### Area

Loyalty Points

### Sub-Area

Merchant

### TT Template

Issue: Loyalty - Issues with Merchant  
Primary MSISDN:  
Plan:  
Account Number:  
Device Name & operating system (OS) version (MANDATORY):  
VF App Version (MANDATORY):  
Loyalty Membership ID:  
Error Message or Issue Faced:  
Screenshot of the Error Faced (MANDATORY):  
Timestamp of Error/issue:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 156: iPoints "Loyalty Program" | Loyalty - Points Purchase Benefits Not Received

### Ticket Type

iPoints "Loyalty Program"

### General notes

N/A

### Issue

Loyalty - Points Purchase Benefits Not Received

### Sub-Issue

N/A

### Notes

Issue:  
  
Loyalty - Points Purchase Benefits Not Received

### Source

Customer

### TT Category

Complaints

### Area

Loyalty Points

### Sub-Area

Vouchers

### TT Template

Issue: Loyalty - Points Purchase Benefits Not Received  
Primary MSISDN:   
Plan:   
Account Number:   
Device Name & operating system (OS) version (MANDATORY):   
VF App Version (MANDATORY):   
Loyalty Membership ID:   
Reward Name (Voucher/Recharge/Bill Payment/Conversion):   
Error Message or Issue Faced:  
Screenshot of the Error Faced (MANDATORY):  
Timestamp of Error/issue:   
Alternate Contact number:   
Preferred Time for Callback (MANDATORY):   
Comments (MANDATORY):

---

## Row 157: MNP | Port IN | Enquiry/Request

### Ticket Type

MNP

### General notes

Please select if its Port-in or Port-out related issue

### Issue

Port IN

### Sub-Issue

Enquiry/Request

### Notes

Please advice the customer with the below  
  
· Send SMS with “SWITCH” to be sent to 151, free of charge, SMS valid for 24 hrs  
· Service type “plan” selected in MNP form must be identical with the other service provider.  
· Total bills with the current operator must be cleared (due bills +unbilled)  
· Postpaid lock in period is completed (3 days) with the current operator.  
· Star number lock in period is completed with current operator.   
· MNP is free of charge  
If customer confirmed above is completed / not applied, Agent has to go through below check list  
  
· QID is not blacklisted.  
· QID is MOI validated.  
· Billing Profile is not in the collection.  
  
Tagging  
Topic : MNP  
Sub Topic : General  
Area : MNP

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 158: MNP | Port IN | Complaint - MNP Request is Not Completed

### Ticket Type

MNP

### General notes

Please select if its Port-in or Port-out related issue

### Issue

Port IN

### Sub-Issue

Complaint - MNP Request is Not Completed

### Notes

Notes  
 Probing  
  
· When the MNP request was submitted.   
  
Within SLA of 48 hrs (excluding weekends & public holidays ) : Advise the customer to wait as per the SLA  
  
Out of SLA of of 48 hrs (excluding weekends ) .check NPAS to clarify the delay or the rejection to advice the customer accordingly.  
  
· Did the customer receive confirmation SMS after sending the message to 151.  
  
· If yes : Advise the customer to wait as per the SLA  
  
· If no : Advise the customer to resend it if the issue was in the past 24 hrs , if exceed 24 hrs customer has to re-visit the store again to resubmit the request.  
  
· If customer can not Send SMS to 151 , ask the customer to check with existing operator  
  
· Did the customer receive any rejection SMS  
  
· If yes : Advise the customer to clear out the rejection reason and visit Vodafone store to resubmit the order or submit the request through eKYC or Vodafone website  
  
   
  
If no : Agent to check NPAS(SYSTOR Guide - Click Here for Picture Guide) to clarify the next action or next MNP schedule.

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 159: MNP | Port IN | Complaint - MNP Request is Rejected

### Ticket Type

MNP

### General notes

Please select if its Port-in or Port-out related issue

### Issue

Port IN

### Sub-Issue

Complaint - MNP Request is Rejected

### Notes

Probing  
  
Did the customer receive clear rejection  reason in the SMS  
  
·If yes : Ask the customer to clear out the rejection reason and visit Vodafone store to resubmit the order or submit the request through eKYC or Vodafone website  
  
·If no : Agent to check NPAS(SYSTOR Guide - Click Here for Picture Guide) to clarify the next action or next MNP schedule.

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 160: MNP | Port Out | Prepaid

### Ticket Type

MNP

### General notes

Please select if its Port-in or Port-out related issue

### Issue

Port Out

### Sub-Issue

Prepaid

### Notes

No Validation to bills or star number on Prepaid MSISID level however the customer with the below :-   
  
· Visit competitor store to request MNP  
· Select the plan desired.  
· Service type “plan” selected in MNP form must be identical with current service provider  
· Send SMS with “SWITCH” to be sent to 151, free of charge (Port out SMS remains free of charge but will require that the credit balance is NOT expired) SMS valid for 24 hrs  
· QID is not blacklisted.  
· MNP is free of charge  
  
Tagging  
Topic : Account Management  
Sub Topic : MNP  
Area : Campaign

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 161: MNP | Port Out | Postpaid - Enquiry/Request

### Ticket Type

MNP

### General notes

Please select if its Port-in or Port-out related issue

### Issue

Port Out

### Sub-Issue

Postpaid - Enquiry/Request

### Notes

MNP Adjustment Scenarios   
  
If bill got renewed while MNP request is under processing,   
  
• Bill renewal during working days : Adjustment with the plan fees will be proceed and amount will be waived.  
• Bill renewal during weekend and Public holidays : No Adjustment , customer has to pay the renewed plan fees.  
  
Please advice the customer with the below  
  
· Visit competitor store to request MNP  
· Select the plan desired.  
· Service type “plan” selected in MNP form must be identical with current service provider  
· Send SMS with “SWITCH” to be sent to 151, free of charge, SMS valid for 24 hrs  
·Total bills must be cleared (due bills +unbilled)  
· Postpaid lock in period is completed  
· Star number lock in period applies.  
· Device Installment lock in period applies.  
· QID is not blacklisted.  
· Billing Profile is not in the collection.  
· MNP is free of charge  
  
Tagging  
Topic : Account Management  
Sub Topic : MNP  
Area : Campaign

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 162: MNP | Port Out | Postpaid - Complaint - MNP Request is Not Completed

### Ticket Type

MNP

### General notes

Please select if its Port-in or Port-out related issue

### Issue

Port Out

### Sub-Issue

Postpaid - Complaint - MNP Request is Not Completed

### Notes

MNP Adjustment Scenarios   
  
If bill got renewed while MNP request is under processing,   
  
• Bill renewal during working days : Adjustment with the plan fees will be proceed and amount will be waived.  
• Bill renewal during weekend and Public holidays : No Adjustment , customer has to pay the renewed plan fees.  
Check the Port out TT and advise the customer with the rejection reason to clear it out  
  
After the customer clear out the rejection reason, he/she needs to visit the store to resubmit the request again.  
  
Tagging  
Topic : Account Management  
Sub Topic : MNP  
Area : Campaign

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 163: MNP | Port Out | Postpaid - Complaint - MNP Request is Rejected

### Ticket Type

MNP

### General notes

Please select if its Port-in or Port-out related issue

### Issue

Port Out

### Sub-Issue

Postpaid - Complaint - MNP Request is Rejected

### Notes

MNP Adjustment Scenarios   
  
If bill got renewed while MNP request is under processing,   
  
• Bill renewal during working days : Adjustment with the plan fees will be proceed and amount will be waived.  
• Bill renewal during weekend and Public holidays : No Adjustment , customer has to pay the renewed plan fees.  
Check the Port out TT and advise the customer with the rejection reason to clear it out  
  
After the customer clear out the rejection reason, he/she needs to visit the store to resubmit the request again.  
  
Tagging  
Topic : Account Management  
Sub Topic : MNP  
Area : Campaign

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 164: Multi SIM Service | Mobile Data Not Working for Multi SIM

### Ticket Type

Multi SIM Service

### General notes

N/A

### Issue

Mobile Data Not Working for Multi SIM

### Sub-Issue

N/A

### Notes

-Request customer's number and check if there are any MultiSIM bundles associated to the number. If there are multiple multi-SIM bundles, ask the customer for the SIM Serial of the MultiSIM they are complaining about- see steps on how to check with Android or Apple  
  
-Check if MultiSIM bundle is present in the customer's assets. If Multi SIM is not present, request customer for the SIM serial of their secondary SIM and activate the bundle for the customer.  
 If Multi SIM bundle is present  
  
- Verify if MultiSIM activation Order is completed. If failed, proceed with Failed Order TS  
 - Verify if there were any recent SIM Swap Orders for Multi SIM, If failed, proceed with Failed Order.  
  
-If Activation Order and/or SIM Swap order for secondary SIM is complete, check if the customer has remaining Data Balance in the primary number.  
  
-If there is still data, confirm with the customer if they are able to use mobile data from their Primary Number.  
  
-If customer is able to use data from Primary Number, proceed with Unable to Use Mobile Data TS Steps for the secondary SIM  
-If Issue persist, raise TT

### Source

Customer

### TT Category

Complaints

### Area

Data

### Sub-Area

Mobile Internet

### TT Template

Issue: MultiSIM - Mobile Data Not Working for Multi SIM  
  
MultiSIM Serial:  
  
MSISDN:  
  
Current Balance in Primary Number:  
  
Is this happening on one app or all apps?  
  
Apps customer is trying to access:  
  
Website customer is trying to access (Mandatory, please specify):  
  
Is there a bearing on the account (Yes or No):  
  
What is the presence/ strength of signal?  
  
Radio Access Type / network (4G, 5G):  
Date/Time the service last worked last (Mandatory):  
  
Handset Model being used by the Customer (Mandatory):  
  
Did the customer try a different Handset (Yes/No)?:  
  
Did the service work in a different Handset (Yes/No)?:  
  
Error message if any:  
  
Preferred Time for Callback (MANDATORY) :  
  
Location (Provide at least one Street Address & Landmark - Mandatory):  
  
Building Number:  
  
Zone Number:  
  
Street Number: Summary of Steps/Troubleshooting done:  
  
Comments (MANDATORY):

---

## Row 165: Multi SIM Service | Changed Plan - Issued Price for Multi SIM is incorrect in bill

### Ticket Type

Multi SIM Service

### General notes

N/A

### Issue

Changed Plan - Issued Price for Multi SIM is incorrect in bill

### Sub-Issue

N/A

### Notes

- Check the latest plan change order for the Primary Number. Verify if the Multi SIM price line item has the correct Add/Delete Actions.  
  
- Plan Change Order with Multi SIM price is complete and is correctly reflected, raise a Incorrect Price on Bill TT"

### Source

Customer

### TT Category

Complaints

### Area

Billing

### Sub-Area

Payment Dispute

### TT Template

Issue: MultiSIM - Issued Price for Multi SIM is incorrect in bill  
  
MultiSIM Serial:  
  
MSISDN :  
  
Plan:  
  
Date of Provisioning:  
  
Billing Cycle :  
  
How much the customer supposed to be charged:  
  
How much the customer was charged :  
  
Total Bill :  
  
Total Incorrect Charges :  
  
Is there any order created to modify the customer plan prior to the incorrect charges dates ?  
  
If Yes  
  
What is the order :  
  
Order Number:  
  
Date of the order :  
  
Order status :  
  
What is the Plan reflected in the installed assets :  
  
What is the Plan reflected in the Bill :  
  
Incorrect Bill Number :  
  
Adjustment Amount:  
  
Alternate Contact number :  
  
Preferred Time for Callback (MANDATORY) :  
  
Comments (MANDATORY):

---

## Row 166: Multi SIM Service | Secondary SIM Swap done - not reflected

### Ticket Type

Multi SIM Service

### General notes

N/A

### Issue

Secondary SIM Swap done - not reflected

### Sub-Issue

N/A

### Notes

-Check if SIM Swap Order for Secondary SIM is completed. If Failed, Proceed with Failed Order BAU.  
  
- If it is complete, raise TT

### Source

Customer

### TT Category

Complaints

### Area

General Complaints

### Sub-Area

Others

### TT Template

Issue: MultiSIM - Secondary SIM Swap done - not reflected  
  
MultiSIM Serial:  
  
MSISDN :  
  
Date of SIM Swap Order:  
  
Order Number:  
  
Order Status:  
  
Is the customer unable to use the new SIM?: (Y/N)  
  
Previous SIM Serial:  
  
New SIM Serial:  
  
Alternate Contact number :  
  
Preferred Time for Callback (MANDATORY) :  
  
Comments (MANDATORY):

---

## Row 167: Multi SIM Service | Multi SIM Order Failed

### Ticket Type

Multi SIM Service

### General notes

N/A

### Issue

Multi SIM Order Failed

### Sub-Issue

N/A

### Notes

1. Check the fulfillment status of the order.  
2. If it says Failed, DO NOT escalate orders that have been failed ONLY for less than 12 hours.  
  NOTE : SLA for failed orders is 12 hours

### Source

Customer

### TT Category

Complaints

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

Issue: Failed Order  
MSISDN :  
Plan:  
Account Number :  
Order# :  
Order Date :  
Order status :  
NOTE: SLA for failed order is 12 Hrs- If the failed Order is still within SLA , please don't raise TT.  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 168: Mute Service | Mute On but is not working

### Ticket Type

Mute Service

### General notes

N/A

### Issue

Mute On but is not working

### Sub-Issue

N/A

### Notes

Verify if addition of Mute Add On order is completed. If failed, proceed with Failed Order TS BAU  
  
- If Order is complete, check Whitelist Profile View and confirm if "Mute" is "Y".  
  
-If it is N or any other value, capture details of the last failed call (MSISDN and Timestamp) and then raise TT.

### Source

Customer

### TT Category

Complaints

### Area

Voice Calls

### Sub-Area

Others

### TT Template

Issue: Mute - Mute on but Not Working  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Is Mute Add on in Assets (Y/N):  
  
Is Mute Setting On in MVA:  
  
Timestamp of last incoming call:  
  
MSISDN of last incoming call:  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY):  
  
Comments (MANDATORY):

---

## Row 169: Mute Service | Mute is Off but blocking is still active

### Ticket Type

Mute Service

### General notes

N/A

### Issue

Mute is Off but blocking is still active

### Sub-Issue

N/A

### Notes

Verify with the customer the details of the latest call where a local number was not allowed to reach the customer. If the number shared is not a local number, please advise customer accordingly.   
  
- If customer attempted to delete the Mute add on from their side, verify if deletion of Mute order is completed. If failed, proceed with Failed Order TS BAU  
  
- If Delete Order is complete or the customer did not want to delete the add on and has confirmed that the setting appears Off from their end, capture details of the last failed call (MSISDN and Timestamp) and then raise TT.

### Source

Customer

### TT Category

Complaints

### Area

Voice Calls

### Sub-Area

Others

### TT Template

Issue: Mute - Mute is Off but blocking is still active  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Is Mute Add on in Assets (Y/N):  
  
Is Mute Setting On in MVA:  
  
Timestamp of last attempted incoming call:  
  
MSISDN of last attempted incoming call:  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY):  
  
Comments (MANDATORY):

---

## Row 170: Mute Service | Unable to Activate/Deactivate Mute via MVA - Failed

### Ticket Type

Mute Service

### General notes

N/A

### Issue

Unable to Activate/Deactivate Mute via MVA - Failed

### Sub-Issue

N/A

### Notes

Verify if the Mute add on is present in the customer's assets in Open UI.  
  
 - If not present, advise customer that you can activate the product on their behalf  
  
 - If it is present, check Whitelist Profile View in Siebel and check if "Mute" is displaying the correct setting  
  
 - Raise TT

### Source

Customer

### TT Category

Complaints

### Area

My Vodafone App

### Sub-Area

Others

### TT Template

Issue: Mute - Unable to Activate/Deactivate Mute via MVA - Failed  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Is Mute Add on in Assets (Y/N):  
  
What is the current setting of Mute in MVA: (Active/Inactive)  
  
Issue or Error Faced:  
  
Timestamp of last attempt to change the setting:  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY):  
  
Comments (MANDATORY):

---

## Row 171: Mute Service | Unable to Activate/Deactivate Mute via USSD – Failed

### Ticket Type

Mute Service

### General notes

N/A

### Issue

Unable to Activate/Deactivate Mute via USSD – Failed

### Sub-Issue

N/A

### Notes

Verify what error the customer received when they tried the code.  
  
- If it is "Add On is not present”, inform the customer that the Mute Add On needs to be activated first. Assist customer in activating the add on.  
  
- If it is a different error, check if the Mute Add On is present in the customer's Assets (If it is not, go back to the previous step)  
  
- If it is present, ask customer of their last attempt and capture the timestamp. Raise TT for Unable to Activate/Deactivate Add On

### Source

Customer

### TT Category

Complaints

### Area

USSD

### Sub-Area

Accessibility

### TT Template

Issue: Mute - Unable to Activate/Deactivate Mute via USSD - Failed  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Is Mute Add on in Assets (Y/N):  
  
Issue or Error Faced:  
  
Timestamp of last attempt to change the setting:  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY):  
  
Comments (MANDATORY):

---

## Row 172: Mute Service | Unable to toggle Mute On/Off - App and Widget Issue

### Ticket Type

Mute Service

### General notes

N/A

### Issue

Unable to toggle Mute On/Off - App and Widget Issue

### Sub-Issue

N/A

### Notes

Obtain details of what issue the customer is facing with the toggle.  
  
 - Raise TT

### Source

Customer

### TT Category

Complaints

### Area

My Vodafone App

### Sub-Area

Others

### TT Template

Issue: Mute - Unable to toggle Mute On/Off - App and Widget Issue  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Is Mute Add on in Assets (Y/N):  
  
Issue or Error Faced:  
  
Timestamp of last attempt to change the setting:  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY):  
  
Comments (MANDATORY):

---

## Row 173: Mute Service | Mute Order Failed

### Ticket Type

Mute Service

### General notes

N/A

### Issue

Mute Order Failed

### Sub-Issue

N/A

### Notes

1. Check the fulfillment status of the order.  
2. If it says Failed, DO NOT escalate orders that have been failed ONLY for less than 12 hours.  
  NOTE : SLA for failed orders is 12 hours

### Source

Customer

### TT Category

Complaints

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

Issue: Failed Order  
MSISDN :  
Plan:  
Account Number :  
Order# :  
Order Date :  
Order status :  
NOTE: SLA for failed order is 12 Hrs- If the failed Order is still within SLA , please don't raise TT.  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 174: MVA eKYC | Activation failure

### Ticket Type

MVA eKYC

### General notes

N/A

### Issue

Activation failure

### Sub-Issue

N/A

### Notes

(eSIM / Blank SIM) Issue: Unable to Unsubscribe and Blacklist Customer)

### Source

Customer

### TT Category

Request

### Area

Refund

### Sub-Area

Online Refund

### TT Template

Issue: eKYC Activation failure/ Order CancellationConfirmation Order Number/ payment reference:(Optional)  
Order Type: Blank SIM activation/ eSIM activation  
Full Name:  
QID #:  
Email ID:  
Amount Paid:  
Date & time of The Order:  
Last 4 digits of card: NA  
Proof of Payment (Optional) Attached or not : (For calls not needed but for chats -good to have that information)  
Comments: Payment successful but activation failed/ Order cancellation due to customer change of mind

---

## Row 175: MVA eKYC | Order Cancellation

(Prepaid)

### Ticket Type

MVA eKYC

### General notes

N/A

### Issue

Order Cancellation  
  
(Prepaid)

### Sub-Issue

N/A

### Notes

Prepaid Order Cancellation

### Source

Customer

### TT Category

Request

### Area

Refund

### Sub-Area

Online Refund

### TT Template

Issue: Order Cancellation Request ( eKYC Prepaid passport activation)  
  
Confirmation Order Number:   
  
Full Name:  Danish  
  
QID/Passport #:  
  
Selected Number:  
  
Contact Number:  
  
Amount to be Paid: Credit card/Debit card, etc  
  
Date of Purchase  
  
Product Type :  
  
SIM Type : eSIM/Physical  
  
Last 4 digits of card:  
  
Proof of Payment: Not mandatory  
  
Comments:

---

## Row 176: MVA eKYC | Refund

### Ticket Type

MVA eKYC

### General notes

N/A

### Issue

Refund

### Sub-Issue

N/A

### Notes

(Home Delivery /Store pick up)

### Source

Customer

### TT Category

Request

### Area

Refund

### Sub-Area

Online Refund

### TT Template

Issue:  eKYC eShop Order not Present in OMS (SIM/Service)  
Full Name:  
QID #:  
Contact Number:  
Amount Paid:  
Date of Purchase:  
Number Purchased (MSISDN):  
Prepaid or Postpaid:  
Last 4 digits of card:  
Proof of Payment: Not mandatory  
(For calls not needed but for chats -good to have that information)  
Comments:  
Delivery Address Information:  
Building Name/Number:  
Street Name/Number:  
Town/City*:  
Comments

---

## Row 177: MVA eKYC | eKYC Email not Received ​

### Ticket Type

MVA eKYC

### General notes

N/A

### Issue

eKYC Email not Received ​

### Sub-Issue

N/A

### Notes

Email not received after completing eKYC

### Source

Customer

### TT Category

Request

### Area

Refund

### Sub-Area

Online Refund

### TT Template

Issue:  eKYC Email Not received  
Order number  
Email address  
Phone number  
Purchased number  
Prepaid/post-paid  
Credit card number  
  
Type of Delivery (Home delivery-Shop delivery) :   
  
Time of transaction:  
  
Type of Delivery (Esim/Normal SIM Delivery):

---

## Row 178: My Vodafone Portal (EBU | Login Failure

### Ticket Type

My Vodafone Portal (EBU

### General notes

N/A

### Issue

Login Failure

### Sub-Issue

N/A

### Notes

1.  Email Contact Validation  
  
• Ensure the email is part of the contact under the account.  
  
• Check for typos or extra spaces in the email address.  
  
• If missing, NO TICKET TO BE RAISED Business Care to add the email to the contact record before proceeding.  
  
2.  Unique ID Association  
  
• Email must be linked to only one Unique ID.  
  
• If an email is linked to multiple IDs, portal creation should fail. NO TICKET TO BE RAISED.  
  
3. Account Name Length  
  
• Company name must be less than 32 characters.  
  
• If longer NO TICKET TO BE RAISED:  
  
○ Trigger alert to send email to IDM and with:  
  
- Company short name  
  
- Account number  
  
- Account name  
  
- Email ID  
  
○ This step occurs after adding the email as chooser under Account Affiliation tab.  
  
4. Parent Account Contact  
  
• Contact under the parent account cannot be blank.  
  
• Business ID must be part of the parent account.  
  
5.  Chooser Marking  
  
• Email associated with the contact must be marked as chooser under Account  
  
6. Affiliation tab.  
  
• Attachment Naming Format  
  
• Attachment must follow format:  
  
○ ID_AccountNumber  
  
○ Example: 1234567890  
  
7. New Email Requests NO TICKET TO BE RAISED  
  
• If a new email is requested and not part of the current contact:  
           ○ Chooser approval required.  
           ○ Confirm mapping type: CR or QID.  
If mapped with QID, QID must be provided.

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Account Number :  
Account Name :  
login portal email :  
registered phone Number :  
Error Message :  
Screenshot attachment error Mandatory

---

## Row 179: My Vodafone Portal (EBU | Login Credentials Don’t Match

### Ticket Type

My Vodafone Portal (EBU

### General notes

N/A

### Issue

Login Credentials Don’t Match

### Sub-Issue

N/A

### Notes

1.  Email Contact Validation  
  
• Ensure the email is part of the contact under the account.  
  
• Check for typos or extra spaces in the email address.  
  
• If missing, NO TICKET TO BE RAISED Business Care to add the email to the contact record before proceeding.  
  
2.  Unique ID Association  
  
• Email must be linked to only one Unique ID.  
  
• If an email is linked to multiple IDs, portal creation should fail. NO TICKET TO BE RAISED.  
  
3. Account Name Length  
  
• Company name must be less than 32 characters.  
  
• If longer NO TICKET TO BE RAISED:  
  
○ Trigger alert to send email to IDM and with:  
  
- Company short name  
  
- Account number  
  
- Account name  
  
- Email ID  
  
○ This step occurs after adding the email as chooser under Account Affiliation tab.  
  
4. Parent Account Contact  
  
• Contact under the parent account cannot be blank.  
  
• Business ID must be part of the parent account.  
  
5.  Chooser Marking  
  
• Email associated with the contact must be marked as chooser under Account  
  
6. Affiliation tab.  
  
• Attachment Naming Format  
  
• Attachment must follow format:  
  
○ ID_AccountNumber  
  
○ Example: 1234567890  
  
7. New Email Requests NO TICKET TO BE RAISED  
  
• If a new email is requested and not part of the current contact:  
           ○ Chooser approval required.  
           ○ Confirm mapping type: CR or QID.  
If mapped with QID, QID must be provided.

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Account Number :  
Account Name :  
login portal email :  
registered phone Number :  
Error Message :  
Screenshot attachment error Mandatory

---

## Row 180: My Vodafone Portal (EBU | Email contact is Invalid

### Ticket Type

My Vodafone Portal (EBU

### General notes

N/A

### Issue

Email contact is Invalid

### Sub-Issue

N/A

### Notes

1.  Email Contact Validation  
  
• Ensure the email is part of the contact under the account.  
  
• Check for typos or extra spaces in the email address.  
  
• If missing, NO TICKET TO BE RAISED Business Care to add the email to the contact record before proceeding.  
  
2.  Unique ID Association  
  
• Email must be linked to only one Unique ID.  
  
• If an email is linked to multiple IDs, portal creation should fail. NO TICKET TO BE RAISED.  
  
3. Account Name Length  
  
• Company name must be less than 32 characters.  
  
• If longer NO TICKET TO BE RAISED:  
  
○ Trigger alert to send email to IDM and with:  
  
- Company short name  
  
- Account number  
  
- Account name  
  
- Email ID  
  
○ This step occurs after adding the email as chooser under Account Affiliation tab.  
  
4. Parent Account Contact  
  
• Contact under the parent account cannot be blank.  
  
• Business ID must be part of the parent account.  
  
5.  Chooser Marking  
  
• Email associated with the contact must be marked as chooser under Account  
  
6. Affiliation tab.  
  
• Attachment Naming Format  
  
• Attachment must follow format:  
  
○ ID_AccountNumber  
  
○ Example: 1234567890  
  
7. New Email Requests NO TICKET TO BE RAISED  
  
• If a new email is requested and not part of the current contact:  
           ○ Chooser approval required.  
           ○ Confirm mapping type: CR or QID.  
If mapped with QID, QID must be provided.

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Account Number :  
Account Name :  
login portal email :  
registered phone Number :  
Error Message :  
Screenshot attachment error Mandatory

---

## Row 181: My Vodafone Portal (EBU | OTP Not Receiving

### Ticket Type

My Vodafone Portal (EBU

### General notes

N/A

### Issue

OTP Not Receiving

### Sub-Issue

N/A

### Notes

1.  Email Contact Validation  
  
• Ensure the email is part of the contact under the account.  
  
• Check for typos or extra spaces in the email address.  
  
• If missing, NO TICKET TO BE RAISED Business Care to add the email to the contact record before proceeding.  
  
2.  Unique ID Association  
  
• Email must be linked to only one Unique ID.  
  
• If an email is linked to multiple IDs, portal creation should fail. NO TICKET TO BE RAISED.  
  
3. Account Name Length  
  
• Company name must be less than 32 characters.  
  
• If longer NO TICKET TO BE RAISED:  
  
○ Trigger alert to send email to IDM and with:  
  
- Company short name  
  
- Account number  
  
- Account name  
  
- Email ID  
  
○ This step occurs after adding the email as chooser under Account Affiliation tab.  
  
4. Parent Account Contact  
  
• Contact under the parent account cannot be blank.  
  
• Business ID must be part of the parent account.  
  
5.  Chooser Marking  
  
• Email associated with the contact must be marked as chooser under Account  
  
6. Affiliation tab.  
  
• Attachment Naming Format  
  
• Attachment must follow format:  
  
○ ID_AccountNumber  
  
○ Example: 1234567890  
  
7. New Email Requests NO TICKET TO BE RAISED  
  
• If a new email is requested and not part of the current contact:  
           ○ Chooser approval required.  
           ○ Confirm mapping type: CR or QID.  
If mapped with QID, QID must be provided.

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Account Number :  
Account Name :  
login portal email :  
registered phone Number :  
OTP Request Date & Time (within 24 Hrs):  
Error Message :  
Screenshot attachment error Mandatory

---

## Row 182: My Vodafone Portal (EBU | IOT Detail not showing up

### Ticket Type

My Vodafone Portal (EBU

### General notes

N/A

### Issue

IOT Detail not showing up

### Sub-Issue

N/A

### Notes

1.  Email Contact Validation  
  
• Ensure the email is part of the contact under the account.  
  
• Check for typos or extra spaces in the email address.  
  
• If missing, NO TICKET TO BE RAISED Business Care to add the email to the contact record before proceeding.  
  
2.  Unique ID Association  
  
• Email must be linked to only one Unique ID.  
  
• If an email is linked to multiple IDs, portal creation should fail. NO TICKET TO BE RAISED.  
  
3. Account Name Length  
  
• Company name must be less than 32 characters.  
  
• If longer NO TICKET TO BE RAISED:  
  
○ Trigger alert to send email to IDM and with:  
  
- Company short name  
  
- Account number  
  
- Account name  
  
- Email ID  
  
○ This step occurs after adding the email as chooser under Account Affiliation tab.  
  
4. Parent Account Contact  
  
• Contact under the parent account cannot be blank.  
  
• Business ID must be part of the parent account.  
  
5.  Chooser Marking  
  
• Email associated with the contact must be marked as chooser under Account  
  
6. Affiliation tab.  
  
• Attachment Naming Format  
  
• Attachment must follow format:  
  
○ ID_AccountNumber  
  
○ Example: 1234567890  
  
7. New Email Requests NO TICKET TO BE RAISED  
  
• If a new email is requested and not part of the current contact:  
           ○ Chooser approval required.  
           ○ Confirm mapping type: CR or QID.  
If mapped with QID, QID must be provided.

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Account Number:  
Account Name:  
login portal email:  
registered phone number:  
Which IOT numbers are not showing (Samples):  
Timestamp Of Attempt:  
Screenshot of Error(Mandatory)  
Comments:

---

## Row 183: My Vodafone Portal (EBU | Request is Not Processed/Completed in Siebel But Completed in Portal (SIM Swap not working, Add-on, etc)

### Ticket Type

My Vodafone Portal (EBU

### General notes

N/A

### Issue

Request is Not Processed/Completed in Siebel But Completed in Portal (SIM Swap not working, Add-on, etc)

### Sub-Issue

N/A

### Notes

1.  Email Contact Validation  
  
• Ensure the email is part of the contact under the account.  
  
• Check for typos or extra spaces in the email address.  
  
• If missing, NO TICKET TO BE RAISED Business Care to add the email to the contact record before proceeding.  
  
2.  Unique ID Association  
  
• Email must be linked to only one Unique ID.  
  
• If an email is linked to multiple IDs, portal creation should fail. NO TICKET TO BE RAISED.  
  
3. Account Name Length  
  
• Company name must be less than 32 characters.  
  
• If longer NO TICKET TO BE RAISED:  
  
○ Trigger alert to send email to IDM and with:  
  
- Company short name  
  
- Account number  
  
- Account name  
  
- Email ID  
  
○ This step occurs after adding the email as chooser under Account Affiliation tab.  
  
4. Parent Account Contact  
  
• Contact under the parent account cannot be blank.  
  
• Business ID must be part of the parent account.  
  
5.  Chooser Marking  
  
• Email associated with the contact must be marked as chooser under Account  
  
6. Affiliation tab.  
  
• Attachment Naming Format  
  
• Attachment must follow format:  
  
○ ID_AccountNumber  
  
○ Example: 1234567890  
  
7. New Email Requests NO TICKET TO BE RAISED  
  
• If a new email is requested and not part of the current contact:  
           ○ Chooser approval required.  
           ○ Confirm mapping type: CR or QID.  
If mapped with QID, QID must be provided.

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Account Number :  
  
Account Name :  
  
login portal email :  
  
registered phone Number :  
  
What Action Customer Tried on Portal:  
  
On Which MSISDN Customer tried the Action:  
  
Timestamp Of Attempt:  
  
Screenshot of Portal Successful Completion (Mandatory):  
  
Comments:

---

## Row 184: Network Coverage | Consumer/Enterprise - Non Chooser/Reimbursement | No Network Coverage

### Ticket Type

Network Coverage

### General notes

Notes  
Key point to remember:  
If you are creating a ticket related to Network or Slow data, always select the correct Area and Sub-Area.  
Make sure to Submit the ticket so that it will be routed to the right queue.

### Issue

Consumer/Enterprise - Non Chooser/Reimbursement

### Sub-Issue

No Network Coverage

### Notes

Notes  
System Checks  
• Is there an outage (planned –unplanned)   
• Barring Check  
Check if the number is active in the system. If it is active, proceed with the steps below:  
• Check if the customer has any barring in the assets  
  If customer has any barring in the assets (Admin Bar, Collection Bar (OG Bar) or Suspension), advise them accordingly i.e. pay their Bill  
(Click here for more details)  
• Check the Network View for any barring  
  If the customer has any barring in the Network View, check for notes (public notes and activities) regarding the barring and advise the customer accordingly  
• Check the SIM State on Surepay View  
  If the status is Barred PREACTIVE or CEDBPREACTIVE, if so, advise the customer to make a recharge and make a chargeable event.  
   
•     Check if the customer has enough credits/minutes /bill limit to make calls (For Dropped Calls only)Troubleshooting Steps  
   
• Airplane Mode : Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
• Change Network Mode (4G/5G)  
  On iPhone (IOS Devices)   
                       Go to Settings > Cellular Data Options>Voice & Data>Switch to 4G/5G  
  On Android Devices   
                       Go to Settings>Connections>Mobile Networks>Network Mode> Switch to different Network Modes to see which mode will provide a better signal  
   
• Reset Network Settings  
  Go to Settings > General > Reset > Reset Network Settings.   
   
•  Try SIM card in another handset  
  • If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  • If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Network Coverage

### Sub-Area

No Network Coverage/Emergency Calls Only

### TT Template

Issue: No Network Coverage/Emergency Calls Only  
  
MSISDN:  
How many signal bars:  
Is this happening all day or just on certain times of the day:  
What time of day does it happen?  
Date & Time (Latest Timestamp) issue started-Mandatory:  
Is this a HOME or WORK location?  
Problem at one particular location or multiple locations?  
Problem is Indoors or Outdoors?  
Radio Access Type / network (4G, 5G):  
Location Details (Mandatory)  
Building Number:  
Zone Number:  
Street Number:  
  
Building Type: What type of building do you live in? Villa, or Apartment or Other (please specify):  
  
Floor Number : On which floor is the issue occurring? :  
  
Issue Location: Is the issue happening throughout the entire building or only in a specific part (please specify)? :  
  
Part of the Building/House Affected: Which part of the building or house is experiencing the issue(please specify)?:  
Is this a HOME or WORK location? (Mandatory):  
Handset/Device Model:  
Alternate Number:  
Preferred Time for Callback (MANDATORY) :  
Summary of Steps/Troubleshooting done:  
Comments (MANDATORY):

---

## Row 185: Network Coverage | Consumer/Enterprise - Non Chooser/Reimbursement | Indoor Coverage

### Ticket Type

Network Coverage

### General notes

Notes  
Key point to remember:  
If you are creating a ticket related to Network or Slow data, always select the correct Area and Sub-Area.  
Make sure to Submit the ticket so that it will be routed to the right queue.

### Issue

Consumer/Enterprise - Non Chooser/Reimbursement

### Sub-Issue

Indoor Coverage

### Notes

Notes  
System Checks  
• Is there an outage (planned –unplanned)   
• Barring Check  
Check if the number is active in the system. If it is active, proceed with the steps below:  
• Check if the customer has any barring in the assets  
  If customer has any barring in the assets (Admin Bar, Collection Bar (OG Bar) or Suspension), advise them accordingly i.e. pay their Bill  
(Click here for more details)  
• Check the Network View for any barring  
  If the customer has any barring in the Network View, check for notes (public notes and activities) regarding the barring and advise the customer accordingly  
• Check the SIM State on Surepay View  
  If the status is Barred PREACTIVE or CEDBPREACTIVE, if so, advise the customer to make a recharge and make a chargeable event.  
   
•     Check if the customer has enough credits/minutes /bill limit to make calls (For Dropped Calls only)Troubleshooting Steps  
   
• Airplane Mode : Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
• Change Network Mode (4G/5G)  
  On iPhone (IOS Devices)   
                       Go to Settings > Cellular Data Options>Voice & Data>Switch to 4G/5G  
  On Android Devices   
                       Go to Settings>Connections>Mobile Networks>Network Mode> Switch to different Network Modes to see which mode will provide a better signal  
   
• Reset Network Settings  
  Go to Settings > General > Reset > Reset Network Settings.   
   
•  Try SIM card in another handset  
  • If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  • If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Network Coverage

### Sub-Area

Indoor Coverage

### TT Template

Issue: Indoor Coverage  
  
MSISDN:  
  
How many signal bars:  
  
Is there a good coverage Outdoor Yes or No?  
  
Did it every work before in this location Yes or No?  
  
When was the last time it worked? Date and Time:  
  
Is this happening all day or just on certain times of the day Yes or No?  
  
What time of day does it happen?  
  
Latest Timestamp of the issue reported within 24 hours (Mandatory):  
  
Problem at one particular location or multiple locations?  
  
Radio Access Type / network (4G, 5G):  
  
Is this a HOME or WORK location?  
  
Location Details (Mandatory):  
  
Building Number:  
  
Zone Number:  
  
Street Number:  
  
Building Type: What type of building do you live in? Villa, or Apartment or Other (please specify):  
   
Floor Number : On which floor is the issue occurring? :  
   
Issue Location: Is the issue happening throughout the entire building or only in a specific part (please specify)? :  
   
Part of the Building/House Affected: Which part of the building or house is experiencing the issue(please specify)?:  
Is this a HOME or WORK location? (Mandatory):  
  
Handset/Device Model:  
  
Alternate Number:  
  
Preferred Time for Callback (MANDATORY) :  
  
Summary of Steps/Troubleshooting done:  
  
Comments (MANDATORY):

---

## Row 186: Network Coverage | Consumer/Enterprise - Non Chooser/Reimbursement | Dropped Calls

### Ticket Type

Network Coverage

### General notes

Notes  
Key point to remember:  
If you are creating a ticket related to Network or Slow data, always select the correct Area and Sub-Area.  
Make sure to Submit the ticket so that it will be routed to the right queue.

### Issue

Consumer/Enterprise - Non Chooser/Reimbursement

### Sub-Issue

Dropped Calls

### Notes

Notes  
System Checks  
• Is there an outage (planned –unplanned)   
• Barring Check  
Check if the number is active in the system. If it is active, proceed with the steps below:  
• Check if the customer has any barring in the assets  
  If customer has any barring in the assets (Admin Bar, Collection Bar (OG Bar) or Suspension), advise them accordingly i.e. pay their Bill  
(Click here for more details)  
• Check the Network View for any barring  
  If the customer has any barring in the Network View, check for notes (public notes and activities) regarding the barring and advise the customer accordingly  
• Check the SIM State on Surepay View  
  If the status is Barred PREACTIVE or CEDBPREACTIVE, if so, advise the customer to make a recharge and make a chargeable event.  
   
•     Check if the customer has enough credits/minutes /bill limit to make calls (For Dropped Calls only)Troubleshooting Steps  
   
• Airplane Mode : Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
• Change Network Mode (4G/5G)  
  On iPhone (IOS Devices)   
                       Go to Settings > Cellular Data Options>Voice & Data>Switch to 4G/5G  
  On Android Devices   
                       Go to Settings>Connections>Mobile Networks>Network Mode> Switch to different Network Modes to see which mode will provide a better signal  
   
• Reset Network Settings  
  Go to Settings > General > Reset > Reset Network Settings.   
   
•  Try SIM card in another handset  
  • If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  • If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Network Coverage

### Sub-Area

Drop calls

### TT Template

Issue: Dropped Calls  
  
MSISDN:  
  
Is this happening on one number all numbers?  
  
Is it happening to local or international calls?  
  
B number (sample number that the customer tried but did not connect):  
  
Destination Country if International:  
  
Does the customer have enough balance to make calls: Yes/No:  
  
Exact Error message the customer hears when making calls:  
  
Is the customer facing the error in other locations? Yes or No:  
  
Has the phone been restarted after the issue is encountered Yes or No:  
  
Handset Model:  
  
Handset Signal Presence/Strength (How many bars):  
  
Radio Access Type / network (4G, 5G):  
  
Date/Time the service last worked last (Mandatory):  
  
Timestamp of the recent failed call attempt:  
  
Location Details (Mandatory)  
  
Building Number:  
  
Zone Number:  
  
Street Number:  
  
Landmark (Buildings, Malls & Shops Nearby):  
  
Building Type: What type of building do you live in? Villa, or Apartment or Other (please specify):  
   
Floor Number : On which floor is the issue occurring? :  
   
Issue Location: Is the issue happening throughout the entire building or only in a specific part (please specify)? :  
   
Part of the Building/House Affected: Which part of the building or house is experiencing the issue(please specify)?:  
Preferred Time for Callback (MANDATORY) :  
  
Alternate Contact Number:  
  
Troubleshooting Steps Done:  
Comments (MANDATORY):

---

## Row 187: Network Coverage | Consumer/Enterprise - Non Chooser/Reimbursement | Voice Quality

### Ticket Type

Network Coverage

### General notes

Notes  
Key point to remember:  
If you are creating a ticket related to Network or Slow data, always select the correct Area and Sub-Area.  
Make sure to Submit the ticket so that it will be routed to the right queue.

### Issue

Consumer/Enterprise - Non Chooser/Reimbursement

### Sub-Issue

Voice Quality

### Notes

Notes  
System Checks  
• Is there an outage (planned –unplanned)   
• Barring Check  
Check if the number is active in the system. If it is active, proceed with the steps below:  
• Check if the customer has any barring in the assets  
  If customer has any barring in the assets (Admin Bar, Collection Bar (OG Bar) or Suspension), advise them accordingly i.e. pay their Bill  
(Click here for more details)  
• Check the Network View for any barring  
  If the customer has any barring in the Network View, check for notes (public notes and activities) regarding the barring and advise the customer accordingly  
• Check the SIM State on Surepay View  
  If the status is Barred PREACTIVE or CEDBPREACTIVE, if so, advise the customer to make a recharge and make a chargeable event.  
   
•     Check if the customer has enough credits/minutes /bill limit to make calls (For Dropped Calls only)Troubleshooting Steps  
   
• Airplane Mode : Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
• Change Network Mode (4G/5G)  
  On iPhone (IOS Devices)   
                       Go to Settings > Cellular Data Options>Voice & Data>Switch to 4G/5G  
  On Android Devices   
                       Go to Settings>Connections>Mobile Networks>Network Mode> Switch to different Network Modes to see which mode will provide a better signal  
   
• Reset Network Settings  
  Go to Settings > General > Reset > Reset Network Settings.   
   
•  Try SIM card in another handset  
  • If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  • If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Network Coverage

### Sub-Area

Voice Quality

### TT Template

Issue: Voice Quality  
  
MSISDN:  
  
Is this happening on one number all numbers?  
  
Is it happening to local or international calls?  
  
B number (sample number that the customer tried):  
  
Destination Country if International:  
  
Does the customer have enough balance to make calls: Yes/No:  
  
Exact Error message the customer hears when making calls:  
  
Is the customer facing the error in other locations? Yes or No:  
  
Has the phone been restarted after the issue is encountered Yes or No:  
  
Handset Model:  
  
Handset Signal Presence/Strength (How many bars):  
  
Radio Access Type / network (4G, 5G):  
  
Date/Time the service last worked last (Mandatory):  
  
Timestamp of the recent failed call attempt:  
  
Location Details (Mandatory)  
  
Building Number:  
  
Zone Number:  
  
Street Number:  
  
Landmark (Buildings, Malls & Shops Nearby):  
  
Building Type: What type of building do you live in? Villa, or Apartment or Other (please specify):  
   
Floor Number : On which floor is the issue occurring? :  
   
Issue Location: Is the issue happening throughout the entire building or only in a specific part (please specify)? :  
   
Part of the Building/House Affected: Which part of the building or house is experiencing the issue(please specify)?:  
Preferred Time for Callback (MANDATORY) :  
  
Alternate Contact Number:  
  
Troubleshooting Steps Done:  
  
Comments (MANDATORY):

---

## Row 188: Network Coverage | Consumer/Enterprise - Non Chooser/Reimbursement | Signal Fluctuation

### Ticket Type

Network Coverage

### General notes

Notes  
Key point to remember:  
If you are creating a ticket related to Network or Slow data, always select the correct Area and Sub-Area.  
Make sure to Submit the ticket so that it will be routed to the right queue.

### Issue

Consumer/Enterprise - Non Chooser/Reimbursement

### Sub-Issue

Signal Fluctuation

### Notes

Notes  
System Checks  
• Is there an outage (planned –unplanned)   
• Barring Check  
Check if the number is active in the system. If it is active, proceed with the steps below:  
• Check if the customer has any barring in the assets  
  If customer has any barring in the assets (Admin Bar, Collection Bar (OG Bar) or Suspension), advise them accordingly i.e. pay their Bill  
(Click here for more details)  
• Check the Network View for any barring  
  If the customer has any barring in the Network View, check for notes (public notes and activities) regarding the barring and advise the customer accordingly  
• Check the SIM State on Surepay View  
  If the status is Barred PREACTIVE or CEDBPREACTIVE, if so, advise the customer to make a recharge and make a chargeable event.  
   
•     Check if the customer has enough credits/minutes /bill limit to make calls (For Dropped Calls only)Troubleshooting Steps  
   
• Airplane Mode : Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
• Change Network Mode (4G/5G)  
  On iPhone (IOS Devices)   
                       Go to Settings > Cellular Data Options>Voice & Data>Switch to 4G/5G  
  On Android Devices   
                       Go to Settings>Connections>Mobile Networks>Network Mode> Switch to different Network Modes to see which mode will provide a better signal  
   
• Reset Network Settings  
  Go to Settings > General > Reset > Reset Network Settings.   
   
•  Try SIM card in another handset  
  • If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  • If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Network Coverage

### Sub-Area

Data Speed Fluctuation

### TT Template

Issue: Signal Fluctuation  
MSISDN:  
How many signal bars:  
Is this happening all day or just on certain times of the day:  
What time of day does it happen?  
Date & Time (Latest Timestamp) issue started-Mandatory:      
Is this a HOME or WORK location?  
Problem at one particular location or multiple locations?  
Problem is Indoors or Outdoors?  
Radio Access Type / network (4G, 5G):   
Location Details (Mandatory):   
GPS Coordinates:  
Building Number:  
Zone Number:  
Street Number:  
Landmark (Name of Malls, Shops or Buildings nearby):  
Building Type: What type of building do you live in? Villa, or Apartment or Other (please specify):  
Floor Number : On which floor is the issue occurring? :  
Issue Location: Is the issue happening throughout the entire building or only in a specific part (please specify)? :  
Part of the Building/House Affected: Which part of the building or house is experiencing the issue(please specify)?:  
   
Is this a HOME or WORK location? (Mandatory):  
Handset/Device Model :  
Alternate Number:  
Preferred Time for Callback (MANDATORY) :  
Summary of Steps/Troubleshooting done:  
Comments (MANDATORY):  
  
Tagging  
Topic: Network Coverage and connectivity  
Sub-Topic: Coverage  
Area: Coverage Issue  
Zone/Area: (Select customer Zone/Area)  
Mandatory Information:

---

## Row 189: Network Coverage | Consumer/Enterprise - Non Chooser/Reimbursement | Data Speed Fluctuation

### Ticket Type

Network Coverage

### General notes

Notes  
Key point to remember:  
If you are creating a ticket related to Network or Slow data, always select the correct Area and Sub-Area.  
Make sure to Submit the ticket so that it will be routed to the right queue.

### Issue

Consumer/Enterprise - Non Chooser/Reimbursement

### Sub-Issue

Data Speed Fluctuation

### Notes

Notes  
System Checks  
• Is there an outage (planned –unplanned)   
• Barring Check  
Check if the number is active in the system. If it is active, proceed with the steps below:  
• Check if the customer has any barring in the assets  
  If customer has any barring in the assets (Admin Bar, Collection Bar (OG Bar) or Suspension), advise them accordingly i.e. pay their Bill  
(Click here for more details)  
• Check the Network View for any barring  
  If the customer has any barring in the Network View, check for notes (public notes and activities) regarding the barring and advise the customer accordingly  
• Check the SIM State on Surepay View  
  If the status is Barred PREACTIVE or CEDBPREACTIVE, if so, advise the customer to make a recharge and make a chargeable event.  
   
•     Check if the customer has enough credits/minutes /bill limit to make calls (For Dropped Calls only)Troubleshooting Steps  
   
• Airplane Mode : Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
• Change Network Mode (4G/5G)  
  On iPhone (IOS Devices)   
                       Go to Settings > Cellular Data Options>Voice & Data>Switch to 4G/5G  
  On Android Devices   
                       Go to Settings>Connections>Mobile Networks>Network Mode> Switch to different Network Modes to see which mode will provide a better signal  
   
• Reset Network Settings  
  Go to Settings > General > Reset > Reset Network Settings.   
   
•  Try SIM card in another handset  
  • If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  • If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Network Coverage

### Sub-Area

Slow Data Performance

### TT Template

Issue: Slow Data Performance  
  
MSISDN:  
  
Speed Test Results  
  
Upload Speed :  
  
Download Speed :  
  
Is the VPN Disabled (Yes or No):  
  
Current Balance:  
  
Speed throttling product is on RTB (Yes or No):  
  
Apps (applications experiencing the slowness):  
  
Date & Time (Latest Timestamp) issue started-Mandatory:  
  
Radio Access Type / network (4G, 5G):  
  
Problem is Indoors or Outdoors?  
  
Location Details (Mandatory)  
  
Location Name/Address/Landmark:  
  
Building Number:  
  
Zone Number:  
  
Street Number:  
  
Building Type: What type of building do you live in? Villa, or Apartment or Other (please specify):  
   
Floor Number : On which floor is the issue occurring? :  
   
Issue Location: Is the issue happening throughout the entire building or only in a specific part (please specify)? :  
   
Part of the Building/House Affected: Which part of the building or house is experiencing the issue(please specify)?:  
Is this a HOME or WORK location? (Mandatory):  
  
Handset/Device Model:  
  
Alternate Number:  
  
Preferred Time for Callback (MANDATORY) :  
  
Summary of Steps/Troubleshooting done:  
  
Comments (MANDATORY):

---

## Row 190: Network Coverage | Enterprise - Company Paid - Choosers | Indoor Coverage

### Ticket Type

Network Coverage

### General notes

Notes  
Key point to remember:  
If you are creating a ticket related to Network or Slow data, always select the correct Area and Sub-Area.  
Make sure to Submit the ticket so that it will be routed to the right queue.

### Issue

Enterprise - Company Paid - Choosers

### Sub-Issue

Indoor Coverage

### Notes

Notes  
Issue: Indoor Coverage  
Note: Use this Guide when customers do not have any Network Coverage at all or device shows Emergency Calls Only  
Always check for any communicated outage or planned maintenance and if customer is in the area impacted, advise the customer to try again later.  
  
Probing Questions  
Signal Presence or Strength  
•	Ask the customer how many signal bars do you see?  
•	Is this happening all day or just on certain times of the day?  
Note: If the customer is using a 5G CPE/4G Device and not a handset, please use the correct TT Guide for Home Internet.  
Location Details  
•  Was the customer able to use the Vodafone Services/connection in this location before?  
•  Is this happening in one location only or on all locations?  
•  Is it happening indoors or outdoors?  
•  Is it a home or work location?  
Phone Restart  
Suggestion: Restart the PhoneTroubleshooting Steps  
   
• Airplane Mode : Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
• Change Network Mode (4G/5G)  
  On iPhone (IOS Devices)   
                       Go to Settings > Cellular Data Options>Voice & Data>Switch to 4G/5G  
  On Android Devices   
                       Go to Settings>Connections>Mobile Networks>Network Mode> Switch to different Network Modes to see which mode will provide a better signal  
   
• Reset Network Settings  
  Go to Settings > General > Reset > Reset Network Settings.   
   
•  Try SIM card in another handset  
  • If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  • If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Network Coverage

### Sub-Area

Indoor Coverage

### TT Template

Issue: Indoor coverage  
MSISDN:  
Account name:  
Account #:  
Agent ID (AM):  
Chooser Contac #:  
Restarted device? (Y/N)  
Toggled airplane mode? (Y/N)  
Still an issue after restart/airplane? (Y/N)  
How many signal bars:  
VPN off? (Y/N):  
Good outdoor coverage? (Y/N)  
Worked here before? (Y/N)  
Last worked (date/time):  
All day or certain times?  
Started recently or always? (date/time)  
Time of day happens:  
Problem at one location or multiple?  
Network type (4G/5G):  
Other users affected? (Y/N)  
Is this a HOME or WORK location?  
Location details (mandatory):  
Building #:  
Zone #:  
Street #:  
Nearby landmark:  
Building name:  
Google Coordinates :   
Floor # (issue floor):  
Issue area (whole building or part?):  
Affected area (specify):  
Home or work? (mandatory):  
The impacted area size in square meters (m²)  (multiply the length by the width)?:   
Building type:  
High Rise buildings above 14 floors? :  
Low Rise buildings from 1 to 14 floors? :   
Commercial buildings with horizontal distance above 70 meter and the number of floors below 7? :  
Hotel/School? :   
Last bill amount (mandatory):  
Device model:  
Device software version:  
Alt. #:  
Best callback time (mandatory):  
Troubleshooting done:  
Comments (mandatory):

---

## Row 191: Network Coverage | Enterprise - Company Paid - Choosers | Dropped Calls

### Ticket Type

Network Coverage

### General notes

Notes  
Key point to remember:  
If you are creating a ticket related to Network or Slow data, always select the correct Area and Sub-Area.  
Make sure to Submit the ticket so that it will be routed to the right queue.

### Issue

Enterprise - Company Paid - Choosers

### Sub-Issue

Dropped Calls

### Notes

Notes  
Issue: Dropped Calls  
Note: Use this Guide when customers do not have any Network Coverage at all or device shows Emergency Calls Only  
Always check for any communicated outage or planned maintenance and if customer is in the area impacted, advise the customer to try again later.  
  
Probing Questions  
Signal Presence or Strength  
•	Ask the customer how many signal bars do you see?  
•	Is this happening all day or just on certain times of the day?  
Note: If the customer is using a 5G CPE/4G Device and not a handset, please use the correct TT Guide for Home Internet.  
Location Details  
•  Was the customer able to use the Vodafone Services/connection in this location before?  
•  Is this happening in one location only or on all locations?  
•  Is it happening indoors or outdoors?  
•  Is it a home or work location?  
Phone Restart  
Suggestion: Restart the PhoneTroubleshooting Steps  
   
• Airplane Mode : Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
• Change Network Mode (4G/5G)  
  On iPhone (IOS Devices)   
                       Go to Settings > Cellular Data Options>Voice & Data>Switch to 4G/5G  
  On Android Devices   
                       Go to Settings>Connections>Mobile Networks>Network Mode> Switch to different Network Modes to see which mode will provide a better signal  
   
• Reset Network Settings  
  Go to Settings > General > Reset > Reset Network Settings.   
   
•  Try SIM card in another handset  
  • If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  • If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Network Coverage

### Sub-Area

Drop calls

### TT Template

Issue: Dropped calls  
  
MSISDN:  
  
Account name:  
  
Account #:  
  
Agent ID (AM):  
  
Chooser Contact# :  
  
One number or all numbers?  
  
Local or international calls?  
  
B-number (sample) - Mandatory:  
  
Destination country (if intl):  
  
Roaming or in-country?  
  
Call Type: Outgoing / Incoming / Both?:  
  
During setup or ongoing call?  
  
Avg. time before drop (if drop):  
  
Sudden drop or voice breaks first?  
  
Frequency (every/random/specific time):  
  
Enough balance? (Y/N):  
  
Error message (exact):  
  
Other locations too? (Y/N):  
  
Restarted after issue? (Y/N):  
  
Signal bars:  
  
Network type (4G/5G):  
  
Others affected? (Y/N)  
  
Tested on another device? (Y/N)  
  
Started recently or always? (day/time)  
  
Last worked (date/time) – mandatory:  
  
Failed call timestamp (latest):  
  
Location details – mandatory:  
  
Building #:  
  
Zone #:  
  
Street #:  
  
Nearby landmark:  
  
Building name:  
  
Google Coordinates (mandatory):  
  
Building type (villa/apartment/other):  
  
Issue floor #:  
  
Issue area (whole building or part?):  
  
Affected area (specify):  
  
Home/work (mandatory):  
  
Device model:  
  
Device software version:  
  
Alt. contact #:  
  
Best callback time (mandatory):  
  
Steps done:  
  
Comments (mandatory):

---

## Row 192: Network Coverage | Enterprise - Company Paid - Choosers | Data Speed Fluctuation

### Ticket Type

Network Coverage

### General notes

Notes  
Key point to remember:  
If you are creating a ticket related to Network or Slow data, always select the correct Area and Sub-Area.  
Make sure to Submit the ticket so that it will be routed to the right queue.

### Issue

Enterprise - Company Paid - Choosers

### Sub-Issue

Data Speed Fluctuation

### Notes

Notes  
Issue: Data Speed Fluctuation  
Note: Use this Guide when customers do not have any Network Coverage at all or device shows Emergency Calls Only  
Always check for any communicated outage or planned maintenance and if customer is in the area impacted, advise the customer to try again later.  
  
Probing Questions  
Signal Presence or Strength  
•	Ask the customer how many signal bars do you see?  
•	Is this happening all day or just on certain times of the day?  
Note: If the customer is using a 5G CPE/4G Device and not a handset, please use the correct TT Guide for Home Internet.  
Location Details  
•  Was the customer able to use the Vodafone Services/connection in this location before?  
•  Is this happening in one location only or on all locations?  
•  Is it happening indoors or outdoors?  
•  Is it a home or work location?  
Phone Restart  
Suggestion: Restart the PhoneTroubleshooting Steps  
   
• Airplane Mode : Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
• Change Network Mode (4G/5G)  
  On iPhone (IOS Devices)   
                       Go to Settings > Cellular Data Options>Voice & Data>Switch to 4G/5G  
  On Android Devices   
                       Go to Settings>Connections>Mobile Networks>Network Mode> Switch to different Network Modes to see which mode will provide a better signal  
   
• Reset Network Settings  
  Go to Settings > General > Reset > Reset Network Settings.   
   
•  Try SIM card in another handset  
  • If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  • If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Network Coverage

### Sub-Area

Data Speed Fluctuation

### TT Template

Issue: Data speed fluctuation  
  
MSISDN:  
  
Account name:  
  
Account #:  
  
Agent ID (AM):  
  
Chooser Contact# :  
  
Speed test (if any):  
  
Upload:  
  
Download:  
  
Restarted device? (Y/N)  
  
Airplane mode toggled? (Y/N)  
  
Still slow after restart/airplane? (Y/N)  
  
VPN off? (Y/N):  
  
Balance:  
  
RTB throttle? (Y/N):  
  
Affected apps (specific/all):  
  
App name (if specific):  
  
IP (if specific): https://whatismyipaddress.com/  
  
Tested other device? (Y/N)  
  
All devices or one device?  
  
Started recently or always? (day/time)  
  
All day or certain times?  
  
Wi‑Fi/hotspot off? (Y/N)  
  
Issue start (latest timestamp) – mandatory:  
  
Network type (4G/5G):  
  
Indoors or outdoors?  
  
Location (mandatory):  
  
Building #:  
  
Zone #:  
  
Street #:  
  
Nearby landmark:  
  
Building name:  
  
Google coords (mandatory):  
  
Building type (villa/apartment/other):  
  
Issue floor #:  
  
Issue area (whole building or part?):  
  
Affected area (specify):  
  
HOME or WORK location? (Mandatory):  
  
Device model:  
  
Device software version:  
  
Alt. #:  
  
Best callback time (mandatory):  
  
Troubleshooting done:  
  
Comments (mandatory):

---

## Row 193: Network Coverage | Enterprise - Company Paid - Choosers | Signal Fluctuation

### Ticket Type

Network Coverage

### General notes

Notes  
Key point to remember:  
If you are creating a ticket related to Network or Slow data, always select the correct Area and Sub-Area.  
Make sure to Submit the ticket so that it will be routed to the right queue.

### Issue

Enterprise - Company Paid - Choosers

### Sub-Issue

Signal Fluctuation

### Notes

Notes  
Issue: Signal Fluctuation  
Note: Use this Guide when customers do not have any Network Coverage at all or device shows Emergency Calls Only  
Always check for any communicated outage or planned maintenance and if customer is in the area impacted, advise the customer to try again later.  
  
Probing Questions  
Signal Presence or Strength  
•	Ask the customer how many signal bars do you see?  
•	Is this happening all day or just on certain times of the day?  
Note: If the customer is using a 5G CPE/4G Device and not a handset, please use the correct TT Guide for Home Internet.  
Location Details  
•  Was the customer able to use the Vodafone Services/connection in this location before?  
•  Is this happening in one location only or on all locations?  
•  Is it happening indoors or outdoors?  
•  Is it a home or work location?  
Phone Restart  
Suggestion: Restart the PhoneTroubleshooting Steps  
   
• Airplane Mode : Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
• Change Network Mode (4G/5G)  
  On iPhone (IOS Devices)   
                       Go to Settings > Cellular Data Options>Voice & Data>Switch to 4G/5G  
  On Android Devices   
                       Go to Settings>Connections>Mobile Networks>Network Mode> Switch to different Network Modes to see which mode will provide a better signal  
   
• Reset Network Settings  
  Go to Settings > General > Reset > Reset Network Settings.   
   
•  Try SIM card in another handset  
  • If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  • If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Network Coverage

### Sub-Area

Signal Fluctuation

### TT Template

Issue: Signal Fluctuation  
  
MSISDN:  
  
Account name:  
  
Account #:  
  
Agent ID (AM):  
  
Contact #:  
  
Restarted device? (Y/N)  
  
Airplane mode on/off? (Y/N)  
  
Still after restart/airplane? (Y/N)  
  
How many signal bars:  
  
Signal Drops Completely or fluctuates?  
  
Happening while Stationed or moving?  
  
Affects voice/data/both?  
  
Others customers affected? (Y/N)  
  
Started when? (day/time)  
  
All day or certain times?  
  
What Time of day?  
  
Issue start (latest timestamp) – mandatory:  
  
One location or multiple?  
  
Indoors or outdoors?  
  
Network type (4G/5G):  
  
Location (mandatory):  
  
Building #:  
  
Zone #:  
  
Street #:  
  
Nearby landmark:  
  
Building name:  
  
Google Coordinates :  
  
Building type (villa/apartment/other):  
  
Issue floor #:  
  
Issue area (whole building or part?):  
  
Affected area (specify):  
  
Home or work? (mandatory):  
  
Device model:  
  
Alt. #:  
  
Best callback time (mandatory):  
  
Troubleshooting done:  
  
Comments (mandatory):

---

## Row 194: Network Coverage | Enterprise - Company Paid - Choosers | No Network Coverage

### Ticket Type

Network Coverage

### General notes

Notes  
Key point to remember:  
If you are creating a ticket related to Network or Slow data, always select the correct Area and Sub-Area.  
Make sure to Submit the ticket so that it will be routed to the right queue.

### Issue

Enterprise - Company Paid - Choosers

### Sub-Issue

No Network Coverage

### Notes

Notes  
Issue: No Network Coverage/Emergency Calls Only  
Note: Use this Guide when customers do not have any Network Coverage at all or device shows Emergency Calls Only  
Always check for any communicated outage or planned maintenance and if customer is in the area impacted, advise the customer to try again later.  
  
Probing Questions  
Signal Presence or Strength  
•	Ask the customer how many signal bars do you see?  
•	Is this happening all day or just on certain times of the day?  
Note: If the customer is using a 5G CPE/4G Device and not a handset, please use the correct TT Guide for Home Internet.  
Location Details  
•  Was the customer able to use the Vodafone Services/connection in this location before?  
•  Is this happening in one location only or on all locations?  
•  Is it happening indoors or outdoors?  
•  Is it a home or work location?  
Phone Restart  
Suggestion: Restart the PhoneTroubleshooting Steps  
   
• Airplane Mode : Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
• Change Network Mode (4G/5G)  
  On iPhone (IOS Devices)   
                       Go to Settings > Cellular Data Options>Voice & Data>Switch to 4G/5G  
  On Android Devices   
                       Go to Settings>Connections>Mobile Networks>Network Mode> Switch to different Network Modes to see which mode will provide a better signal  
   
• Reset Network Settings  
  Go to Settings > General > Reset > Reset Network Settings.   
   
•  Try SIM card in another handset  
  • If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  • If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Network Coverage

### Sub-Area

No Network Coverage/Emergency Calls Only

### TT Template

Issue: No network/Emergency calls only  
  
MSISDN:  
  
Account name:  
  
Account #:  
  
Agent ID (AM):  
  
Chooser Contact# :  
  
SIM swap done? (Y/N)  
  
Handset swap done? (Y/N)  
  
Restarted device? (Y/N)  
  
Airplane mode toggled? (Y/N)  
  
Still no service after restart/airplane? (Y/N)  
  
Signal bars:  
  
All day or certain times?  
  
Time of day?  
  
Issue start (latest timestamp) – mandatory:  
  
One location or multiple?  
  
Indoors or outdoors?  
  
Network type (4G/5G):  
  
Others affected? (Y/N)  
  
Started recently or always? (day/time)  
  
Location details (mandatory):  
  
Building #:  
  
Zone #:  
  
Street #:  
  
Nearby landmark:  
  
Building name:  
  
Google coords:  
  
Building type (villa/apartment/other):  
  
Issue floor #:  
  
Issue area (whole building or part?):  
  
Affected area (specify):  
  
Home/work (mandatory):  
  
Last bill (mandatory):  
  
Device model:  
  
Device Software version:  
  
Alt. #:  
  
Best callback time (mandatory):  
  
Troubleshooting done:  
  
Comments (mandatory):

---

## Row 195: Network Coverage | Enterprise - Company Paid - Choosers | Voice Quality

### Ticket Type

Network Coverage

### General notes

Notes  
Key point to remember:  
If you are creating a ticket related to Network or Slow data, always select the correct Area and Sub-Area.  
Make sure to Submit the ticket so that it will be routed to the right queue.

### Issue

Enterprise - Company Paid - Choosers

### Sub-Issue

Voice Quality

### Notes

Notes  
Issue: Voice Quality  
Note: Use this Guide when customers do not have any Network Coverage at all or device shows Emergency Calls Only  
Always check for any communicated outage or planned maintenance and if customer is in the area impacted, advise the customer to try again later.  
  
Probing Questions  
Signal Presence or Strength  
•	Ask the customer how many signal bars do you see?  
•	Is this happening all day or just on certain times of the day?  
Note: If the customer is using a 5G CPE/4G Device and not a handset, please use the correct TT Guide for Home Internet.  
Location Details  
•  Was the customer able to use the Vodafone Services/connection in this location before?  
•  Is this happening in one location only or on all locations?  
•  Is it happening indoors or outdoors?  
•  Is it a home or work location?  
Phone Restart  
Suggestion: Restart the PhoneTroubleshooting Steps  
   
• Airplane Mode : Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
• Change Network Mode (4G/5G)  
  On iPhone (IOS Devices)   
                       Go to Settings > Cellular Data Options>Voice & Data>Switch to 4G/5G  
  On Android Devices   
                       Go to Settings>Connections>Mobile Networks>Network Mode> Switch to different Network Modes to see which mode will provide a better signal  
   
• Reset Network Settings  
  Go to Settings > General > Reset > Reset Network Settings.   
   
•  Try SIM card in another handset  
  • If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  • If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Network Coverage

### Sub-Area

Voice Quality

### TT Template

Issue: Voice Quality  
  
MSISDN:  
  
Account name:  
  
Account #:  
  
Agent ID (AM):  
  
Chooser Contact# :  
  
One number or all numbers?  
  
Local or international calls?  
  
B-number (sample) - Mandatory:  
  
Destination country (if intl):  
  
Roaming or in-country?  
  
Call Type: Outgoing / Incoming / Both?:  
  
During setup or ongoing call?  
  
Avg. time before drop (if drop):  
  
Sudden drop or voice breaks first?  
  
Frequency (every/random/specific time):  
  
Enough balance? (Y/N):  
  
Error message (exact):  
  
Other locations too? (Y/N):  
  
Restarted after issue? (Y/N):  
  
Signal bars:  
  
Network type (4G/5G):  
  
Others affected? (Y/N)  
  
Tested on another device? (Y/N)  
  
Started recently or always? (day/time)  
  
Last worked (date/time) – mandatory:  
  
Failed call timestamp (latest):  
  
Location details – mandatory:  
  
Building #:  
  
Zone #:  
  
Street #:  
  
Nearby landmark:  
  
Building name:  
  
Google Coordinates (mandatory):  
  
Building type (villa/apartment/other):  
  
Issue floor #:  
  
Issue area (whole building or part?):  
  
Affected area (specify):  
  
Home/work (mandatory):  
  
Device model:  
  
Device software version:  
  
Alt. contact #:  
  
Best callback time (mandatory):  
  
Steps done:  
  
Comments (mandatory):

---

## Row 196: Network Coverage | Enterprise - Company Paid - Choosers | Slow Data Perfromance

### Ticket Type

Network Coverage

### General notes

Notes  
Key point to remember:  
If you are creating a ticket related to Network or Slow data, always select the correct Area and Sub-Area.  
Make sure to Submit the ticket so that it will be routed to the right queue.

### Issue

Enterprise - Company Paid - Choosers

### Sub-Issue

Slow Data Perfromance

### Notes

Notes  
Use the script for Outage below:  
English:-  
We are currently experiencing some technical issues with our Internet service and you may experience service interruptions or slowness in data speed. We are working on resolving this as soon as possible. We apologize for any inconvenience and thank you for your patience. Can I assist you with something else?  
   
Send SMS from OPEN UI with device troubleshooting steps at any point wherein customer did not wish to complete the Troubleshooting on the call. Click here to view the SMS  
   
You would need to ask the customer when the proper time to call after the customer completed the troubleshooting shared via SMS. If issue still not resolved, raise the TTNotes  
System Check  
Q. Is the number barred in the assets or in the network view?  
A. If the number is barred, please ask the customer to pay his bills.   
   
Q. Is the customer in the throttling bucket?  
A. If customer is in Throttling Bucket, Please ask the customer either to add add-on or upgrade plan  
   
Q. Perform end the data session.  
A. Must do it ( Do not inform the customer with ending data session performed) (Steps in attachment).  
   
Whether the trouble ticket raised for same concern in last 30 days.  
If there is no bar in the assets nor in the network view, Customer is not using from throttled buckets then please proceed with next step (Probing Questions )Notes  
Signal Presence or Strength*  
Q1. If there is a weak or strong signal presence on the handset. How many signal bars do you see?  
A: If the customer has 1-2 signal bars, then its (network issue) , please use the Network Troubleshooting Guide.  
Q2. Is this happening all day or just on certain times of the day?  
A: If this is happening all day so it might be a network issue or device issue (try the SIM in other phone ).  
Q3. Is this happening on all applications or just one app?  
A: If this is happening on one app only ;please ask the customer to uninstall and install the app   
Location Details*  
Q1. Was the customer able to use faster data connection in this area before?  
A. If yes, Try SIM in different phone.  
Q2. Is this happening in one location only or on all locations?  
A. If its in one location then it might be network issue, if all location is phone issue.  
Q3. Is it happening indoors or outdoors?   
Q4. Is there any other users having same issue or its for one single user ?  
A. if Single user, please ask csutomer to try SIM in different phone.  
Speed Test*  
Q1. Ask the customer to go to Speedtest.net and perform a speed test   
Q2. Ask for the download and upload speed results (keep the rsult handy in case TT is raised )Notes  
Troubleshooting Steps  
Check device settings and handset compatibility to make sure device is not set to 3G ( 3G Sunset ) click here to view the steps, if the settings were set correctly and issue still persists then follow below TS  
1. Turn Flight Mode ON and OFF – after the call   
2. Turn off the WIFI    
3. Disable VPN     
4. Disable Hotspot     
5. Change network band setting from 5G/4G  
6. Is location refreshed  
7. Is it dual SIM or single SIM device  
If Dual SIM device, ensure Vodafone SIM is selected as the primary SIM for mobile data.  
8. Phone requires a restart /Reset Network Setting. After call  
   
Note : Send SMS from OPEN UI with device troubleshooting steps at any point wherein customer did not wish to complete the Troubleshooting on the call. Click here to view the SMS  
   
Check Picture Guide in below attachment for further explanation about Device Troubleshooting steps.

### Source

Customer

### TT Category

Complaints

### Area

Network Coverage

### Sub-Area

Slow Data Performance

### TT Template

Issue: Slow data Performance  
  
MSISDN:  
  
Acct name:  
  
Account #:  
  
Agent ID (AM):  
  
Chooser Contact #:  
  
Current Balance:  
  
Speed-throttle on RTB? (Y/N):  
  
Speed test (if available):  
  
Upload:  
  
Download:  
  
Restarted device? (Y/N)  
  
Airplane mode Toggled? (Y/N)  
  
Still slow after restart/airplane? (Y/N)  
  
VPN disabled? (Y/N):  
  
Affected apps (specific/all):  
  
App name (if specific):  
  
IP address (if specific):  
  
Tested with Another Device? (Y/N)  
  
Issue with all devices or one device?  
  
All day or certain times?  
  
Wi‑Fi/hotspot off during test? (Y/N)  
  
Started recently or always? (date/time)  
  
Issue start (latest timestamp) – mandatory:  
  
Network type (4G/5G):  
  
Indoors or outdoors?  
  
Location details (mandatory):  
  
Nearby landmark (mall/shop/building):  
  
Building #:  
  
Zone #:  
  
Street #:  
  
Building name:  
  
Google coordinates (Mandatory) :  
  
Building type (villa/apartment/other):  
  
Floor # (where issue occurs):  
  
Issue area (whole building or part?):  
  
Affected area (specify):  
  
Is this a HOME or WORK location? (Mandatory):  
  
Device model:  
  
Device software version:  
  
Alt. #:  
  
Preffered callback time (mandatory):  
  
Troubleshooting done:  
  
Comments (mandatory):

---

## Row 197: Number Management | Number management | Multiple Resale of Number

### Ticket Type

Number Management

### General notes

N/A

### Issue

Number management

### Sub-Issue

Multiple Resale of Number

### Notes

> Verify any proof of purchase from the customer.  
1. Check order history to validate customer's claim then cross-check contacts.  
2. Check notes or activities for further validation.  
3. Verify with number management team for the required actions.  
4. If the issue needs to be escalated to the vendors, please raise a trouble ticket.  
> Multiple Resale of Number  
> TON - Number Issue  
> MOI Disconnection  
> 2 owners - 1 Number  
> Ported Out Numbers

### Source

Customer

### TT Category

Requests

### Area

Account Management

### Sub-Area

Number Recycling

### TT Template

Issue: Multiple Resale of Number  
MSISDN:  
Account Number :  
Plan:  
Alternate Contact Number:  
Original Customer Name with ID:  
New Customer Name with QID:  
Date or year initially activated on the Original customer:  
Date of new provisioning:  
Root Cause of the issue:  
Is there a disconnection order?:  
Status of the Disconnection Order:  
Sure pay Status:  
NOTE: Return the number to the original owner (specify the QID) and offer the other customer a number of the same value or Refund the amount the new customer paid for.  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 198: Number Management | Number management | MOI disconnection issues – customer updated info but number was disconnected

### Ticket Type

Number Management

### General notes

N/A

### Issue

Number management

### Sub-Issue

MOI disconnection issues – customer updated info but number was disconnected

### Notes

> Verify any proof of purchase from the customer.  
1. Check order history to validate customer's claim then cross-check contacts.  
2. Check notes or activities for further validation.  
3. Verify with number management team for the required actions.  
4. If the issue needs to be escalated to the vendors, please raise a trouble ticket.  
> Multiple Resale of Number  
> TON - Number Issue  
> MOI Disconnection  
> 2 owners - 1 Number  
> Ported Out Numbers

### Source

Customer

### TT Category

Requests

### Area

Account Management

### Sub-Area

Number Recycling

### TT Template

Issue: MOI disconnection issues – customer updated info but number was disconnected  
MSISDN:  
Plan :  
Extras and Bonus :  
Discount :  
Customer ID :  
Account # :  
Search with Customer ID and Check the orders in the Customer Account:  
Is there any disconnection order ( Yes/ No ):  
MSISDN Status: ( Acquired / Available / Blocked etc.):  
Provisioning Order# :  
Check Bulk Note :  
Is the number is part of Bulk Action ( MOI disconnection or Bulk provisioning )  
Did the customer visited the store to update the ID prior to the disconnection date notice stated on the public notes?:  
Is the new QID attached on Siebel?  
Note : If the above mentioned is checked and you can't find any trace for the number in Siebel , the customer needs to visit the store to present a proof of purchasing. Otherwise, if it was a valid complaint  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):Account Number :  
Plan :  
Customer ID number:  
Provision Order # :  
Provisioning order Status :  
Date of the Provisioning order :  
Is there an attached Proof of Purchase (Yes/No)?:  
If there is no Provisioning Order in Siebel, please attach the Proof of purchase and create a provisioning order.  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 199: Number Management | Number management | Active numbers are sold to other customers - two owners

### Ticket Type

Number Management

### General notes

N/A

### Issue

Number management

### Sub-Issue

Active numbers are sold to other customers - two owners

### Notes

> Verify any proof of purchase from the customer.  
1. Check order history to validate customer's claim then cross-check contacts.  
2. Check notes or activities for further validation.  
3. Verify with number management team for the required actions.  
4. If the issue needs to be escalated to the vendors, please raise a trouble ticket.  
> Multiple Resale of Number  
> TON - Number Issue  
> MOI Disconnection  
> 2 owners - 1 Number  
> Ported Out Numbers

### Source

Customer

### TT Category

Requests

### Area

Account Management

### Sub-Area

Number Recycling

### TT Template

Issue: Active numbers are sold to other customers - two owners  
MSISDN:  
Account Number :  
Plan:  
Alternate Contact Number:  
Original Customer Name with ID:  
New Customer Name with QID:  
Date or year initially activated on the Original customer:  
Date of new provisioning:  
Root Cause of the issue:  
Is there a disconnection order?:  
Status of the Disconnection Order:  
Sure pay Status:  
NOTE: Return the number to the original owner (specify the QID) and offer the other customer a number of the same value or Refund the amount the new customer paid for.  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):Plan :  
Extras and Bonus :  
Discount :  
Customer ID :  
Account # :  
Search with Customer ID and Check the orders in the Customer Account:  
Is there any disconnection order ( Yes/ No ):  
MSISDN Status: ( Acquired / Available / Blocked etc.):  
Provisioning Order# :  
Check Bulk Note :  
Is the number is part of Bulk Action ( MOI disconnection or Bulk provisioning )  
Did the customer visited the store to update the ID prior to the disconnection date notice stated on the public notes?:  
Is the new QID attached on Siebel?  
Note : If the above mentioned is checked and you can't find any trace for the number in Siebel , the customer needs to visit the store to present a proof of purchasing. Otherwise, if it was a valid complaint  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 200: Number Management | Number management | TON related issues

### Ticket Type

Number Management

### General notes

N/A

### Issue

Number management

### Sub-Issue

TON related issues

### Notes

> Verify any proof of purchase from the customer.  
1. Check order history to validate customer's claim then cross-check contacts.  
2. Check notes or activities for further validation.  
3. Verify with number management team for the required actions.  
4. If the issue needs to be escalated to the vendors, please raise a trouble ticket.  
> Multiple Resale of Number  
> TON - Number Issue  
> MOI Disconnection  
> 2 owners - 1 Number  
> Ported Out Numbers

### Source

Customer

### TT Category

Requests

### Area

Account Management

### Sub-Area

Number Recycling

### TT Template

Issue: TON related issues  
MSISDN:  
Account Number :  
Plan:  
Alternate Contact Number:  
Original Customer Name with ID:  
New Customer Name with QID:  
Date or year initially activated on the Original customer:  
Date of new provisioning:  
Root Cause of the issue:  
Is there a disconnection order?:  
Status of the Disconnection Order:  
Sure pay Status:  
NOTE: Return the number to the original owner (specify the QID) and offer the other customer a number of the same value or Refund the amount the new customer paid for.  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):Account Number :  
Plan:  
Alternate Contact Number:  
Original Customer Name with ID:  
New Customer Name with QID:  
Date or year initially activated on the Original customer:  
Date of new provisioning:  
Root Cause of the issue:  
Is there a disconnection order?:  
Status of the Disconnection Order:  
Sure pay Status:  
NOTE: Return the number to the original owner (specify the QID) and offer the other customer a number of the same value or Refund the amount the new customer paid for.  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 201: Number Management | Number management | Numbers already ported out but appeared available with Vodafone and was sold to a different customer

### Ticket Type

Number Management

### General notes

N/A

### Issue

Number management

### Sub-Issue

Numbers already ported out but appeared available with Vodafone and was sold to a different customer

### Notes

> Verify any proof of purchase from the customer.  
1. Check order history to validate customer's claim then cross-check contacts.  
2. Check notes or activities for further validation.  
3. Verify with number management team for the required actions.  
4. If the issue needs to be escalated to the vendors, please raise a trouble ticket.  
> Multiple Resale of Number  
> TON - Number Issue  
> MOI Disconnection  
> 2 owners - 1 Number  
> Ported Out Numbers

### Source

Customer

### TT Category

Requests

### Area

Account Management

### Sub-Area

Number Recycling

### TT Template

Issue: Numbers already ported out but appeared available with Vodafone and was sold to a different customer  
MSISDN:  
MSISDN Value :  
Plan:  
Alternate Contact Number:  
Original Customer Name with ID:  
New Customer Name with QID:  
Date or year initially activated on the Original customer:  
Port-out date:  
Date of new provisioning:  
Root Cause of the issue:  
Is there a disconnection order?:  
Status of the Disconnection Order:  
Sure pay Status:  
Checked the status of the number with Ooredoo/MNP Support?:  
NOTE: Offer the customer a number of the same value or Refund the amount the new customer paid for. Then disconnect the number from Vodafone after confirmation from MNP support that no update will be sent to NPAS.  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 202: Number Management | Number not on Siebel | Number is not on Siebel

### Ticket Type

Number Management

### General notes

N/A

### Issue

Number not on Siebel

### Sub-Issue

Number is not on Siebel

### Notes

Notes  
1. Verify if MSISDN is active with the customer.1. Query with Customer ID , and check if there is any proof on Siebel that the requested MSISDN is linked to the customer account.  
2. If there is no proof on Siebel that this number belongs to the customer, customer needs to provide Proof of purchase.  
3. If the customer has proof of purchase , Please raised a TT in the customer Account and attach the Proof of Purchase after your create an order in Siebel to provision the MSISDN in the customer account.   
  
NOTE: If there is no CAF On Siebel , CAF needs to be signed again by the customer.

### Source

Customer

### TT Category

Requests

### Area

Account Management

### Sub-Area

Number Recycling

### TT Template

Issue: Number is not on Siebel  
MSISDN:  
Account Number :  
Plan :  
Customer ID number:  
Provision Order # :  
Provisioning order Status :  
Date of the Provisioning order :  
Is there an attached Proof of Purchase (Yes/No)?:  
If there is no Provisioning Order in Siebel, please attach the Proof of purchase and create a provisioning order.  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 203: Number Recycling | Care | Available

### Ticket Type

Number Recycling

### General notes

Notes  
System check:    
Click here to view how to check the status of the number

### Issue

Care

### Sub-Issue

Available

### Notes

Notes  
• Validate the Security question land proceed.  
• Please proceed with checking the Number status in OpenUI. Click here to check number status

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 204: Number Recycling | Care | Transitional

### Ticket Type

Number Recycling

### General notes

Notes  
System check:    
Click here to view how to check the status of the number

### Issue

Care

### Sub-Issue

Transitional

### Notes

Notes  
• Validate the Security question land proceed.  
• Please proceed with checking the Number status in OpenUI. Click here to check number status

### Source

Customer

### TT Category

Requests

### Area

Account Management

### Sub-Area

Number Recycling

### TT Template

TT Template  
Request : Number Reservation/Recycling Request  
MSISDN :  
Account #:  
QID:  
Customer Name:

---

## Row 205: Number Recycling | Care | Not Available (Number not showing in Open UI)

### Ticket Type

Number Recycling

### General notes

Notes  
System check:    
Click here to view how to check the status of the number

### Issue

Care

### Sub-Issue

Not Available (Number not showing in Open UI)

### Notes

Notes  
• Validate the Security question land proceed.  
• Please proceed with checking the Number status in OpenUI. Click here to check number status

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 206: Number Recycling | Care | Disconnected

### Ticket Type

Number Recycling

### General notes

Notes  
System check:    
Click here to view how to check the status of the number

### Issue

Care

### Sub-Issue

Disconnected

### Notes

Notes  
• Validate the Security question land proceed.  
• Please proceed with checking the Number status in OpenUI. Click here to check number status

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 207: Number Recycling | Retail | Available

### Ticket Type

Number Recycling

### General notes

Notes  
System check:    
Click here to view how to check the status of the number

### Issue

Retail

### Sub-Issue

Available

### Notes

Notes  
• Validate the Security question land proceed.  
• Please proceed with checking the Number status in OpenUI. Click here to check number status

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 208: Number Recycling | Retail | Transitional

### Ticket Type

Number Recycling

### General notes

Notes  
System check:    
Click here to view how to check the status of the number

### Issue

Retail

### Sub-Issue

Transitional

### Notes

Notes  
• Validate the Security question land proceed.  
• Please proceed with checking the Number status in OpenUI. Click here to check number status

### Source

Customer

### TT Category

Requests

### Area

Account Management

### Sub-Area

Number Recycling

### TT Template

TT Template  
Request : Number Reservation/Recycling Request  
MSISDN :  
Account #:  
QID:  
Customer Name:

---

## Row 209: Number Recycling | Retail | Not Available (Number not showing in Open UI)

### Ticket Type

Number Recycling

### General notes

Notes  
System check:    
Click here to view how to check the status of the number

### Issue

Retail

### Sub-Issue

Not Available (Number not showing in Open UI)

### Notes

Notes  
• Validate the Security question land proceed.  
• Please proceed with checking the Number status in OpenUI. Click here to check number status

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 210: Number Recycling | Retail | Disconnected

### Ticket Type

Number Recycling

### General notes

Notes  
System check:    
Click here to view how to check the status of the number

### Issue

Retail

### Sub-Issue

Disconnected

### Notes

Notes  
• Validate the Security question land proceed.  
• Please proceed with checking the Number status in OpenUI. Click here to check number status

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 211: Order related | Prepaid | Issue with E-Configurator

### Ticket Type

Order related

### General notes

N/A

### Issue

Prepaid

### Sub-Issue

Issue with E-Configurator

### Notes

Notes  
Please select the appropriate reason customer is calling for.  
  
1. Adjustments - Select when adjustment is failed while posting into customer account  
2. Disconnection - Select when you are not able to disconnect the MSISDN   
3. Issue with E-Configurator - When you are not able to process an order while adding/removing/disconnection in OpenUI  
4. Migration - Select when you are not able to migrate the MSISDN for Pre to Post/Post to Pre  
5. Primary MSISDN - Select when you are not able to change the Primary MSISDN for that specific account  
6. Provisioning Manual - Select when provisioning order is completed but not reflecting on the assets Troubleshooting  
7. SIM Swap - Select when you are not able to perform SIM Swap  
8. TON - Select when you are not able to perform TON order Notes  
Troubleshooting Steps:  
1. Read the error message appears in e-configurator as it will provide the exact reason for the error.  
2. Verify that all necessary actions have been raised correctly.  
4. Check for any previous open order that might cause the error.  
4. If all else fails, please raise a trouble ticket

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Unable to Submit Order

### TT Template

TT Template  
Issue: Issue with E-Configurator  
MSISDN :  
Plan:  
Account Number :  
Order Date:  
Error Message :  
Order Status:  
Are all actions raised correctly (Yes/No)?:  
Any previous order that might cause the error (Yes/No)?:  
If yes, please provide details:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 212: Order related | Prepaid | Disconnection

### Ticket Type

Order related

### General notes

N/A

### Issue

Prepaid

### Sub-Issue

Disconnection

### Notes

Notes  
Please select the appropriate reason customer is calling for.  
  
1. Adjustments - Select when adjustment is failed while posting into customer account  
2. Disconnection - Select when you are not able to disconnect the MSISDN   
3. Issue with E-Configurator - When you are not able to process an order while adding/removing/disconnection in OpenUI  
4. Migration - Select when you are not able to migrate the MSISDN for Pre to Post/Post to Pre  
5. Primary MSISDN - Select when you are not able to change the Primary MSISDN for that specific account  
6. Provisioning Manual - Select when provisioning order is completed but not reflecting on the assets Troubleshooting  
7. SIM Swap - Select when you are not able to perform SIM Swap  
8. TON - Select when you are not able to perform TON order Notes  
Troubleshooting Steps:  
1. Read the error message upon validating the disconnection order as it will provide the exact reason for the error.  
2. Make sure that disconnection order is raised correctly. (e.g. Only promotion is getting deleted in the disconnection order. in such cases do not submit the order and raise INC)  
3. Check if there is another open order that might prevent for this order to be submitted.  
4. Make sure to provide disconnection reason.  
5. For postpaid, validate if customer has paid all his outstanding bills before proceeding with the disconnection order.  
6. If all else fails, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Unable to disconnect MSISDN  
MSISDN :  
Plan:  
Account :  
Order# :  
Order Date :  
Order status :  
Is the disconnection order raised correctly ( Yes/ No )?:  
Is there is any other open order raised for the same MSISDN ( Yes/No )?:  
Error Message:  
Disconnection Reason:  
Has customer cleared all his outstanding balance?  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 213: Order related | Prepaid | Migration

### Ticket Type

Order related

### General notes

N/A

### Issue

Prepaid

### Sub-Issue

Migration

### Notes

Notes  
Please select the appropriate reason customer is calling for.  
  
1. Adjustments - Select when adjustment is failed while posting into customer account  
2. Disconnection - Select when you are not able to disconnect the MSISDN   
3. Issue with E-Configurator - When you are not able to process an order while adding/removing/disconnection in OpenUI  
4. Migration - Select when you are not able to migrate the MSISDN for Pre to Post/Post to Pre  
5. Primary MSISDN - Select when you are not able to change the Primary MSISDN for that specific account  
6. Provisioning Manual - Select when provisioning order is completed but not reflecting on the assets Troubleshooting  
7. SIM Swap - Select when you are not able to perform SIM Swap  
8. TON - Select when you are not able to perform TON order  Notes  
Troubleshooting Steps:  
1. Read the error message upon validating the migration order as it will provide the exact reason for the error.  
2. Double check the billing profile attached to the account and to each of the line items.  
3. Please check any previous open order as well as it might prevent the current order to be submitted.  
4. For postpaid to prepaid migrations, consider checking if customer has cleared all outstanding balance before proceeding with the request.  
5. For multiple numbers within the account, please check if the MSISDN is set as primary MSISDN or not. If it is, please assign another number to be the new primary MSISDN.  
6. If all else fails, please raise a trouble ticket

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Unable to migrate MSISDN to Prepaid/Postpaid  
MSISDN :  
Original Plan:  
New Plan:  
Account Number :  
Migration Order number :  
Order Date:  
Error Message :  
Order Status:  
Is the correct billing profile linked in the account and line items (Yes or No)?:  
Is there any previous open order (Yes or No)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 214: Order related | Prepaid | Primary MSISDN

### Ticket Type

Order related

### General notes

N/A

### Issue

Prepaid

### Sub-Issue

Primary MSISDN

### Notes

Notes  
Please select the appropriate reason customer is calling for.  
  
1. Adjustments - Select when adjustment is failed while posting into customer account  
2. Disconnection - Select when you are not able to disconnect the MSISDN   
3. Issue with E-Configurator - When you are not able to process an order while adding/removing/disconnection in OpenUI  
4. Migration - Select when you are not able to migrate the MSISDN for Pre to Post/Post to Pre  
5. Primary MSISDN - Select when you are not able to change the Primary MSISDN for that specific account  
6. Provisioning Manual - Select when provisioning order is completed but not reflecting on the assets Troubleshooting  
7. SIM Swap - Select when you are not able to perform SIM Swap  
8. TON - Select when you are not able to perform TON order Notes  
Troubleshooting Steps:  
1. Read the error message upon validating the migration order as it will provide the exact reason for the error.  
2. Check the status of the new primary MSISDN on Siebel.  
If inactive, then it should not go through.  
If active, proceed with the below.  
3. Verify that primary MSISDN is stamped while  the primary MSISDN provision order is being raised.  
4. Check for any previous open order that might prevent for this order to be submitted.  
5. If all else fails, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Can't change the Primary MSISDN  
MSISDN :  
Plan:  
Account Number :  
Current Primary MSISDN In Siebel :  
Requested New Primary MSISDN :  
Change Primary MSISDN order# :  
Order Date:  
Error Message :  
Order Status:  
Is the requested new primary MSISDN active(Yes or No)?:  
Is this a new account ( Yes/ No )?:  
If Yes, make sure to choose Primary MSISDN while creating the  
provisioning order.  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 215: Order related | Prepaid | TON

### Ticket Type

Order related

### General notes

N/A

### Issue

Prepaid

### Sub-Issue

TON

### Notes

Notes  
Please select the appropriate reason customer is calling for.  
  
1. Adjustments - Select when adjustment is failed while posting into customer account  
2. Disconnection - Select when you are not able to disconnect the MSISDN   
3. Issue with E-Configurator - When you are not able to process an order while adding/removing/disconnection in OpenUI  
4. Migration - Select when you are not able to migrate the MSISDN for Pre to Post/Post to Pre  
5. Primary MSISDN - Select when you are not able to change the Primary MSISDN for that specific account  
6. Provisioning Manual - Select when provisioning order is completed but not reflecting on the assets Troubleshooting  
7. SIM Swap - Select when you are not able to perform SIM Swap  
8. TON - Select when you are not able to perform TON order   Notes  
Troubleshooting steps:  
     NOTE : If the number you are trying to transfer is active as postpaid, you still need to migrate the MSISDN to prepaid before proceeding. For any migration issue, please follow unable to migrate trouble ticket guide.  
1. Read the error message upon validating the TON order as it will provide the exact reason for the error.  
2. Verify that the account you want to transfer the MSISDN to is also active and does not breached the business rule for number of connections that a customer can have. For more information, please see Broadcast 08 Mar 2016.  
3. Make sure that the new account name and billing profiles are selected correctly and the details are correctly entered.  
4. If all else fails, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Unable to do TON  
MSISDN :  
Plan:  
Account # :  
Order# :  
Order Date :  
Order status :  
Original Account Name and Number:  
New Account Name and Number:  
Error Message:  
Is the number already prepaid when TON is being processed (Yes/No)?:  
Is the billing Profile and billing account correctly selected in the order (Yes or No) :  
Is the business rule for number of connections that a customer can have being breached by the new account (Yes/No)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 216: Order related | Prepaid | Adjustments

### Ticket Type

Order related

### General notes

N/A

### Issue

Prepaid

### Sub-Issue

Adjustments

### Notes

Notes  
Please select the appropriate reason customer is calling for.  
  
1. Adjustments - Select when adjustment is failed while posting into customer account  
2. Disconnection - Select when you are not able to disconnect the MSISDN   
3. Issue with E-Configurator - When you are not able to process an order while adding/removing/disconnection in OpenUI  
4. Migration - Select when you are not able to migrate the MSISDN for Pre to Post/Post to Pre  
5. Primary MSISDN - Select when you are not able to change the Primary MSISDN for that specific account  
6. Provisioning Manual - Select when provisioning order is completed but not reflecting on the assets Troubleshooting  
7. SIM Swap - Select when you are not able to perform SIM Swap  
8. TON - Select when you are not able to perform TON order  Notes  
Troubleshooting Steps:  
1. Read the error message upon posting the adjustment as it will provide the exact reason for the error.  
2. Check the status of the MSISDN. (MSISDN should be active on Siebel)  
3. Check your adjustment authority level to ensure that the amount being posted is allowed for your account.  
4. If all else fails, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Adjustment Order Failed  
MSISDN :  
Plan:  
Account Number :  
Adjustment Order number :  
Adjustment amount :  
Error Message :  
Are you allowed to post that amount of adjustment as per Business Policy ( Yes/No )?:  
Is the MSISDN is active in Surepay ( Yes/ No ) :  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 217: Order related | Prepaid | Provisioning - Manual

### Ticket Type

Order related

### General notes

N/A

### Issue

Prepaid

### Sub-Issue

Provisioning - Manual

### Notes

Notes  
Please select the appropriate reason customer is calling for.  
  
1. Adjustments - Select when adjustment is failed while posting into customer account  
2. Disconnection - Select when you are not able to disconnect the MSISDN   
3. Issue with E-Configurator - When you are not able to process an order while adding/removing/disconnection in OpenUI  
4. Migration - Select when you are not able to migrate the MSISDN for Pre to Post/Post to Pre  
5. Primary MSISDN - Select when you are not able to change the Primary MSISDN for that specific account  
6. Provisioning Manual - Select when provisioning order is completed but not reflecting on the assets Troubleshooting  
7. SIM Swap - Select when you are not able to perform SIM Swap  
8. TON - Select when you are not able to perform TON order  Notes  
Troubleshooting Steps:  
1. Verify that the Order's status is updated as completed or not.  
2. Verify that there is no disconnection done for the customer either via manual order or in bulk order.  
     - For manual disconnection, please check the orders on Siebel.  
     - For bulk disconnection, check public notes,  
3. Verify if the number is transferred to another account after provisioning.  
4. If all else fails, please raise a trouble ticket

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Order Not Processed

### TT Template

TT Template  
Issue: Provisioning order is completed but not reflecting on the assets  
MSISDN :  
Plan:  
Account Number :  
Order# :  
Order Date :  
Order status :  
What is the Status Context of the order (under fulfillment status)?:  
Is there is any disconnection order done after provisioning ( Yes/ No )?:  
Check Public Notes ( is the number is part of Bulk Disconnection ) ? :  
Is there is any TON Order done after provisioning ( Yes/ No )?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 218: Order related | Prepaid | SIM Swap

### Ticket Type

Order related

### General notes

N/A

### Issue

Prepaid

### Sub-Issue

SIM Swap

### Notes

Notes  
Please select the appropriate reason customer is calling for.  
  
1. Adjustments - Select when adjustment is failed while posting into customer account  
2. Disconnection - Select when you are not able to disconnect the MSISDN   
3. Issue with E-Configurator - When you are not able to process an order while adding/removing/disconnection in OpenUI  
4. Migration - Select when you are not able to migrate the MSISDN for Pre to Post/Post to Pre  
5. Primary MSISDN - Select when you are not able to change the Primary MSISDN for that specific account  
6. Provisioning Manual - Select when provisioning order is completed but not reflecting on the assets Troubleshooting  
7. SIM Swap - Select when you are not able to perform SIM Swap  
8. TON - Select when you are not able to perform TON order   Notes  
Troubleshooting steps:  
     NOTE : If the number you are trying to transfer is active as postpaid, you still need to migrate the MSISDN to prepaid before proceeding. For any migration issue, please follow unable to migrate trouble ticket guide.  
1. Read the error message upon validating the TON order as it will provide the exact reason for the error.  
2. Verify that the account you want to transfer the MSISDN to is also active and does not breached the business rule for number of connections that a customer can have. For more information, please see Broadcast 08 Mar 2016.  
3. Make sure that the new account name and billing profiles are selected correctly and the details are correctly entered.  
4. If all else fails, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Unable to do SIM Swap  
MSISDN :  
Plan:  
Account :  
Requested SIM Serial Number :  
Old SIM Serial Number:  
Order# :  
Order Date :  
Order status :  
Is the SIM Serial Number entered correctly in the order ( Yes/ No )?:  
Is there is any open SIM Swap Order raised for the same MSISDN ( Yes/No )?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 219: Order related | Postpaid | Adjustments

### Ticket Type

Order related

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

Adjustments

### Notes

Notes  
Troubleshooting Steps:  
1. Read the error message upon posting the adjustment as it will provide the exact reason for the error.  
2. Check the status of the MSISDN. (MSISDN should be active on Siebel)  
3. Check your adjustment authority level to ensure that the amount being posted is allowed for your account.  
4. If all else fails, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Adjustment Order Failed  
MSISDN :  
Plan:  
Account Number :  
Adjustment Order number :  
Adjustment amount :  
Error Message :  
Are you allowed to post that amount of adjustment as per Business Policy ( Yes/No )?:  
Is the MSISDN is active in Surepay ( Yes/ No ) :  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 220: Order related | Postpaid | Suspension

### Ticket Type

Order related

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

Suspension

### Notes

Notes  
Troubleshooting Steps:  
1. Read the error message appears while raising the order as it will provide the exact reason for the error.  
2. Validate the resume date set on all line items.  
3. Check for any previous open order that might cause the error.  
4. If all else fails, please raise a trouble ticket

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Unable to suspend MSISDN  
MSISDN :  
Plan:  
Account Number :  
Requested Spend Limit:  
Request Date:  
Error Message :  
Order Status:  
Is the requested spend limit applicable for the plan (Yes/No)?:  
Any previous order that might cause the error (Yes/No)?:  
If yes, please provide details:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 221: Order related | Postpaid | Bonus Change

### Ticket Type

Order related

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

Bonus Change

### Notes

Notes  
Troubleshooting Steps:  
1. Verify if the bonus changes on the MSISDN has reached maximum number of changes allowed.  
NOTE: Customers can change bonus once per billing cycle.  
2. Verify if there was any plan change done or not after reaching the maximum number of changes per BC.  
3. Verify any future dated order or any open order raised that might prevent for this bonus to be submitted.  
4. Check if the account is eligible for the bonus according to the plan.  
5. If all else fails, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Cannot change bonus  
MSISDN :  
Account Number :  
Plan :  
Add-on name:  
Order # :  
Order Date :  
Error :  
Primary Balance:  
Credit Limit :  
Billing Profile Status :  
Is there any incomplete pervious orders for the same MSISDN ( Yes/No ) :  
Is the primary balance greater than the add-ons value ( Yes/No ):  
Is the Credit Limit Value is greater than the add-ons value ( Yes/No ) :  
Remaining Credit Limit Value to be calculated by (Total- Total Usage - Credit Limit )  
Is there Negative Balance ( Yes/No ):  
Is there any pending payment or adjustment ( Yes/ No ) :  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 222: Order related | Postpaid | Primary MSISDN

### Ticket Type

Order related

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

Primary MSISDN

### Notes

Notes  
Troubleshooting Steps:  
1. Read the error message upon validating the migration order as it will provide the exact reason for the error.  
2. Check the status of the new primary MSISDN on Siebel.  
If inactive, then it should not go through.  
If active, proceed with the below.  
3. Verify that primary MSISDN is stamped while  the primary MSISDN provision order is being raised.  
4. Check for any previous open order that might prevent for this order to be submitted.  
5. If all else fails, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Can't change the Primary MSISDN  
MSISDN :  
Plan:  
Account Number :  
Current Primary MSISDN In Siebel :  
Requested New Primary MSISDN :  
Change Primary MSISDN order# :  
Order Date:  
Error Message :  
Order Status:  
Is the requested new primary MSISDN active(Yes or No)?:  
Is this a new account ( Yes/ No )?:  
If Yes, make sure to choose Primary MSISDN while creating the  
provisioning order.  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 223: Order related | Postpaid | Add or Remove

### Ticket Type

Order related

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

Add or Remove

### Notes

Notes  
FOR SIEBEL:  
1. Read the error message upon validating the order as it will provide the exact reason for the error. Next steps should be done based on the content of error message.  
2. Make sure that the order is raised correctly.  
3. Check if there is another open order that might prevent for this order to be submitted.  
4. Check  the Primary balance/credit limit of the customer.  
Is it  getter than the Add-on Value?   
     If not, tell the customer to increase the Credit limit or recharge (if prepaid).  
     If Yes, please proceed with step 5.  
5. Check if the billing profile status is in collections or not.  
     If Yes, it is in collections, then Seibel will not allow to place add-on addition/removal.   
     If no, proceed to step 6.  
6. For prepaid, if the balance is showing negative, please follow negative primary balance TT guide.  
7. If all else fails, please raise a trouble ticket.  
  
FOR USSD:  
1. Read the error message upon validating the order as it will provide the exact reason for the error. Next steps should be done based on the content of error message.  
2. Verify the USSD code used by the customer if it is correct or not.  
3. Check  the Primary balance/credit limit of the customer. Is it  getter than the Add-on Value?  
     If not, tell the customer to increase the Credit limit or recharge (if prepaid).  
     If Yes, please proceed with step 4.  
4. Check if the billing profile status is in collections or not.  
     If Yes, it is in collections, then Seibel will not allow to place add-on addition/removal.   
     If no, proceed to step 5.  
5. For prepaid, if the balance is showing negative, please follow negative primary balance TT guide.  
6. If all else fails, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Not able to add or remove add-on  
MSISDN :  
Account Number :  
Plan :  
Add-on name:  
Order # :  
Order Date :  
Error :  
Primary Balance:  
Credit Limit :  
Billing Profile Status :  
Is there any incomplete pervious orders for the same MSISDN ( Yes/No ) :  
Is the primary balance greater than the add-ons value ( Yes/No ):  
Is the Credit Limit Value is greater than the add-ons value ( Yes/No ) :  
Remaining Credit Limit Value to be calculated by (Total- Total Usage - Credit Limit )  
Is there Negative Balance ( Yes/No ):  
Is there any pending payment or adjustment ( Yes/ No ) :  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 224: Order related | Postpaid | Spend Limit

### Ticket Type

Order related

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

Spend Limit

### Notes

Notes  
Troubleshooting Steps:  
1. Read the error message appears in e-configurator as it will provide the exact reason for the error.  
2. Validate that requested spend limit for the plan is applicable.  
3. Check for any previous open order that might cause the error.  
4. If all else fails, please raise a trouble ticket

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Unable to set Spend Limit  
MSISDN :  
Plan:  
Account Number :  
Requested Spend Limit:  
Request Date:  
Error Message :  
Order Status:  
Is the requested spend limit applicable for the plan (Yes/No)?:  
Any previous order that might cause the error (Yes/No)?:  
If yes, please provide details:  
Preferred Time for Callback (MANDATORY) :  
Alternate Contact number :  
Comments (MANDATORY):

---

## Row 225: Order related | Postpaid | Migration

### Ticket Type

Order related

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

Migration

### Notes

Notes  
Troubleshooting Steps:  
1. Read the error message upon validating the migration order as it will provide the exact reason for the error.  
2. Double check the billing profile attached to the account and to each of the line items.  
3. Please check any previous open order as well as it might prevent the current order to be submitted.  
4. For postpaid to prepaid migrations, consider checking if customer has cleared all outstanding balance before proceeding with the request.  
5. For multiple numbers within the account, please check if the MSISDN is set as primary MSISDN or not. If it is, please assign another number to be the new primary MSISDN.  
6. If all else fails, please raise a trouble ticket

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Unable to migrate MSISDN to Prepaid/Postpaid  
MSISDN :  
Original Plan:  
New Plan:  
Account Number :  
Migration Order number :  
Order Date:  
Error Message :  
Order Status:  
Is the correct billing profile linked in the account and line items (Yes or No)?:  
Is there any previous open order (Yes or No)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 226: Order related | Postpaid | SIM Swap

### Ticket Type

Order related

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

SIM Swap

### Notes

Notes  
Troubleshooting Steps:  
1. Read the error message upon validating the SIM Swap order as it will provide the exact reason for the error.  
2. Make sure that the new SIM serial is entered correctly.  
3. Check if there is another open SIM Swap order that might prevent for this order to be submitted.  
4. If all else fails, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Unable to do SIM Swap  
MSISDN :  
Plan:  
Account :  
Requested SIM Serial Number :  
Old SIM Serial Number:  
Order# :  
Order Date :  
Order status :  
Is the SIM Serial Number entered correctly in the order ( Yes/ No )?:  
Is there is any open SIM Swap Order raised for the same MSISDN ( Yes/No )?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 227: Order related | Postpaid | TON

### Ticket Type

Order related

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

TON

### Notes

Notes  
Troubleshooting steps:  
     NOTE : If the number you are trying to transfer is active as postpaid, you still need to migrate the MSISDN to prepaid before proceeding. For any migration issue, please follow unable to migrate trouble ticket guide.  
1. Read the error message upon validating the TON order as it will provide the exact reason for the error.  
2. Verify that the account you want to transfer the MSISDN to is also active and does not breached the business rule for number of connections that a customer can have. For more information, please see Broadcast 08 Mar 2016.  
3. Make sure that the new account name and billing profiles are selected correctly and the details are correctly entered.  
4. If all else fails, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Unable to do TON  
MSISDN :  
Plan:  
Account # :  
Order# :  
Order Date :  
Order status :  
Original Account Name and Number:  
New Account Name and Number:  
Error Message:  
Is the number already prepaid when TON is being processed (Yes/No)?:  
Is the billing Profile and billing account correctly selected in the order (Yes or No) :  
Is the business rule for number of connections that a customer can have being breached by the new account (Yes/No)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 228: Order related | Postpaid | Failed Order

### Ticket Type

Order related

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

Failed Order

### Notes

Notes  
Reminder:  
1. Check the fulfillment status of the order.  
2. If it says Failed, DO NOT escalate orders that have been failed ONLY for less than 12 hours.  
  NOTE : SLA for failed orders is 12 hours

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Failed Order  
MSISDN :  
Plan:  
Account Number :  
Order# :  
Order Date :  
Order status :  
NOTE: SLA for failed order is 12 Hrs- If the failed Order is still within SLA , please don't raise TT.  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 229: Order related | Postpaid | Issue with E-Configurator

### Ticket Type

Order related

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

Issue with E-Configurator

### Notes

Notes  
Troubleshooting Steps:  
1. Read the error message appears in e-configurator as it will provide the exact reason for the error.  
2. Verify that all necessary actions have been raised correctly.  
4. Check for any previous open order that might cause the error.  
4. If all else fails, please raise a trouble ticket

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Unable to Submit Order

### TT Template

TT Template  
Issue: Issue with E-Configurator  
MSISDN :  
Plan:  
Account Number :  
Order Date:  
Error Message :  
Order Status:  
Are all actions raised correctly (Yes/No)?:  
Any previous order that might cause the error (Yes/No)?:  
If yes, please provide details:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 230: Order related | Postpaid | Disconnection

### Ticket Type

Order related

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

Disconnection

### Notes

Notes  
Troubleshooting Steps:  
1. Read the error message upon validating the disconnection order as it will provide the exact reason for the error.  
2. Make sure that disconnection order is raised correctly. (e.g. Only promotion is getting deleted in the disconnection order. in such cases do not submit the order and raise INC)  
3. Check if there is another open order that might prevent for this order to be submitted.  
4. Make sure to provide disconnection reason.  
5. For postpaid, validate if customer has paid all his outstanding bills before proceeding with the disconnection order.  
6. If all else fails, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Failed Order

### TT Template

TT Template  
Issue: Unable to disconnect MSISDN  
MSISDN :  
Plan:  
Account :  
Order# :  
Order Date :  
Order status :  
Is the disconnection order raised correctly ( Yes/ No )?:  
Is there is any other open order raised for the same MSISDN ( Yes/No )?:  
Error Message:  
Disconnection Reason:  
Has customer cleared all his outstanding balance?  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 231: Order related | Postpaid | Provisioning - Manual

### Ticket Type

Order related

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

Provisioning - Manual

### Notes

Notes  
Troubleshooting Steps:  
1. Verify that the Order's status is updated as completed or not.  
2. Verify that there is no disconnection done for the customer either via manual order or in bulk order.  
     - For manual disconnection, please check the orders on Siebel.  
     - For bulk disconnection, check public notes,  
3. Verify if the number is transferred to another account after provisioning.  
4. If all else fails, please raise a trouble ticket

### Source

Customer

### TT Category

Complaint

### Area

Failed Request

### Sub-Area

Order Not Processed

### TT Template

TT Template  
Issue: Provisioning order is completed but not reflecting on the assets  
MSISDN :  
Plan:  
Account Number :  
Order# :  
Order Date :  
Order status :  
What is the Status Context of the order (under fulfillment status)?:  
Is there is any disconnection order done after provisioning ( Yes/ No )?:  
Check Public Notes ( is the number is part of Bulk Disconnection ) ? :  
Is there is any TON Order done after provisioning ( Yes/ No )?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 232: Outage | Wrong Notification

### Ticket Type

Outage

### General notes

Notes  
Outage TT for below mentioned call scenarios.  
  
·       Tag source always as:   Outage Mgmt System  
  
·       Tag Ticket type always as: Complaints  
  
·       Select the Scenario & Subarea based on call complaint type  
  
Example : See  the screen shot

### Issue

Wrong Notification

### Sub-Issue

N/A

### Notes

N/A

### Source

Outage Mgmt System

### TT Category

Complaints

### Area

SMS

### Sub-Area

SMS - General

### TT Template

TT Template  
Issue: Wrong Notification  
  
MSISDN:  
  
SMS Content:  
  
Time of SMS:  
  
Latest Timestamp (within 2hrs):

---

## Row 233: Outage | Unreceived Credit

### Ticket Type

Outage

### General notes

Notes  
Outage TT for below mentioned call scenarios.  
  
·       Tag source always as:   Outage Mgmt System  
  
·       Tag Ticket type always as: Complaints  
  
·       Select the Scenario & Subarea based on call complaint type  
  
Example : See  the screen shot

### Issue

Unreceived Credit

### Sub-Issue

N/A

### Notes

N/A

### Source

Outage Mgmt System

### TT Category

Complaints

### Area

Billing

### Sub-Area

Unreceived Credits

### TT Template

TT Template  
Issue: Unreceived Credit from Recharge Card  
  
MSISDN:  
  
Denomination of Recharge Card:  
  
Recharge Card Serial No:  
  
Date & Time of Recharge:  
  
RMS Status:  
  
Latest Timestamp (within 2hrs):  
Ticket LOV  
  
Source: Outage Mgmt System  
Ticket Type: Complaints  
Area: Campaign  
Sub-Area: Select Accordingly  
Issue: Unreceived Campaign Benefits  
  
MSISDN:  
  
Campaign Name:  
  
Contacted Date & Time from Open UI:  
  
Response Date and time from Siebel:  
  
Recharge Date and time from Siebel:  
  
Provisioning date and time from Siebel:  
  
Provisioning status for the campaign in Siebel (success or error):  
  
Latest Timestamp (within 2hrs):

---

## Row 234: Outage | Multiple SMS

### Ticket Type

Outage

### General notes

Notes  
Outage TT for below mentioned call scenarios.  
  
·       Tag source always as:   Outage Mgmt System  
  
·       Tag Ticket type always as: Complaints  
  
·       Select the Scenario & Subarea based on call complaint type  
  
Example : See  the screen shot

### Issue

Multiple SMS

### Sub-Issue

N/A

### Notes

N/A

### Source

Outage Mgmt System

### TT Category

Complaints

### Area

SMS

### Sub-Area

SMS - General

### TT Template

TT Template  
Issue: Multiple SMS Issue  
  
MSISDN:              
  
SMS Content:    
  
How Many SMS:                  
  
Time of first SMS:            
  
Latest Timestamp (within 2hrs):

---

## Row 235: Outage | USSD Issues

### Ticket Type

Outage

### General notes

Notes  
Outage TT for below mentioned call scenarios.  
  
·       Tag source always as:   Outage Mgmt System  
  
·       Tag Ticket type always as: Complaints  
  
·       Select the Scenario & Subarea based on call complaint type  
  
Example : See  the screen shot

### Issue

USSD Issues

### Sub-Issue

N/A

### Notes

N/A

### Source

Outage Mgmt System

### TT Category

Complaints

### Area

USSD

### Sub-Area

Select Accordingly

### TT Template

TT Template  
Issue: *123# not working  
  
MSISDN:              
  
Time:    
  
Error message if any:  
  
Latest Timestamp (within 2hrs):  
  
               
Issue: *129# not working  
  
MSISDN:              
  
Time:    
  
Error message if any:    
  
Network Mode:                
  
Latest Timestamp (within 2hrs):  
  
Issue: *100# not working  
  
MSISDN:              
  
Time:    
  
Error message if any:    
  
Latest Timestamp (within 2hrs):

---

## Row 236: Outage | Missing Credit

### Ticket Type

Outage

### General notes

Notes  
Outage TT for below mentioned call scenarios.  
  
·       Tag source always as:   Outage Mgmt System  
  
·       Tag Ticket type always as: Complaints  
  
·       Select the Scenario & Subarea based on call complaint type  
  
Example : See  the screen shot

### Issue

Missing Credit

### Sub-Issue

N/A

### Notes

N/A

### Source

Outage Mgmt System

### TT Category

Complaints

### Area

Billing

### Sub-Area

Missing Credit

### TT Template

TT Template  
Issue: Missing Credit  
  
MSISDN:  
  
Missing Amount ( QR , DATA ,International Minutes , Flex …):  
  
Date and time credit was lost:  
  
Latest Timestamp (within 2hrs):

---

## Row 237: Outage | Order Related Issues

### Ticket Type

Outage

### General notes

Notes  
Outage TT for below mentioned call scenarios.  
  
·       Tag source always as:   Outage Mgmt System  
  
·       Tag Ticket type always as: Complaints  
  
·       Select the Scenario & Subarea based on call complaint type  
  
Example : See  the screen shot

### Issue

Order Related Issues

### Sub-Issue

N/A

### Notes

N/A

### Source

Outage Mgmt System

### TT Category

Complaints

### Area

Failed request

### Sub-Area

Select Accordingly

### TT Template

TT Template  
Issue: Unbarring order not triggered  
  
MSISDN:  
  
Payment Date and Time:  
  
Mode of Payment:  
  
Payment Status:                
  
Latest Timestamp (within 2hrs):  
  
                 
Issue: Payment Order not completed  
  
MSISDN:  
  
Order Number:  
  
Order Date and Time:    
  
Order Status:  
  
Latest Timestamp (within 2hrs):  
  
Issue: Orders not completed  
  
MSISDN:  
  
Order Number:  
  
Order Date and Time:    
  
Order Status:  
  
Latest Timestamp (within 2hrs):

---

## Row 238: Outage | Internet Issues

### Ticket Type

Outage

### General notes

Notes  
Outage TT for below mentioned call scenarios.  
  
·       Tag source always as:   Outage Mgmt System  
  
·       Tag Ticket type always as: Complaints  
  
·       Select the Scenario & Subarea based on call complaint type  
  
Example : See  the screen shot

### Issue

Internet Issues

### Sub-Issue

N/A

### Notes

N/A

### Source

Outage Mgmt System

### TT Category

Complaints

### Area

Data

### Sub-Area

Choose Accordingly

### TT Template

TT Template  
Issue: Unable to use Data  
  
MSISDN:              
  
Handset Model:                  
  
Location:            
  
Error message if any:  
  
Latest Timestamp (within 2hrs):  
  
                 
  
Issue: Slow Speed  
  
MSISDN:  
  
Handset Model:                  
  
Location:                
  
Network mode(2G/3G/4G):      
  
Error message if any:    
  
Latest Timestamp (within 2hrs):  
  
Issue: Third Party Services not working  
  
Mention Third Party Service (Mention if WhatsApp, Snapchat…):  
  
MSISDN:  
  
Handset Model:                  
  
Location:  
  
Error message if any:    
  
Latest Timestamp (within 2hrs):

---

## Row 239: Outage | VF App Issues

### Ticket Type

Outage

### General notes

Notes  
Outage TT for below mentioned call scenarios.  
  
·       Tag source always as:   Outage Mgmt System  
  
·       Tag Ticket type always as: Complaints  
  
·       Select the Scenario & Subarea based on call complaint type  
  
Example : See  the screen shot

### Issue

VF App Issues

### Sub-Issue

N/A

### Notes

N/A

### Source

Outage Mgmt System

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Choose Accordingly

### TT Template

TT Template  
Issue: Unable to use App  
  
MSISDN:              
  
Handset Model:                  
  
Location:                
  
Error Message:  
  
Latest Timestamp (within 2hrs):   
  
                 
  
Issue: Unable to recharge through App  
  
MSISDN:  
  
Error message:  
  
Mode of payment:  
  
Latest Timestamp (within 2hrs):   
  
     
  
Issue: Unable to make Payment through App  
  
MSISDN:  
  
Error Message:  
  
Mode of payment:          
  
Latest Timestamp (within 2hrs):

---

## Row 240: Outage | Voice Call (Local and International) | General Calling Issue

### Ticket Type

Outage

### General notes

Notes  
Outage TT for below mentioned call scenarios.  
  
·       Tag source always as:   Outage Mgmt System  
  
·       Tag Ticket type always as: Complaints  
  
·       Select the Scenario & Subarea based on call complaint type  
  
Example : See  the screen shot

### Issue

Voice Call (Local and International)

### Sub-Issue

General Calling Issue

### Notes

N/A

### Source

Outage Mgmt System

### TT Category

Complaints

### Area

Voice Calls

### Sub-Area

Choose Accordingly

### TT Template

TT Template  
Issue: Unable to make calls  
  
MSISDN:  
  
International or Local:  
  
Number dialed to:  
  
Location:            
  
Error message if any:  
  
If International mention the country name:  
  
Latest Timestamp (within 2hrs):   
  
                   
  
Issue: Poor Voice Quality  
  
MSISDN:  
  
International or Local:  
  
Number dialed to:  
  
Location:            
  
Error message if any:    
  
If International mention the country name:  
  
Latest Timestamp (within 2hrs):   
  
     
  
Issue: Drop Calls  
  
MSISDN:  
  
International or Local:  
  
Number dialed to:  
  
Location:            
  
Error message if any:    
  
If International mention the country name:  
  
Latest Timestamp (within 2hrs):

---

## Row 241: Outage | Voice Call (Local and International) | N/AEgypt Calling Issue

### Ticket Type

Outage

### General notes

Notes  
Outage TT for below mentioned call scenarios.  
  
·       Tag source always as:   Outage Mgmt System  
  
·       Tag Ticket type always as: Complaints  
  
·       Select the Scenario & Subarea based on call complaint type  
  
Example : See  the screen shot

### Issue

Voice Call (Local and International)

### Sub-Issue

N/AEgypt Calling Issue

### Notes

N/A

### Source

Outage Mgmt System

### TT Category

Complaints

### Area

Voice Calls

### Sub-Area

Choose Accordingly

### TT Template

TT Template  
Issue: Errors with or Unable to Call Egypt  
  
MSISDN:  
  
International or Local:  
  
Number dialed to:  
  
Location:  
  
Error message if any:  
  
If International mention the country name:  
  
Latest Timestamp (within 2hrs):

---

## Row 242: Outage | Payment Not posted

### Ticket Type

Outage

### General notes

Notes  
Outage TT for below mentioned call scenarios.  
  
·       Tag source always as:   Outage Mgmt System  
  
·       Tag Ticket type always as: Complaints  
  
·       Select the Scenario & Subarea based on call complaint type  
  
Example : See  the screen shot

### Issue

Payment Not posted

### Sub-Issue

N/A

### Notes

N/A

### Source

Outage Mgmt System

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

TT Template  
Issue: Payment Not Posted  
  
MSISDN:  
  
Mode of Payment:            
  
Amount Paid:  
  
Date and Time of Payment:  
  
Serial Number if Recharge Card:              
  
Latest Timestamp (within 2hrs):

---

## Row 243: Outage | Unable to make Payment/ Recharge through Recharge Card

### Ticket Type

Outage

### General notes

Notes  
Outage TT for below mentioned call scenarios.  
  
·       Tag source always as:   Outage Mgmt System  
  
·       Tag Ticket type always as: Complaints  
  
·       Select the Scenario & Subarea based on call complaint type  
  
Example : See  the screen shot

### Issue

Unable to make Payment/ Recharge through Recharge Card

### Sub-Issue

N/A

### Notes

N/A

### Source

Outage Mgmt System

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

TT Template  
Issue: Payment Not Posted  
  
MSISDN:  
  
Mode of Payment:            
  
Amount Paid:  
  
Date and Time of Payment:  
  
Serial Number if Recharge Card:              
  
Latest Timestamp (within 2hrs):

---

## Row 244: Outage | Non Renewal-Postpaid

### Ticket Type

Outage

### General notes

Notes  
Outage TT for below mentioned call scenarios.  
  
·       Tag source always as:   Outage Mgmt System  
  
·       Tag Ticket type always as: Complaints  
  
·       Select the Scenario & Subarea based on call complaint type  
  
Example : See  the screen shot

### Issue

Non Renewal-Postpaid

### Sub-Issue

N/A

### Notes

N/A

### Source

Outage Mgmt System

### TT Category

Complaints

### Area

Billing

### Sub-Area

Non Renewal

### TT Template

TT Template  
Issue: Non Renewal Issue  
  
MSISDN:  
  
Credit Not Renewed(Local Minutes , International minutes , Data, Flex):  
  
Bucket Quantity:              
  
Plan Name:  
  
Latest Timestamp (within 2hrs):

---

## Row 245: Pass Trouble Ticket | Unable to Activate Pass

### Ticket Type

Pass Trouble Ticket

### General notes

N/A

### Issue

Unable to Activate Pass

### Sub-Issue

N/A

### Notes

Issue:  
  
Customer is eligible for pass but unable to subscribe to it  
  
Troubleshooting  
  
Validate if the customer eligible for the pass (based on plan) in OpenUI  
Check if pass is already active. Go to Installed Assets>Click the Plan> Pass Detail and check if customer's requested pass is present in the Pass Details items.  
Request the customer of the error message received/issue faced when they attempted to activate the Pass on the app , capture the error and raise TT

### Source

Customer

### TT Category

Complaints

### Area

iPass

### Sub-Area

Subscription

### TT Template

Issue: iPass - Unable to Activate Pass  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Error Message or Issue Faced:  
  
Timestamp of Error/issue:  
  
Name of Pass:  
  
Last Subscribed Date of Pass:  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY):  
  
Comments (MANDATORY):

---

## Row 246: Pass Trouble Ticket | Unable to Redeem Offer

### Ticket Type

Pass Trouble Ticket

### General notes

N/A

### Issue

Unable to Redeem Offer

### Sub-Issue

N/A

### Notes

Issue:  
  
Customer is subscribed to a pass but when they try to redeem an offer they are unable to proceed  
  
Troubleshooting  
  
Validate if the customer eligible for the pass (based on plan) in OpenUI  
Check Installed Assets>Click the Plan> Pass Detail and check if customer's requested pass is present in the Pass Details items.  
Request the customer of the error message received/issue faced when they attempted to redeem the offer , capture the error and raise TT

### Source

Customer

### TT Category

Complaints

### Area

iPass

### Sub-Area

Subscription

### TT Template

Issue: iPass - Unable to Redeem Offer  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Name of Pass:  
  
Offer the customer is trying to redeem:  
  
Merchant/Store:  
  
Error Message or Issue Faced:  
  
Timestamp of Error/issue:  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY) :  
  
Comments (MANDATORY):

---

## Row 247: Pass Trouble Ticket | Unable to Change Pass/Unable to Reactivate Pass

### Ticket Type

Pass Trouble Ticket

### General notes

N/A

### Issue

Unable to Change Pass/Unable to Reactivate Pass

### Sub-Issue

N/A

### Notes

Issue:  
  
Customer has an available pass but is unable to change/replace it even after 30 days have passed since initial subscription of pass  
  
Troubleshooting  
  
Check if the desired pass is already active. Go to Installed Assets>Click the Plan> Pass Detail and check if customer's requested pass is present in the Pass Details items.  
Validate if the pass mentioned by the customer is added and 30 Days have passed since subscription. If not yet passed, advise customers accordingly.  
If 30 Days have already passsed, request the customer of the error message received when they attempted to activate the Pass on the app , capture the error and raise TT

### Source

Customer

### TT Category

Complaints

### Area

iPass

### Sub-Area

Subscription

### TT Template

Issue: iPass - Unable to Change Pass  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Error Message or Issue Faced:  
  
Timestamp of Error/issue:  
  
Name of Pass:  
  
Last Subscribed Date of Pass:  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY):  
  
Comments (MANDATORY):

---

## Row 248: Pass Trouble Ticket | Pass Eligibility did not change in app even after Plan Upgrade

### Ticket Type

Pass Trouble Ticket

### General notes

N/A

### Issue

Pass Eligibility did not change in app even after Plan Upgrade

### Sub-Issue

N/A

### Notes

Issue:  
  
Customer should have increased pass eligibility but is unable to subscribe to an additional pass or they can only see the old number of available passes in MVA  
  
Troubleshooting  
  
Validate if Plan Upgrade order is completed on Siebel. If Failed, proceed with Failed Order BAU  
If successful, request the customer how many eligible passess they  can see in MVA and compare it to the iPass Add On number of passes.  
If it does not match, capture when the customer had changed their plan from OpenUI, the error message received when the customer attempted to activate the Pass on the app and then raise a TT

### Source

Customer

### TT Category

Complaints

### Area

iPass

### Sub-Area

Subscription

### TT Template

Issue: iPass - Unable to Change Pass  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Timestamp of Plan Change:  
  
Error Message or Issue Faced:  
  
Timestamp of Error/issue:  
  
Name of Pass:  
  
Last Activated Date of Pass:  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY) :  
  
Comments (MANDATORY):

---

## Row 249: Pass Trouble Ticket | Pass Offer is Redeemed in App but Merchant is not able to Redeem the Offer

### Ticket Type

Pass Trouble Ticket

### General notes

N/A

### Issue

Pass Offer is Redeemed in App but Merchant is not able to Redeem the Offer

### Sub-Issue

N/A

### Notes

Issue:  
  
Customer has redeemed the offer but Merchant is not able to provide the offer benefit to the customer  
  
Troubleshooting  
  
Request customer of the date and time of when they had redeemed the offer.  
Raise TT /Escalate to MyBook

### Source

Customer

### TT Category

Complaints

### Area

iPass

### Sub-Area

Merchant

### TT Template

Issue: iPass - Pass Offer is Redeemed in App but Merchant is not able to Redeem the Offer  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Name of Pass:  
  
Offer the customer is trying to redeem:  
  
Merchant/Store:  
  
Error Message or Issue Faced:  
  
Timestamp of Error/issue:  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY):  
  
Comments (MANDATORY):

---

## Row 250: Pass Trouble Ticket | Merchant did not Honor Pass Offer or any issues directly related to Merchant

### Ticket Type

Pass Trouble Ticket

### General notes

N/A

### Issue

Merchant did not Honor Pass Offer or any issues directly related to Merchant

### Sub-Issue

N/A

### Notes

Issue:  
  
Merchant did not accept the Pass Offer.  
  
Troubleshooting  
  
Raise TT/Escalate to MyBook

### Source

Customer

### TT Category

Complaints

### Area

iPass

### Sub-Area

Merchant

### TT Template

Issue: iPass - Merchant did not Honor Pass Offer or any issues directly related to Merchant  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Name of Pass:  
  
Offer the customer is trying to redeem:  
  
Merchant/Store:  
  
Merchant Reason for declining service:  
  
Timestamp of Error/issue:  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY) :  
  
Comments (MANDATORY):

---

## Row 251: Payments | Balance/Credit received instead of payment | E-Voucher

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Balance/Credit received instead of payment

### Sub-Issue

E-Voucher

### Notes

Notes  
1. Get the card serial number used by the customer and check status in RMS.  
2. If ACTIVE, advise customer to use *100# in making the payment.  
  
Bill Payment via Recharge Cards  
Step 1 – Dial *100#  
Step 2 – Select ‘Billing and Payments’  
Step 3 – Select ‘Pay My Bill’  
Step 4 – Enter the Recharge Card PIN  
  
Note :   
If credits were received instead of payment, please raise a trouble ticket to remove the credit and have Back office team to post the payment after the credit removal.

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Payment Reverse

### TT Template

Issue: Wrong USSD used during Payment  
MSISDN:  
Account Number:  
Amount:  
Correct Billing Profile:  
Date and Time of Payment:  
Wrong USSD used:  
Wrong Balance received:  
Recharge Type (Credit, Data, Flex, Combo):  
[Mandatory] Primary Requirement  
Voucher Serial/PIN:  
Comments:

---

## Row 252: Payments | Balance/Credit received instead of payment | Recharged instead of Payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Balance/Credit received instead of payment

### Sub-Issue

Recharged instead of Payment

### Notes

Notes  
1. Get the Payment/Transaction number from customer.  
2. If credits were received instead of payment, please raise a trouble ticket to remove the credit and have Back office team to post the payment after the credit removal

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Payment Reversal

### TT Template

Issue: Recharged instead of Payment - MVA  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
Date and Time of Payment:  
  
Payment Channel:  
  
Wrong Balance received:  
  
Recharge Type (Credit, Data, Flex, Combo):  
  
[Mandatory] Primary Requirement  
  
Payment/Transaction #:  
  
Attached Proof of Payment (Yes/No):  
  
Comments:

---

## Row 253: Payments | Balance/Credit received instead of payment | Recharged instead of Payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Balance/Credit received instead of payment

### Sub-Issue

Recharged instead of Payment

### Notes

Notes  
1. Get the Payment/Transaction number from customer.  
2. If credits were received instead of payment, please raise a trouble ticket to remove the credit and have Back office team to post the payment after the credit removal

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Payment Reversal

### TT Template

Issue: Recharged instead of Payment - Website  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
Date and Time of Payment:  
  
Payment Channel:  
  
Wrong Balance received:  
  
Recharge Type (Credit, Data, Flex, Combo):  
  
[Mandatory] Primary Requirement  
  
Payment/Transaction #:  
  
Attached Proof of Payment (Yes/No):  
  
Comments:

---

## Row 254: Payments | Balance/Credit received instead of payment | Recharged instead of Payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Balance/Credit received instead of payment

### Sub-Issue

Recharged instead of Payment

### Notes

Notes  
1. Get the Payment/Transaction number from customer.  
2. If credits were received instead of payment, please raise a trouble ticket to remove the credit and have Back office team to post the payment after the credit removal

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Payment Reversal

### TT Template

Issue: Recharged instead of Payment - Mass Market/KeyBS  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
Date and Time of Payment:  
  
Payment Channel:  
  
Terminal ID (Mandatory) :  
  
Outlet Name (Mandatory) :  
  
Wrong Balance received:  
  
Recharge Type (Credit, Data, Flex, Combo):  
  
[Mandatory] Primary Requirement  
  
Payment/Transaction #:  
  
Attached Proof of Payment (Yes/No):  
  
Comments:

---

## Row 255: Payments | Balance/Credit received instead of payment | Recharged instead of Payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Balance/Credit received instead of payment

### Sub-Issue

Recharged instead of Payment

### Notes

Notes  
1. Get the Payment/Transaction number from customer.  
2. If credits were received instead of payment, please raise a trouble ticket to remove the credit and have Back office team to post the payment after the credit removal

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Payment Reversal

### TT Template

Issue: Recharged instead of Payment - Retail Store  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
Date and Time of Payment:  
  
Payment Channel:  
  
Wrong Balance received:  
  
Recharge Type (Credit, Data, Flex, Combo):  
  
[Mandatory] Primary Requirement  
  
Payment/Transaction #:  
  
Attached Proof of Payment (Yes/No):  
  
Comments:

---

## Row 256: Payments | Balance/Credit received instead of payment | Recharged instead of Payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Balance/Credit received instead of payment

### Sub-Issue

Recharged instead of Payment

### Notes

Notes  
1. Get the Payment/Transaction number from customer.  
2. If credits were received instead of payment, please raise a trouble ticket to remove the credit and have Back office team to post the payment after the credit removal

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Payment Reversal

### TT Template

Issue: Recharged instead of Payment - Bank  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
Date and Time of Payment:  
  
Payment Channel:  
  
Wrong Balance received:  
  
Recharge Type (Credit, Data, Flex, Combo):  
  
[Mandatory] Primary Requirement  
  
Payment/Transaction #:  
  
Attached Proof of Payment (Yes/No):  
  
Comments:

---

## Row 257: Payments | Unposted payment (all channels) | Vodafone App unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Vodafone App unposted payment

### Notes

Notes  
Select the channel used for payment  
Vodafone App unposted payment - Payment done via My Vodafone App  
Vodafone Website unposted payment - Payment done via Vodafone Website  
Bank unposted payment - Payment done via Bank website/App

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: VF App Unposted Payment- Apple pay  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
[Mandatory]  MVA App Version:  
  
[Mandatory] Bank Name:  
  
[Mandatory] Date and Time of Payment:  
  
[Mandatory] Last 4 digits of Apple Pay card (Refer to Steps how to check last 4 digits of card in apple pay):  
  
[Mandatory] Actual Card used (Debit or Credit)?:  
  
[Mandatory] Last 4 digits of Actual Card (Debit/Credit):  
  
[Optional] Attached Bank Statement (Yes/No):  
  
Optional] Transaction ID:  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Comments:

---

## Row 258: Payments | Unposted payment (all channels) | Vodafone App unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Vodafone App unposted payment

### Notes

Notes  
Select the channel used for payment  
Vodafone App unposted payment - Payment done via My Vodafone App  
Vodafone Website unposted payment - Payment done via Vodafone Website  
Bank unposted payment - Payment done via Bank website/App

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: VF App Unposted Payment- Credit Card  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
[Mandatory]  MVA App Version:  
  
[Mandatory] Bank Name:  
  
[Mandatory] Date and Time of Payment:  
  
[Mandatory] Last 4 digits of Credit Card:  
  
[Optional] Attached Bank Statement (Yes/No):  
  
Optional] Transaction ID:  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Comments:

---

## Row 259: Payments | Unposted payment (all channels) | Vodafone App unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Vodafone App unposted payment

### Notes

Notes  
Select the channel used for payment  
Vodafone App unposted payment - Payment done via My Vodafone App  
Vodafone Website unposted payment - Payment done via Vodafone Website  
Bank unposted payment - Payment done via Bank website/App

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: VF App Unposted Payment- Debit Card  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
[Mandatory]  MVA App Version:  
  
[Mandatory] Bank Name:  
  
[Mandatory] Date and Time of Payment:  
  
[Mandatory] Last 4 digits of Debit Card:  
  
[Optional] Attached Bank Statement (Yes/No):  
  
Optional] Transaction ID:  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Comments:

---

## Row 260: Payments | Unposted payment (all channels) | Vodafone App unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Vodafone App unposted payment

### Notes

Notes  
Select the channel used for payment  
Vodafone App unposted payment - Payment done via My Vodafone App  
Vodafone Website unposted payment - Payment done via Vodafone Website  
Bank unposted payment - Payment done via Bank website/App

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: VF App Unposted Payment- Google Pay  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
[Mandato+A116:J117ry]  MVA App Version:  
  
[Mandatory] Bank Name:  
  
[Mandatory] Date and Time of Payment:  
  
[Mandatory] Last 4 digits of Google Pay card (Refer to Steps how to check last 4 digits of card in Google pay):  
  
[Mandatory] Actual Card used (Debit or Credit)?:  
  
[Mandatory] Last 4 digits of Actual Card (Debit/Credit):  
  
[Optional] Attached Bank Statement (Yes/No):  
  
Optional] Transaction ID:  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Comments:

---

## Row 261: Payments | Unposted payment (all channels) | Vodafone App unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Vodafone App unposted payment

### Notes

Notes  
Select the channel used for payment  
Vodafone App unposted payment - Payment done via My Vodafone App  
Vodafone Website unposted payment - Payment done via Vodafone Website  
Bank unposted payment - Payment done via Bank website/AppAutopayment Failure Scenario’s  
  
Autopay deduction failure  
Autopay deduction happened on card, but unposted in VF systems  
Trouble Shooting Steps  
  
Confirm in Open UI if customer is still opted in for Autopayment feature in MVA.  
For customers with active autopay, payment method will appear as credit card and primary box will be ticked.  
If autopay is opted out,  inform customer reason is he does not have autopay activated.   
3. Check activity for autopayment failure Siebel activity. Reason for rejection will be made available in activity in later in Siebel.  
  
Common Errors  
  
In case of customer error, inform customer that it is not a Vodafone issue. Advise to recheck payment details in MVA and card validity based on below errors.  
  
   
  
Customer Error  
  
EXPIRED_CARD  
  
INSUFFICIENT_FUND  
  
INVALID_ACCOUNT  
  
INVALID_CVN  
  
STOLEN_LOST_CARD  
  
UNAUTHORIZED_CARD: The customer needs to contact their issuing bank to enable online/international usage or check why their card is restricted.  
  
CONTAINS INVALID DATA  
  
EXPIRED CARD – EXPIRY DATE MISMATCH  
  
PROCESSOR_DECLINED: It means the issuing bank (customer’s bank) declined the transaction. The decline is not caused by Vodafone system, but by the card issuer or the customer.  
  
i.            Insufficient funds  
  
ii.            Incorrect CVV or expiry date  
  
iii.            Card blocked, expired, or inactive  
  
iv.            Fraud/security rules triggered by the issuing bank  
  
v.            Transaction not allowed (e.g., international use disabled)  
  
System Error  
  
Processor Error: This indicates a technical issue due to any of the following:  
  
i.            Temporary network or connectivity issue between Cybersource and the processor  
  
ii.            Timeout at processor’s gateway  
  
iii.            Processor system being down or unresponsive  
  
iv.            Misconfiguration or communication error  
  
It is mandatory to raise ticket these scenarios.

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: Autopayment failure in MVA  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
[Mandatory] MVA App Version:  
  
[Mandatory] Bank Name:  
  
[Mandatory] Date and Time of Payment:  
  
[Mandatory] Last 4 digits of Debit/Credit Card:  
  
MVA App version:  
  
[Optional] Attached Bank Statement (Yes/No):  
  
Optional] Transaction ID:  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Comments:

---

## Row 262: Payments | Unposted payment (all channels) | Vodafone App unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Vodafone App unposted payment

### Notes

Notes  
Select the channel used for payment  
Vodafone App unposted payment - Payment done via My Vodafone App  
Vodafone Website unposted payment - Payment done via Vodafone Website  
Bank unposted payment - Payment done via Bank website/AppNotes  
Select the channel used for payment  
Vodafone App unposted payment - Payment done via My Vodafone App  
Vodafone Website unposted payment - Payment done via Vodafone Website  
Bank unposted payment - Payment done via Bank website/AppAutopayment Failure Scenario’s  
  
Autopay deduction failure  
Autopay deduction happened on card, but unposted in VF systems  
Trouble Shooting Steps  
  
Confirm in Open UI if customer is still opted in for Autopayment feature in MVA.  
For customers with active autopay, payment method will appear as credit card and primary box will be ticked.  
If autopay is opted out,  inform customer reason is he does not have autopay activated.   
3. Check activity for autopayment failure Siebel activity. Reason for rejection will be made available in activity in later in Siebel.  
  
Common Errors  
  
In case of customer error, inform customer that it is not a Vodafone issue. Advise to recheck payment details in MVA and card validity based on below errors.  
  
   
  
Customer Error  
  
EXPIRED_CARD  
  
INSUFFICIENT_FUND  
  
INVALID_ACCOUNT  
  
INVALID_CVN  
  
STOLEN_LOST_CARD  
  
UNAUTHORIZED_CARD: The customer needs to contact their issuing bank to enable online/international usage or check why their card is restricted.  
  
CONTAINS INVALID DATA  
  
EXPIRED CARD – EXPIRY DATE MISMATCH  
  
PROCESSOR_DECLINED: It means the issuing bank (customer’s bank) declined the transaction. The decline is not caused by Vodafone system, but by the card issuer or the customer.  
  
i.            Insufficient funds  
  
ii.            Incorrect CVV or expiry date  
  
iii.            Card blocked, expired, or inactive  
  
iv.            Fraud/security rules triggered by the issuing bank  
  
v.            Transaction not allowed (e.g., international use disabled)  
  
System Error  
  
Processor Error: This indicates a technical issue due to any of the following:  
  
i.            Temporary network or connectivity issue between Cybersource and the processor  
  
ii.            Timeout at processor’s gateway  
  
iii.            Processor system being down or unresponsive  
  
iv.            Misconfiguration or communication error  
  
It is mandatory to raise ticket these scenarios.

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: VF-App (Unable to remove and add autopay)  
  
MSISDN:  
  
Primary MSISDN:  
  
Email ID (If Logged in with Email ID):  
  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
  
Device name and model:  
  
Android or iOS Version:  
  
(Mandatory) MVA App Version:  
  
(Mandatory)Exact Error Message:  
  
Alternate contact number :  
  
Preferred Time for Callback (MANDATORY):  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Comments:

---

## Row 263: Payments | Unposted payment (all channels) | Vodafone App unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Vodafone App unposted payment

### Notes

Notes  
Select the channel used for payment  
Vodafone App unposted payment - Payment done via My Vodafone App  
Vodafone Website unposted payment - Payment done via Vodafone Website  
Bank unposted payment - Payment done via Bank website/App

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: VF App Unposted Payment- Fawran  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
[Mandatory] MVA App Version:  
  
[Mandatory] Bank Name:  
  
[Mandatory] Date and Time of Payment:  
  
[Mandatory] Last 4 digits of Debit Card:  
  
[Optional] Attached Bank Statement (Yes/No):  
  
Optional] Transaction ID:  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Comments:

---

## Row 264: Payments | Unposted payment (all channels) | Vodafone Website unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Vodafone Website unposted payment

### Notes

Notes  
Select the channel used for payment  
Vodafone App unposted payment - Payment done via My Vodafone App  
Vodafone Website unposted payment - Payment done via Vodafone Website  
Bank unposted payment - Payment done via Bank website/App

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

ssue: VF Web Unposted Payment- Apple pay  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
[Mandatory] Bank Name:  
  
[Mandatory] Date and Time of Payment:  
  
[Mandatory] Last 4 digits of Apple Pay card (Steps to check last 4 digits of the card in Apple Pay):  
  
[Mandatory] Actual Card used (Debit or Credit)?:  
  
Mandatory] Last 4 digits of Actual Card (Debit/Credit):  
  
Note: Apple Pay masks the card numbers for any transactions. So, it’s mandatory to capture the Apple Pay card number.  If the Last 4 Digits of Apple Pay card is same as Actual Card(debit/credit), then ticket will be returned.  
  
[Optional] Attached Bank Statement (Yes/No):  
  
Optional] Transaction ID:  
  
Comments:

---

## Row 265: Payments | Unposted payment (all channels) | Vodafone Website unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Vodafone Website unposted payment

### Notes

Notes  
Select the channel used for payment  
Vodafone App unposted payment - Payment done via My Vodafone App  
Vodafone Website unposted payment - Payment done via Vodafone Website  
Bank unposted payment - Payment done via Bank website/App

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue:  VF Web Unposted Payment- Credit Card  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
[Mandatory]  MVA App Version:  
  
[Mandatory] Bank Name:  
  
[Mandatory] Date and Time of Payment:  
  
[Mandatory] Last 4 digits of Credit Card:  
  
[Optional] Attached Bank Statement (Yes/No):  
  
Optional] Transaction ID:  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Comments:

---

## Row 266: Payments | Unposted payment (all channels) | Vodafone Website unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Vodafone Website unposted payment

### Notes

Notes  
Select the channel used for payment  
Vodafone App unposted payment - Payment done via My Vodafone App  
Vodafone Website unposted payment - Payment done via Vodafone Website  
Bank unposted payment - Payment done via Bank website/App

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: VF Web Unposted Payment- Debit Card  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
[Mandatory]  MVA App Version:  
  
[Mandatory] Bank Name:  
  
[Mandatory] Date and Time of Payment:  
  
[Mandatory] Last 4 digits of Debit Card:  
  
[Optional] Attached Bank Statement (Yes/No):  
  
Optional] Transaction ID:  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Comments:

---

## Row 267: Payments | Unposted payment (all channels) | Vodafone Website unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Vodafone Website unposted payment

### Notes

Notes  
Select the channel used for payment  
Vodafone App unposted payment - Payment done via My Vodafone App  
Vodafone Website unposted payment - Payment done via Vodafone Website  
Bank unposted payment - Payment done via Bank website/App

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: VF Web Unposted Payment- Google Pay  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
[Mandato+A116:J117ry]  MVA App Version:  
  
[Mandatory] Bank Name:  
  
[Mandatory] Date and Time of Payment:  
  
[Mandatory] Last 4 digits of Google Pay card (Refer to Steps how to check last 4 digits of card in Google pay):  
  
[Mandatory] Actual Card used (Debit or Credit)?:  
  
[Mandatory] Last 4 digits of Actual Card (Debit/Credit):  
  
[Optional] Attached Bank Statement (Yes/No):  
  
Optional] Transaction ID:  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Comments:

---

## Row 268: Payments | Unposted payment (all channels) | Vodafone Website unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Vodafone Website unposted payment

### Notes

Notes  
Select the channel used for payment  
Vodafone App unposted payment - Payment done via My Vodafone App  
Vodafone Website unposted payment - Payment done via Vodafone Website  
Bank unposted payment - Payment done via Bank website/AppAutopayment Failure Scenario’s  
  
Autopay deduction failure  
Autopay deduction happened on card, but unposted in VF systems  
Trouble Shooting Steps  
  
Confirm in Open UI if customer is still opted in for Autopayment feature in MVA.  
For customers with active autopay, payment method will appear as credit card and primary box will be ticked.  
If autopay is opted out,  inform customer reason is he does not have autopay activated.   
3. Check activity for autopayment failure Siebel activity. Reason for rejection will be made available in activity in later in Siebel.  
  
Common Errors  
  
In case of customer error, inform customer that it is not a Vodafone issue. Advise to recheck payment details in MVA and card validity based on below errors.  
  
   
  
Customer Error  
  
EXPIRED_CARD  
  
INSUFFICIENT_FUND  
  
INVALID_ACCOUNT  
  
INVALID_CVN  
  
STOLEN_LOST_CARD  
  
UNAUTHORIZED_CARD: The customer needs to contact their issuing bank to enable online/international usage or check why their card is restricted.  
  
CONTAINS INVALID DATA  
  
EXPIRED CARD – EXPIRY DATE MISMATCH  
  
PROCESSOR_DECLINED: It means the issuing bank (customer’s bank) declined the transaction. The decline is not caused by Vodafone system, but by the card issuer or the customer.  
  
i.            Insufficient funds  
  
ii.            Incorrect CVV or expiry date  
  
iii.            Card blocked, expired, or inactive  
  
iv.            Fraud/security rules triggered by the issuing bank  
  
v.            Transaction not allowed (e.g., international use disabled)  
  
System Error  
  
Processor Error: This indicates a technical issue due to any of the following:  
  
i.            Temporary network or connectivity issue between Cybersource and the processor  
  
ii.            Timeout at processor’s gateway  
  
iii.            Processor system being down or unresponsive  
  
iv.            Misconfiguration or communication error  
  
It is mandatory to raise ticket these scenarios.

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: Autopayment failure in VF Web Unposted Payment  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
[Mandatory] MVA App Version:  
  
[Mandatory] Bank Name:  
  
[Mandatory] Date and Time of Payment:  
  
[Mandatory] Last 4 digits of Debit/Credit Card:  
  
MVA App version:  
  
[Optional] Attached Bank Statement (Yes/No):  
  
Optional] Transaction ID:  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Comments:

---

## Row 269: Payments | Unposted payment (all channels) | Vodafone Website unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Vodafone Website unposted payment

### Notes

Notes  
Select the channel used for payment  
Vodafone App unposted payment - Payment done via My Vodafone App  
Vodafone Website unposted payment - Payment done via Vodafone Website  
Bank unposted payment - Payment done via Bank website/App

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue:VF Web Unposted Payment- Fawran  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
[Mandatory] MVA App Version:  
  
[Mandatory] Bank Name:  
  
[Mandatory] Date and Time of Payment:  
  
[Mandatory] Last 4 digits of Debit Card:  
  
[Optional] Attached Bank Statement (Yes/No):  
  
Optional] Transaction ID:  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Comments:

---

## Row 270: Payments | Unposted payment (all channels) | Bank unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Bank unposted payment

### Notes

Select the bank used for payment

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: CBQ Unposted Payment  
MSISDN:  
Account Number:  
Amount:  
Bank Channel ( Old App / New App/Website):  
Correct Billing Profile:  
Date and Time of Payment:  
[Mandatory] Is payment made through a Debit Account?:  
[Mandatory] Last 4 digits of Card:  
[Mandatory] Attached Bank Statement (Yes/No):  
Lockdown Mode deactivated - IOS only (Mandatory):  
Comments:

---

## Row 271: Payments | Unposted payment (all channels) | Bank unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Bank unposted payment

### Notes

Select the bank used for payment

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: Doha Bank Unposted Payment  
MSISDN:  
Account Number:  
Amount:  
Correct Billing Profile:  
Date and Time of Payment:  
[Mandatory] Is payment made through a Debit Account?:  
[Mandatory] Last 4 digits of Card:  
[Mandatory] Attached Bank Statement (Yes/No):  
Lockdown Mode deactivated - IOS only (Mandatory):  
Comments:

---

## Row 272: Payments | Unposted payment (all channels) | Bank unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Bank unposted payment

### Notes

Select the bank used for payment

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: QIB Unposted Payment  
MSISDN:  
Account Number:  
Amount:  
Correct Billing Profile:  
Date and Time of Payment:  
[Mandatory] Attached Bank Statement (Yes/No):  
Lockdown Mode deactivated - IOS only (Mandatory):  
Comments:

---

## Row 273: Payments | Unposted payment (all channels) | Bank unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Bank unposted payment

### Notes

Select the bank used for payment

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: Barwa Bank Unposted Payment  
MSISDN:  
Account Number:  
Amount:  
Correct Billing Profile:  
Date and Time of Payment:  
[Mandatory] Attached Bank Statement (Yes/No):  
Lockdown Mode deactivated - IOS only (Mandatory):  
Comments:

---

## Row 274: Payments | Unposted payment (all channels) | Bank unposted payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Bank unposted payment

### Notes

Select the bank used for payment

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: Barwa Bank Unposted Payment  
MSISDN:  
Account Number:  
Amount:  
Correct Billing Profile:  
Date and Time of Payment:  
[Mandatory] Attached Bank Statement (Yes/No):  
Lockdown Mode deactivated - IOS only (Mandatory):  
Comments:

---

## Row 275: Payments | Unposted payment (all channels) | Store Unposted Payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Store Unposted Payment

### Notes

Notes  
Select the channel used for payment  
Store Unposted Payment - Payment done Vodafone Store  
SSM Unposted Payment - Payment done via Self Service Machine or Kiosk  
KeyBS/ Dealer Wallet Unposted Payment - Payment done to Dealer  
Voucher Unposted Payment - Payment done via E-Voucher  
IVR Unposted Payment - Payment done via IVR

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: Store Unposted Payment  
MSISDN:  
Account Number:  
Amount:  
Correct Billing Profile:  
Date and Time of Payment:  
[Mandatory] Primary Requirement  
Receipt Number:  
VF Store:  
Attached Receipt (Yes/No):  
Comments:

---

## Row 276: Payments | Unposted payment (all channels) | SSM Unposted Payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

SSM Unposted Payment

### Notes

Notes  
Select the channel used for payment  
Store Unposted Payment - Payment done Vodafone Store  
SSM Unposted Payment - Payment done via Self Service Machine or Kiosk  
KeyBS/ Dealer Wallet Unposted Payment - Payment done to Dealer  
Voucher Unposted Payment - Payment done via E-Voucher  
IVR Unposted Payment - Payment done via IVRNotes  
Scenarios:  
Customer attempted a recharge/payment, but it failed due to various reasons (e.g., transaction failure, amount deducted but no benefits received, etc.).  
Customer’s transaction was successful, but no receipt was generated and no transaction was recorded (if it was not processed through the store).

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: SSM Unposted Payment  
MSISDN:  
Account Number:  
Amount:  
Correct Billing Profile:  
Date and Time of Payment:  
[Mandatory] Primary Requirement  
SSM Reference#:  
VF Store:  
Attached Screenshot of Transaction (Yes/No):  
Comments:

---

## Row 277: Payments | Unposted payment (all channels) | KeyBS/ Dealer Wallet Unposted Payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

KeyBS/ Dealer Wallet Unposted Payment

### Notes

Notes  
Select the channel used for payment  
Store Unposted Payment - Payment done Vodafone Store  
SSM Unposted Payment - Payment done via Self Service Machine or Kiosk  
KeyBS/ Dealer Wallet Unposted Payment - Payment done to Dealer  
Voucher Unposted Payment - Payment done via E-Voucher  
IVR Unposted Payment - Payment done via IVR

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: KeyBS/Dealer Wallet Unposted Payment  
MSISDN:  
Account Number:  
Amount:  
Correct Billing Profile:  
Date and Time of Payment:  
[Mandatory] Primary Requirement  
Channel Transaction:  
Terminal ID:  
Attached Receipt (Yes/No):  
Comments:

---

## Row 278: Payments | Unposted payment (all channels) | Voucher Unposted Payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

Voucher Unposted Payment

### Notes

Notes  
Select the channel used for payment  
Store Unposted Payment - Payment done Vodafone Store  
SSM Unposted Payment - Payment done via Self Service Machine or Kiosk  
KeyBS/ Dealer Wallet Unposted Payment - Payment done to Dealer  
Voucher Unposted Payment - Payment done via E-Voucher  
IVR Unposted Payment - Payment done via IVR

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: Voucher [USSD] Unposted Payment  
MSISDN:  
Account Number:  
Amount:  
Correct Billing Profile:  
Date and Time of Payment:  
[Mandatory] Primary Requirement  
Voucher Serial/PIN:  
Comments:

---

## Row 279: Payments | Unposted payment (all channels) | IVR Unposted Payment

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Unposted payment (all channels)

### Sub-Issue

IVR Unposted Payment

### Notes

Notes  
Select the channel used for payment  
Store Unposted Payment - Payment done Vodafone Store  
SSM Unposted Payment - Payment done via Self Service Machine or Kiosk  
KeyBS/ Dealer Wallet Unposted Payment - Payment done to Dealer  
Voucher Unposted Payment - Payment done via E-Voucher  
IVR Unposted Payment - Payment done via IVR

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: IVR Unposted Payment  
MSISDN:  
Account Number:  
Amount:  
Correct Billing Profile:  
Date and Time of Payment:  
[Mandatory] Primary Requirement  
[Mandatory] Attached SMS Confirmation Screenshot (Yes/No):  
Comments:

---

## Row 280: Payments | Suspended MSISDN – Unable to make Payment with Recharge Card

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Suspended MSISDN – Unable to make Payment with Recharge Card

### Sub-Issue

N/A

### Notes

N/A

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment Other

### TT Template

Issue: Suspended MSISDN – Unable to make Payment wiA136:J137th Recharge Card  
MSISDN:  
Account Number:  
Plan:  
Correct Billing Profile:  
Recharge Card Type:  
Recharge Value(Mandatory):  
Voucher Serial(Mandatory):  
PIN(Mandatory):  
Comments: Request to reserve the card in RMS and post the Payment

---

## Row 281: Payments | Payment reversal/transfer | Wrong billing profile/Incorrect posting

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Payment reversal/transfer

### Sub-Issue

Wrong billing profile/Incorrect posting

### Notes

Notes  
Important Note:   
If a customer made a payment of "X" amount to an incorrect billing profile, which settled some pending bills in that profile, then the partial payment cannot be transferred to another billing profile if it is active.  
  
Select the concern of customer  
Wrong Billing Profile/Incorrect posting - Bill paid to wrong billing profile or incorrect / inactive profile  
Wrong account/wrong MSISDN - Bill paid to wrong account or MSISDN  
  
System Checks  
1. Check payment section in billing profile in order to confirm if payment was posted on required account/MSISDN/Billing Profile.  
  
Follow the probing steps and select concern  
1. Verify the payment method, amount & date/time.  
2. If customer paid through a recharge card, verify what USSD was used.  
3. If customer paid through SSM/Online, verify if customer used Account Number or MSISDN.  
4. Verify the Billing Profile/Account Number/MSISDN customer made the payment for.  
5. Verify any error or confirmation message/receipt of the payment was received.Notes  
Follow the TS and raise TT is issue not resolved  
1. Make sure that the "Primary" Billing Profile in the account is NOT a prepaid Billing Profile, if there is at least one postpaid MSISDN in that account.  
2. In installed assets, make sure that the correct billing profile is attached to the MSISDN in all line items.  
3. If you see that the disputed payment is posted to the incorrect Billing Profile, please raise a Trouble Ticket.

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Payment Reversal

### TT Template

Issue: Payment Reversal (Incorrect Posting)  
MSISDN:  
Account Number:  
Amount:  
Correct Billing Profile:  
Date and Time of Payment:  
[Mandatory] Primary Requirement  
Payment Channel:  
Payment Number:  
Reason for Reversal [Mandatory]:

---

## Row 282: Payments | Payment reversal/transfer | Wrong billing profile/Incorrect posting

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Payment reversal/transfer

### Sub-Issue

Wrong billing profile/Incorrect posting

### Notes

Notes  
Important Note:   
If a customer made a payment of "X" amount to an incorrect billing profile, which settled some pending bills in that profile, then the partial payment cannot be transferred to another billing profile if it is active.  
  
Select the concern of customer  
Wrong Billing Profile/Incorrect posting - Bill paid to wrong billing profile or incorrect / inactive profile  
Wrong account/wrong MSISDN - Bill paid to wrong account or MSISDN  
  
System Checks  
1. Check payment section in billing profile in order to confirm if payment was posted on required account/MSISDN/Billing Profile.  
  
Follow the probing steps and select concern  
1. Verify the payment method, amount & date/time.  
2. If customer paid through a recharge card, verify what USSD was used.  
3. If customer paid through SSM/Online, verify if customer used Account Number or MSISDN.  
4. Verify the Billing Profile/Account Number/MSISDN customer made the payment for.  
5. Verify any error or confirmation message/receipt of the payment was received.Notes  
Follow the TS and raise TT is issue not resolved  
1. Make sure that the "Primary" Billing Profile in the account is NOT a prepaid Billing Profile, if there is at least one postpaid MSISDN in that account.  
2. In installed assets, make sure that the correct billing profile is attached to the MSISDN in all line items.  
3. If you see that the disputed payment is posted to the incorrect Billing Profile, please raise a Trouble Ticket.

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Payment Reversal

### TT Template

Issue: Payment Transfer to Correct Billing Profile  
MSISDN:  
Account Number:  
Amount:  
Date and Time of Payment:  
[Mandatory] Primary Requirement  
Payment Channel:  
Payment Number:  
Correct Billing Profile:  
Wrong Billing Profile:  
Reason for Transfer [Mandatory]:

---

## Row 283: Payments | Payment reversal/transfer | Wrong account/wrong MSISDN

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Payment reversal/transfer

### Sub-Issue

Wrong account/wrong MSISDN

### Notes

Notes  
Important Note:   
If a customer made a payment of "X" amount to an incorrect billing profile, which settled some pending bills in that profile, then the partial payment cannot be transferred to another billing profile if it is active.  
  
Select the concern of customer  
Wrong Billing Profile/Incorrect posting - Bill paid to wrong billing profile or incorrect / inactive profile  
Wrong account/wrong MSISDN - Bill paid to wrong account or MSISDN  
  
System Checks  
1. Check payment section in billing profile in order to confirm if payment was posted on required account/MSISDN/Billing Profile.  
  
Follow the probing steps and select concern  
1. Verify the payment method, amount & date/time.  
2. If customer paid through a recharge card, verify what USSD was used.  
3. If customer paid through SSM/Online, verify if customer used Account Number or MSISDN.  
4. Verify the Billing Profile/Account Number/MSISDN customer made the payment for.  
5. Verify any error or confirmation message/receipt of the payment was received.Follow the TS and raise TT is issue not resolved  
1. Make sure that the Account Number customer made payment for is Active.  
2. Have customer provide proof of payment for validation (Bank Statement is mandatory)  
3. Then, cross check payments on the MSISDN mentioned on the proof of payment.  
4. If you see that payment made was posted on the wrong Account number, please raise a Trouble Ticket.  
Note : Please attach Proof of Payment (Bank Statement) as it is Mandatory. Otherwise, the ticket will be tagged as Returned.

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Payment Reversal

### TT Template

Issue: Payment Transfer to Correct Account Number  
Amount:  
Date and Time of Payment:  
[Mandatory] Primary Requirement  
Payment Channel:  
Payment Number:  
Correct Account Number:  
Correct Billing Profile:  
Correct MSISDN:  
Wrong Account Number:  
Wrong Billing Profile:  
Wrong MSISDN:  
Attached Proof of Payment (Yes/No):  
Proof of payment (Bank Statement) [Mandatory]:  
Reason for Transfer [Mandatory]:

---

## Row 284: Payments | Payment reversal/transfer | Wrong account/wrong MSISDN

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Payment reversal/transfer

### Sub-Issue

Wrong account/wrong MSISDN

### Notes

Notes  
Important Note:   
If a customer made a payment of "X" amount to an incorrect billing profile, which settled some pending bills in that profile, then the partial payment cannot be transferred to another billing profile if it is active.  
  
Select the concern of customer  
Wrong Billing Profile/Incorrect posting - Bill paid to wrong billing profile or incorrect / inactive profile  
Wrong account/wrong MSISDN - Bill paid to wrong account or MSISDN  
  
System Checks  
1. Check payment section in billing profile in order to confirm if payment was posted on required account/MSISDN/Billing Profile.  
  
Follow the probing steps and select concern  
1. Verify the payment method, amount & date/time.  
2. If customer paid through a recharge card, verify what USSD was used.  
3. If customer paid through SSM/Online, verify if customer used Account Number or MSISDN.  
4. Verify the Billing Profile/Account Number/MSISDN customer made the payment for.  
5. Verify any error or confirmation message/receipt of the payment was received.Follow the TS and raise TT is issue not resolved  
1. Make sure that the Account Number customer made payment for is Active.  
2. Have customer provide proof of payment for validation (Bank Statement is mandatory)  
3. Then, cross check payments on the MSISDN mentioned on the proof of payment.  
4. If you see that payment made was posted on the wrong Account number, please raise a Trouble Ticket.  
Note : Please attach Proof of Payment (Bank Statement) as it is Mandatory. Otherwise, the ticket will be tagged as Returned.

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Payment Reversal

### TT Template

Issue: Payment Transfer to Correct MSISDN  
Amount:  
Date and Time of Payment:  
Correct Billing Profile:  
[Mandatory] Primary Requirement  
Payment Channel:  
Payment Number:  
Correct MSISDN:  
Wrong MSISDN:  
Proof of payment (Bank Statement) [Mandatory]:  
Reason for Transfer [Mandatory]:

---

## Row 285: Payments | Payment not allocated

### Ticket Type

Payments

### General notes

Notes  
Please select the appropriate reason customer is calling for.  
   
1. Balance/Credit received instead of payment - Customer receive credit instead of payment  
2. Unposted Payment (All Channels) - Payment deducted from customer bank/card but payment not posted  
3. Suspended MSISDN - Customer unable to pay bill via recharge card due to MSISDN suspension  
4. Payment reversal/transfer - Payment done/posted to wrong account/MSISDN/billing profile  
5. Customer refund process - Customer paid extra bill (more than QR100 extra)  
6. Payment not allocated - The payment was successful but was not allocated or deducted from the system correctly

### Issue

Payment not allocated

### Sub-Issue

N/A

### Notes

Notes  
System Checks  
  
1. Check Open UI to confirm whether payment received or not.  
  
2. Check the total bill, if the amount was deducted or not.  
  
3. Check if the payment is allocated (Click here to view the steps)

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Unposted Payment

### TT Template

Issue: Payment Allocation Request (Posted but not Allocated)  
  
MSISDN:  
  
Account Number:  
  
Plan:  
  
[Mandatory] Billing Profile:  
  
[Mandatory] Payment number :  
  
[Mandatory] Payment date :  
  
[Mandatory] Payment Amount :  
  
Transaction number :  
  
Comments: The payment was successful but was not allocated or deducted from the system correctly

---

## Row 286: Prepaid VAS and DOB | Unreceived Credit/Campaign | E-voucher

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

E-voucher

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

Issue: Unreceived Credit (E-voucher)  
MSISDN :  
Account Number :  
Plan:  
Recharge voucher Type:  
Recharge Value:  
Recharge Date and Time:  
[Mandatory]E- voucher Serial Number :  
[Mandatory]Card PIN Number :  
Status of the Card in RMS :  
Balance before the recharge:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 287: Prepaid VAS and DOB | Unreceived Credit/Campaign | Website

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Website

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

TT Template  
Issue: Unreceived Credit (Online - Website)  
MSISDN:  
Account Number :  
Plan:  
[Mandatory] Last 4 Digits of the Card used:  
[Mandatory] Is recharge made through a Credit Card or Debit Card:  
[Mandatory] Online reload Date and Time :  
Recharge Type:  
Recharge Value:  
Balance before the recharge:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 288: Prepaid VAS and DOB | Unreceived Credit/Campaign | Credit Card - MyVodafoneApp

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Credit Card - MyVodafoneApp

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

TT Template  
Issue: Unreceived Credit (Credit Card - MyVodafoneApp)  
MSISDN:  
Account Number :  
Plan:  
[Mandatory] MVA App Version:  
[Mandatory] Last 4 digits of Card:  
[Mandatory] Online reload Date and Time :  
Balance before the recharge:  
Recharge Type:  
Recharge Value:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 289: Prepaid VAS and DOB | Unreceived Credit/Campaign | Debit Card - MyVodafoneApp

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Debit Card - MyVodafoneApp

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

TT Template  
Issue: Unreceived Credit (Debit Card - MyVodafoneApp)  
MSISDN:  
Account Number :  
Plan:  
[Mandatory] MVA App Version:  
[Mandatory] Last 4 digits of Card:  
[Mandatory] Online reload Date and Time :  
Balance before the recharge:  
Recharge Type:  
Recharge Value:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 290: Prepaid VAS and DOB | Unreceived Credit/Campaign | Apple Pay - MyVodafoneApp

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Apple Pay - MyVodafoneApp

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

TT Template  
Issue: Unreceived Credit (Apple Pay - MyVodafoneApp)  
MSISDN:  
Account Number :  
Plan:  
[Mandatory] MVA App Version:  
[Mandatory] Bank Name:  
[Mandatory] Date and Time of Payment:  
[Mandatory] Last 4 digits of Apple Pay card (Refer to Steps how to check last 4 digits of card in apple pay):  
[Mandatory] Actual Card used (Debit or Credit)?:  
[Mandatory] Last 4 digits of Actual Card (Debit/Credit):[Mandatory] Online reload Date and Time :  
Balance before the recharge:  
Recharge Type:  
Recharge Value:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 291: Prepaid VAS and DOB | Unreceived Credit/Campaign | Google Pay - MyVodafoneApp

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Google Pay - MyVodafoneApp

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

TT Template  
Issue: Unreceived Credit (Google Pay - MyVodafoneApp)  
MSISDN:  
Account Number :  
Plan:  
[Mandatory] MVA App Version:  
[Mandatory] Bank Name:  
[Mandatory] Date and Time of Payment:  
[Mandatory] Last 4 digits of Google Pay card (Refer to Steps how to check last 4 digits of card in google pay):  
[Mandatory] Actual Card used (Debit or Credit)?:  
[Mandatory] Last 4 digits of Actual Card (Debit/Credit):[Mandatory] Online reload Date and Time :  
Balance before the recharge:  
Recharge Type:  
Recharge Value:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 292: Prepaid VAS and DOB | Unreceived Credit/Campaign | Google Pay - MyVodafoneApp

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Google Pay - MyVodafoneApp

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

TT Template  
Issue: Unreceived Credit (Google Pay - MyVodafoneApp)  
MSISDN:  
Account Number :  
Plan:  
[Mandatory] MVA App Version:  
[Mandatory] Bank Name:  
[Mandatory] Date and Time of Payment:  
[Mandatory] Last 4 digits of Google Pay card (Refer to Steps how to check last 4 digits of card in google pay):  
[Mandatory] Actual Card used (Debit or Credit)?:  
[Mandatory] Last 4 digits of Actual Card (Debit/Credit):[Mandatory] Online reload Date and Time :  
Balance before the recharge:  
Recharge Type:  
Recharge Value:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 293: Prepaid VAS and DOB | Unreceived Credit/Campaign | Bank

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Bank

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

TT Template  
Issue: Unreceived Credit (Online - Bank)  
MSISDN:  
Account Number :  
Plan:  
[Mandatory] Is recharge made through a Credit Card or Debit Card:  
[Mandatory] Last 4 digits of Card:  
[Mandatory] Online reload Date and Time :  
Recharge PIN number (Received via SMS from Bank):  
Recharge Type:  
Recharge Value:  
Balance before the recharge:[Mandatory] Attached Proof of Payment (Yes/No):  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 294: Prepaid VAS and DOB | Unreceived Credit/Campaign | USSD Promotion Activation

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

USSD Promotion Activation

### Notes

Notes  
Open UI Mandatory Checks:  
  
1. Verify if the Credit was received successfully but its wrong customer perception.    
  
Probing / Mandatory Checks:  
  
1. Verify which recharge card type was recharged.  
  
2. Verify recharge card value.  
  
3. Verify source of transaction activation (i.e. MVA,USSD, online, SSM)  
  
4. Verify date/time of the recharge.  
  
5. Verify balance before the recharge.  
  
6. Verify any error or confirmation message.  
  
7. Verify any usages right after the recharge.  
  
   
  
Troubleshooting Steps:  
  
For e-Voucher :  
  
1. Get the serial number of the E-voucher paper.  
  
2. If RMS is available, check E-voucher paper status (Click here to view RMS guide)  
  
·       If active, ask the customer to recharge it again. If the recharge fails, please follow Unable to E-voucher.  
  
·       If used, proceed with the below.  
  
3. Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).  
  
4. Perform End data session.  
  
If no recharge was found and no credit was received or used, please raise a TT.  
  
For Online:  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Online Recharge via Bank/ATM/App  
  
Online Recharge via Vodafone Website/Vodafone App  
  
Ask customer for proof of transaction (Bank statement is needed for all bank, except Doha Bank/CBQ Bank/VF-website/VF-App).  
  
If customer has multiple MSISDN on the account, confirm first if online recharge was done on the correct MSISDN. If issue persist, please raise a TT for Online Recharge.  
  
2. If the customer received the SMS with the voucher number, was the customer able to recharge it successfully on his account? Or did he encounter any error when recharging?  
  
If issue persist, raise TT.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

TT Template  
Issue: Unreceived Credit ( USSD Promotion Activation)  
MSISDN:  
Account Number :  
Plan:  
USSD Promotion Type:  
USSD Promotion Value:  
USSD Activation Date :  
USSD Code Used :  
Error Message :  
Did the Flash Message Appear (Yes or No):  
Did the customer receive confirmation SMS (Yes or No):  
Is the customer is eligible to this offer (Yes or No):  
Did the customer try in other phone (Yes or No):  
Is the account is barred (Yes or No):  
Is the balance of the customer reflected correctly in RTB (Yes or No):  
Did the customer receive the balance ( Check RTB ) (Yes or No): :  
Did the customer consume the balance ( Check Usage) Yes or No):  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 295: Prepaid VAS and DOB | Unreceived Credit/Campaign | Campaign Offer

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

Campaign Offer

### Notes

Notes  
Probing and troubleshooting steps  
  
1.Verify what and when did the customer received the campaign (campaign SMS / MVA offer).  
  
·       Check MSISDN (by clicking on the MSISDN from the Installed Assets).  
  
·       Go to Contact History and validate disputed campaign.  
  
2.   Response History Check:  
  
·       If the content mentions that the customer's response was required, ask when the response was made.  
  
·       Check the Response History and Provision History if any of the dates mentioned by the customer matches the campaign.  
  
·       in Response History, check "Customer Response" if it is ACCEPT. If not, advise the customer to accept  
  
·       In Provision History, look for the campaign and check the "Status Details". (Note down)  
  
·       If the content mentions that the customer needs to recharge to receive the offer, ask when the recharge was.  
  
·       Check usage on Open UI to verify if the recharge was made within the promotion period.  
  
3.Open UI Usage Check  
  
·       Once all above is verified that the customer is supposed to receive the offer  
  
·       check the usages. If no crediting related to the disputed campaign offer is found, raise TT.  
  
4. Perform End data session.  
  
NOTE: For incorrect charges/unreceived/missing credits issues, customers are advised to restart their handsets as part of the troubleshooting steps.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

TT Template  
Issue: Unreceived Credit (Campaign Offer)  
MSISDN :  
Account Number :  
Plan:  
Campaign Name (Campaign Description) :  
Campaign Name (Message Text) :  
Campaign Type (Inbound/Outbound) :  
Contacted On:  
Offer Expiry Date:  
Date/Time of Response/Recharge:  
Provision History - Status Details:  
Source of Activation (USSD/Siebel/IVR/SMS):  
Did the Campaign Offer Reflect in Usage (Yes or No) :  
Did the Campaign Offer Credit Reflect in RTB (Yes or No) :  
(IF APPLICABLE) Error Message:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 296: Prepaid VAS and DOB | Unreceived Credit/Campaign | iPay Unreceived credit on recharge

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unreceived Credit/Campaign

### Sub-Issue

iPay Unreceived credit on recharge

### Notes

N/A

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Unreceived Credit

### TT Template

TT Template  
Issue: Unreceived Credit (8%Extra Credit on Recharge) via iPAY  
MSISDN :  
Account Number :  
Plan:  
Campaign Name (Campaign Description) :iPay Recharge Promo  
Campaign Name (Message Text) :Receive upto 8% extra benefit on recharge  
Campaign Type (Inbound/Outbound) :iPay  
Offer Expiry Date:  
Date/Time of Response/Recharge:  
Provision History - Status Details:  
Source of Activation :iPay  
Did the Campaign Offer Reflect in Usage (Yes or No) :  
Did the Campaign Offer Credit Reflect in RTB (Yes or No) :  
(IF APPLICABLE) Error Message:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 297: Prepaid VAS and DOB | Missing credits (QR/Data/Minutes/VAS) | Data

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Missing credits (QR/Data/Minutes/VAS)

### Sub-Issue

Data

### Notes

Notes  
Probing:  
Verify balance before credit was missing.  
Verify when was the exact date the credits were lost.  
Verify the last recharge.  
Verify customer usage (Data/SMS/Calls).  
  
Troubleshooting Steps:  
1. Check "airtime usage" & "usages" (recharges & payments).  
2. On airtime usage, check the usages on the disputed time period then compare the charged amount and "post event balance".  
3. If you see any discrepancy, raise a TT.  
4. Perform End data session  
NOTE: For incorrect charges/unreceived/missing credits issues, customers are advised to restart their handsets as part of the troubleshooting steps

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Missing Credit

### TT Template

TT Template  
Issue: Missing Credit (Data)  
MSISDN:  
Account Number:  
Plan:  
Extras:  
Balance before credit was missing:  
When did the customer lose his credit? (Mention Time and Date):  
Last Recharge date of the customer:  
Did the customer use Data (Y/N)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 298: Prepaid VAS and DOB | Missing credits (QR/Data/Minutes/VAS) | QAR (Qatari Riyal)

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Missing credits (QR/Data/Minutes/VAS)

### Sub-Issue

QAR (Qatari Riyal)

### Notes

Notes  
Probing:  
1. Verify balance before credit was missing.  
2. Verify Disputed Missing Credit (QAR/MB/Mins).  
3. Verify when was the exact date the credits were lost.  
4. Verify the last recharge.  
5. Verify if he took advance credit previously.  
6. Verify customer usage (Data/SMS/Calls).  
7. Did the customer activate any offer recently. Click on Campaign History Check in the attachment below.    
  
Troubleshooting Steps:  
1. Check "airtime usage" & "usages" (recharges & payments).  
2. On airtime usage, check the usages on the disputed time period then compare the charged amount and "post event balance".  
3. If you see any discrepancy, raise a TT.  
4. Perform End data session.  
NOTE: For incorrect charges/unreceived/missing credits issues, customers are advised to restart their handsets as part of the troubleshooting steps

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Missing Credit

### TT Template

TT Template  
Issue: Missing Credit (Data)  
MSISDN:  
Account Number:  
Plan:  
Extras:  
Balance before credit was missing:  
When did the customer lose his credit? (Mention Time and Date):  
Last Recharge date of the customer:  
Did the customer use Data (Y/N)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 299: Prepaid VAS and DOB | Missing credits (QR/Data/Minutes/VAS) | Minutes

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Missing credits (QR/Data/Minutes/VAS)

### Sub-Issue

Minutes

### Notes

Notes  
Probing:  
Verify balance before credit was missing.  
Verify when was the exact date the credits were lost.  
Verify the last recharge.  
Verify customer usage (Data/SMS/Calls).  
  
Troubleshooting Steps:  
1. Check "airtime usage" & "usages" (recharges & payments).  
2. On airtime usage, check the usages on the disputed time period then compare the charged amount and "post event balance".  
3. If you see any discrepancy, raise a TT.  
4. Perform End data session.  
NOTE: For incorrect charges/unreceived/missing credits issues, customers are advised to restart their handsets as part of the troubleshooting steps

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Missing Credit

### TT Template

TT Template  
Issue: Missing Credit (Mins)  
MSISDN:  
Account Number:  
Plan:  
Extras:  
Balance before credit was missing:  
When did the customer lose his credit? (Mention Time and Date):  
Last Recharge date of the customer:  
Did the customer use the credit for calling (Y/N)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 300: Prepaid VAS and DOB | Missing credits (QR/Data/Minutes/VAS) | VAS

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Missing credits (QR/Data/Minutes/VAS)

### Sub-Issue

VAS

### Notes

Notes  
1. Validate security, security in attachments.Notes  
1. Are you able to check the VAS name & date where customer is raising the dispute?  
   
 Click here to view how to check VAS Charges- VAS types -Purchase channelNotes  
1.      Check the attachment  of TIMWE Portal

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Missing Credit

### TT Template

VAS Complaint - (Service name)  
Issue: Cannot to See Details for Service  
MSISDN:  
Name:  
Service & Merchant Name:  
Amount:  
Error:  
Date & Time :  
Attachment of Error ( Mandatory ):  
Additional Comments :  
*Note ask the customer to remove DOB.

---

## Row 301: Prepaid VAS and DOB | Missing credits (QR/Data/Minutes/VAS) | VAS

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Missing credits (QR/Data/Minutes/VAS)

### Sub-Issue

VAS

### Notes

Notes  
1. Validate security, security in attachments.Notes  
1. Are you able to check the VAS name & date where customer is raising the dispute?  
   
 Click here to view how to check VAS Charges- VAS types -Purchase channelNotes  
1.      Check the attachment  of TIMWE Portal

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Missing Credit

### TT Template

VAS Complaint - (Service type)  
Issue: Unable to Unsubscribe and Blacklist  
Customer  
MSISDN:  
Name:  
Service & Merchant Name:  
Amount:  
Period of Charges:  
Error:  
Date & Time :  
Attachment of Error ( Mandatory ):  
Additional Comments :

---

## Row 302: Prepaid VAS and DOB | Incorrect order of consumption for Prepaid

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Incorrect order of consumption for Prepaid

### Sub-Issue

N/A

### Notes

Notes  
Mandatory System check   
1. Verify the type of incorrect order of consumption (Data/Calls/SMS).  
2. Verify the date of incorrect order of consumption.  
3. Verify current balance and usages.  
4. Verify total incorrect charges.  
5. Verify last recharge.  
  
Troubleshooting Steps:  
1. Verify with broadcasts for any product changes related to the dispute.  
2. Click on the End Data Session button. Select the mobile service bundle and the End data session will be allowed.  
3. Check Sure pay for any existing extra/addon and expiry dates.  
4.Check "airtime usages" to confirm customer's dispute. If credits are missing, please follow Lost Balance/Missing Credit TT guide.  
5. However, if the customer has all the credits but incorrectly charged, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Order of Consumption

### TT Template

TT Template  
Issue: Incorrect Order of Consumption (Prepaid)  
MSISDN:  
Account Number:  
Plan:  
Extras:  
Current Balance:  
Service type (Data/SMS/Voice):  
Product customer should be charged from:  
Product customer was charged incorrectly:  
Date of Incident:  
Did the customer have enough credit on the product customer should have been charged from (Yes/No)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 303: Prepaid VAS and DOB | Cannot Transfer Credit-On Hold

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Cannot Transfer Credit-On Hold

### Sub-Issue

N/A

### Notes

Notes  
Probing:  
1. Verify if the customers are both on Vodafone Prepaid Plan.  
2. Verify any error or confirmation message received.  
3. Verify how long does the customer have been active as a Vodafone customer.  
NOTE: Customers need to be active on Vodafone network for 30 days to avail this service.  
4. Verify credit (Primary Balance- only transfer Primary Balance can be transferred,)  
5. Verify amount to be transferred.  
NOTE: Minimum amount: 1QR; Maximum amount: 1,000QR  
6. Verify current balance.  
NOTE: Minimum balance should be 1.50QR.  
7. Verify if the balance (sender & receiver) has changed after the credit transfer.  
8. Verify steps on how they did the transfer.  
NOTE: To transfer credit, customer must send an SMS and type Vodafone recipient number <space> Amount, then send to ‘97800’.  
  
Troubleshooting Steps:  
1. Check unbilled usages and verify if the credit transfer is reflected.  
3. Then, cross-check RTB for the display of the bundles  
4. Cross-check airtime usages to verify if customer has used the bundle already.  
5. If same issue persists, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Billing Profile

### TT Template

TT Template  
Issue: Cannot Transfer Credit  
MSISDN :  
Plan:  
Account Number:  
Sender MSISDN:  
Current Balance:  
Date and time sent:  
Amount sent:  
Recipient MSISDN:  
Are customers both on Vodafone Prepaid plan (Yes/No)?:  
Error /Confirmation Message:  
Are the customer been active on Vodafone network for at least 30 days now (Yes/No)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 304: Prepaid VAS and DOB | Unable to reload voucher

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unable to reload voucher

### Sub-Issue

N/A

### Notes

Notes  
System Check (Open UI)  
1. Check the latest recharges made in open UI (in case denomination was reloaded already)  
  
Probing:  
1. Verify Recharge Type, Value and Date.  
2. Verify any error message that appears upon reloading the voucher.  
3. Verify channel of the transaction (e-Voucher/SSM/ Online).  
4. Verify the Voucher Serial Number.  
  
Troubleshooting Steps:  
1. Check unbilled usages and verify if the recharge reflects or not.  
2. If RMS is available, check serial number and verify the status and if voucher has been reloaded successfully or not.)  
3. If card status is booked in then sent an email to the TL  
4. Then, cross-check RTB for the display of the bundles.  
5. Cross check if the customer has used advanced credit before  
6. If same issue persists, please raise a trouble ticket.  
7. NOTE:  customer needs to use the correct USSD codes (Click here to check Modes of Recharge)

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Recharge Card

### TT Template

TT Template  
Issue: Unable to Reload Voucher  
MSISDN :  
Account Number :  
Plan:  
Recharge Type:  
Recharge Value:  
Reload Date :  
Channel of Transaction (e-Voucher/SSM):  
Serial Number (Mandatory):  
PIN: (if no scratch number):  
Was there a confirmation message sent to the customer (Yes/No)?:  
Amount of balance the customer should Receive :  
Check the customer usage (Yes/No)?:  
Did the customer received the balance ( Check RTB ) (Yes or No):  
Did the customer consume the balance ( Check Usage ) (Yes or No);  
Error received during recharge:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):Comments (MANDATORY):

---

## Row 305: Prepaid VAS and DOB | Negative Balance

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Negative Balance

### Sub-Issue

N/A

### Notes

Notes  
Troubleshooting Steps:  
1. Validate any recent  recharges made by the customer and confirm it in RTB.  
2. If RTB is showing negative PB, please raise a trouble ticket

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Billing Profile

### TT Template

TT Template  
Issue: Negative Primary Balance  
MSISDN :  
Account Number :  
Plan:  
Recent recharge made:  
Date of Recharge:  
Negative Balance reflected on RTB:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 306: Prepaid VAS and DOB | Wrong expiration

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Wrong expiration

### Sub-Issue

N/A

### Notes

Notes  
Troubleshooting Steps:  
1. Verify which product has a wrong expiry date.  
2. Verify the correct expiration date product should expire.  
3. Verify if there are recent order created to modify the plan.  
3. If expiration date is incorrect, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Wrong Credit Expiry Date

### TT Template

TT Template  
Issue: Wrong Expiration Date  
MSISDN :  
Account Number :  
Plan:  
Billing Cycle :  
Bonus :  
Extra :  
Affected product:  
Expiration Date reflected on RTB:  
Correct expiration date product should expire:  
Recent recharge made:  
Date of Recharge:  
How many days is the validity of the recharge:  
Is there any order created to modify the customer (Yes/No)?:  
If Yes  
What is the order :  
Order Number  
Date of the order :  
Order status :  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 307: Prepaid VAS and DOB | Unable to Recharge Online Troubleshooting

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

Unable to Recharge Online Troubleshooting

### Sub-Issue

N/A

### Notes

Notes  
Open UI Mandatory Checks:  
1. Verify if MSISDN is still active in Open UI  
2. Verify if the recharge was made successfully but it's wrong customer perception.   
  
Probing:  
1. Verify Recharge Type, Value and Date.  
2. Verify any error message appears upon recharging online.  
3. Verify which credit card /payment method was used during the payment.  
  
Troubleshooting Steps:  
1. Read the error message upon recharging online as it will provide the exact reason for the error.  
2. Query MSISDN on Siebel and check if it is still active or not. If YES, proceed with the below.  
3. Check for any communicated outage on online recharges.  
4. Advise customer to double check the payment details as well.  
5. You may ask the customer to restart the session or their handset and try recharging again.  
6. If no progress, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Billing Profile

### TT Template

TT Template  
Issue: Unable to Recharge Online  
MSISDN :  
Account Number :  
Plan:  
Recharge Type:  
Recharge Value:  
ReC366:J368load Date :  
Error received during recharge:  
Was there any communicated outages related to online recharge (Yes/No)?:  
Is MSISDN still active in Vodafone Network (Yes/No)?:  
Did the customer receive the balance ( Check RTB ) (Yes or No):  
Are the payment details correct (Yes/No)?:  
Did the customer try to restart the session/handset (Yes/No)?:  
Alternate Contact number :  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 308: Prepaid VAS and DOB | VAS Charges Dispute | Yes

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

VAS Charges Dispute

### Sub-Issue

Yes

### Notes

Notes  
1. Validate security, security in attachments.Notes  
1. Are you able to check the VAS name & date where customer is raising the dispute?  
   
 Click here to view how to check VAS Charges- VAS types -Purchase channelNotes  
1.      Check the attachment  of TIMWE Portal

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Billing Related

### TT Template

VAS Complaint - (Service name)  
Issue: Cannot to See Details for Service  
MSISDN:  
Name:  
Service & Merchant Name:  
Amount:  
Error:  
Date & Time :  
Attachment of Error ( Mandatory ):  
Additional Comments :  
*Note ask the customer to remove DOB.

---

## Row 309: Prepaid VAS and DOB | VAS Charges Dispute | Yes

### Ticket Type

Prepaid VAS and DOB

### General notes

Notes  
Key point to remember:  
  
If you end up creating a ticket related to Billing, always select the correct Area and Sub-Area.  
Make sure to submit the ticket so that it will be routed to the right queue.

### Issue

VAS Charges Dispute

### Sub-Issue

Yes

### Notes

Notes  
1. Validate security, security in attachments.Notes  
1. Are you able to check the VAS name & date where customer is raising the dispute?  
   
 Click here to view how to check VAS Charges- VAS types -Purchase channelNotes  
1.      Check the attachment  of TIMWE Portal

### Source

Customer

### TT Category

Complaint

### Area

Billing

### Sub-Area

Billing Related

### TT Template

VAS Complaint - (Service name)  
Issue: Cannot to See Details for Service  
MSISDN:  
Name:  
Service & Merchant Name:  
Amount:  
Error:  
Date & Time :  
Attachment of Error ( Mandatory ):  
Additional Comments :  
*Note ask the customer to remove DOB.

---

## Row 310: RBT | VAS Complaint | Unable to Unsubscribe and Blacklist Customer

### Ticket Type

RBT

### General notes

N/A

### Issue

VAS Complaint

### Sub-Issue

Unable to Unsubscribe and Blacklist Customer

### Notes

N/A

### Source

Customer

### TT Category

Request

### Area

VAS

### Sub-Area

Choose Accordingly

### TT Template

Issue: Unable to Unsubscribe and Blacklist Customer  
  
MSISDN:  
  
Name:  
  
Service & Merchant Name:  
  
Amount:  
  
Period of Charges:  
  
Error:  
  
Date & Time :  
  
Attachment of Error ( Mandatory ):  
  
Additional Comments :

---

## Row 311: RBT | VAS Complaint | Charges Dispute - Standard Charges

### Ticket Type

RBT

### General notes

N/A

### Issue

VAS Complaint

### Sub-Issue

Charges Dispute - Standard Charges

### Notes

N/A

### Source

Customer

### TT Category

Request

### Area

VAS

### Sub-Area

Choose Accordingly

### TT Template

Issue: Charges Dispute - Standard Charges  
  
MSISDN:                                
  
Name:  
  
Service & Merchant Name:  
  
Amount Charged:  
  
Should be Charged:  
  
Date & Time :  
  
Attachment of Charges( Mandatory ):  
  
Additional Comments :

---

## Row 312: RBT | VAS Complaint | Detailed Logs Required

### Ticket Type

RBT

### General notes

N/A

### Issue

VAS Complaint

### Sub-Issue

Detailed Logs Required

### Notes

N/A

### Source

Customer

### TT Category

Request

### Area

VAS

### Sub-Area

Choose Accordingly

### TT Template

Request: Detailed Logs Required  
  
MSISDN:  
  
Name:  
  
Service & Merchant Name:  
  
From Date & Time:  
  
Till Date & Time:  
  
Additional Comments :

---

## Row 313: RBT | VAS Complaint | Subscription Denied Need Proof of Activation

### Ticket Type

RBT

### General notes

N/A

### Issue

VAS Complaint

### Sub-Issue

Subscription Denied Need Proof of Activation

### Notes

N/A

### Source

Customer

### TT Category

Request

### Area

VAS

### Sub-Area

Choose Accordingly

### TT Template

Issue: Subscription Denied Need Proof of Activation  
  
MSISDN:  
  
Name:  
  
Service & Merchant Name:  
  
Charged Amount:  
  
Period of Charges:  
  
Date & Time :  
  
Additional Comments :

---

## Row 314: Refund | Online Bill payment (MVA, Website, Bank App) Refund to Bank account

### Ticket Type

Refund

### General notes

N/A

### Issue

Online Bill payment (MVA, Website, Bank App) Refund to Bank account

### Sub-Issue

N/A

### Notes

Refund Scenarios  
  
Excess payments made via Debit card /Credit Card/Apple Pay/Google Pay / bank Apps.  
  
Minimum amount for refund  
  
The minimum amount for a refund is QR 100.  
Any amount below QR100 will be adjusted in the Customer’s next bill. If refund amount is less than QR 500, check with customer if he is OK with the amount being used as advance payment.  
Refund SLA  
  
SLA to be informed to customer for refund is 14 business days.  
  
Refund Channels  
  
Via Chat team. (call center should direct the customer to chat team)  
Visiting the Retail store.  
Retail Actions  
  
Complete customer verification  
Validate the payment under Payment related tab in Open UI (Click here to view)  
Customer to fill physical refund form and sign it  
Validate if IBAN provided is valid by visiting IBAN Checker: Validate & Check IBAN Number for Errors   
Fill refund excel form based on information shared by customer  
For Apple Pay and Google Pay transactions, the last 4 digits of the virtual card number (NOT the actual card number) must be populated in the Refund to Bank Account  Excel sheet – failure to do so results in delayed refunds.  
Click here to view the steps to find Virtual Card Number in Apple Pay  
Click here to view the steps to find Virtual Card Number in Google Pay  
IBAN is Mandatory: ask the customer to share IBAN screen form the bank app / or IBAN certificate with chat team while being in the store  
Agents should request their team leaders to perform the iPoints reversal directly. Click here to view the steps for  iPoints Reversal. (Note: Only Managers and Team Leaders are authorized to reverse iPoints and Tier Points.)  
Raise Refund ticket & attach all required documents.  
Send an email with refund request & TT number to store manager for validation & obtaining F band approval.  
Attach the email sent to store managers in ticket & leave activity in Open UI.  
Store managers attach F band approval in tickets and submit the TT.

### Source

Customer

### TT Category

Requests

### Area

Refunds

### Sub-Area

Payment Refund

### TT Template

Online Bill Payment Refund to Bank account  
Card Type: Credit Card/Debit card  
Payment channel- MVA/Website/ Bank App  
Customer Name in Open UI account  
First 4 and Last 4 digits of Customer card  
The last 4 digits of the virtual card number (For Apple Pay and Google Pay transactios)  
MSISDN for which payment was made  
Contact Number  
Transaction Date & Amount  
Reason for refund  
Payment Channel  
Bank Name  
IBAN Number  
Swift Code  
IBAN screen shot (Mandatory)   
  
Mandatory documents Attached  
Refund to Bank account Excel to Finance Attached Yes/No:  
Payment screen shot in Open UI Attached Yes/No:  
IBAN screen shot/Certificate Attached Yes/No:  
F band Approval   Retail ONLY Attached Yes/No:  
Chat screen shot with details & T&C Yes/No:  
Scanned copy of physical refund form signed by customer Attached Yes/No:

---

## Row 315: Refund | Online Recharge via (MVA, Website, Bank App) Refund to Bank account

### Ticket Type

Refund

### General notes

N/A

### Issue

Online Recharge via (MVA, Website, Bank App) Refund to Bank account

### Sub-Issue

N/A

### Notes

Refund Reason  
  
Request refund for online Recharge (Duplicate Recharge).  Debit Card - Credit Card/Apple Pay/Google Pay  
  
Minimum amount for refund  
  
<100 QAR- refund by giving 100 QAR as primary balance  
>100 QAR- Frontline to raise Refund Ticket with card detail post removing recharge benefits  
Refund SLA  
  
SLA to be informed to customer for refund is 14 business days.  
  
Retail Actions  
  
Agent  
  
Customer to fill the refund form  
Remove recharge benefits (adjustment- non monetary)  
Validate recharge in Open UI .  
Validate if IBAN provided is valid by visiting any free online IBAN checker. Eg:  IBAN Checker: Validate & Check IBAN Number for Errors  
Fill refund excel form based on information shared by customer.  
Agents should request their team leaders to perform the iPoints reversal directly. Click here to view the steps for iPoints Reversal. (Note: Only Managers and Team Leaders are authorized to reverse iPoints and Tier Points.)  
Raise Refund ticket and attach all required documents (refund form -refund excel-Payment screenshot in Open UI).  
For Apple Pay and Google Pay transactions, the last 4 digits of the virtual card number (NOT the actual card number) must be populated in the Refund to Bank Account  Excel sheet – failure to do so results in delayed refunds.  
  
Click here to view the steps to find Virtual Card Number in Apple Pay  
Click here to view the steps to find Virtual Card Number in Google Pay  
Forward refund request & TT number to store manager validation. (*specific email subject)  
IBAN is Mandatory : ask the customer to share IBAN screen form the bank app / or IBAN Certificate with Chat team while being in the store  
Attach email in TT & leave activity  
Store Manager :  
  
Validate details and obtain F band approval  
Attach F band approval & submit Ticket.  
Update Open UI activity.

### Source

Customer

### TT Category

Requests

### Area

Refunds

### Sub-Area

Recharge Refund

### TT Template

Online Recharge Refund to Bank account  
  
Card Type: Credit Card/Debit card  
  
Payment channel- MVA/Website/ Bank App  
  
Recharge Denomination:  
  
Primary Balance Removal Needed: Yes/No  
  
Customer Name in Open UI account  
  
First 4 and Last 4 digits of Customer card  
  
The last 4 digits of the virtual card number (For Apple Pay and Google Pay transactios)  
  
MSISDN for which payment was done  
  
Contact Number  
  
Transaction Date & Time  
  
Transaction Amount  
  
Payment Channel  
  
Bank Name  
  
IBAN Number  
  
Swift Code  
  
   
  
Mandatory documents Attached  
  
   
  
Refund to Bank account Excel to Finance Attached Yes/No:  
  
Payment screen shot in Open UI Attached Yes/No:  
  
IBAN screen shot/Certificate Attached Yes/No:  
  
F band Approval Attached Yes/No:  
  
Scanned copy of physical refund form signed by customer Attached Yes/No:  
  
Recharge benefit removal adjustment history screen shot Attached Yes/No:

---

## Row 316: Refund | Bill payment in Retail POS Refund to Source

### Ticket Type

Refund

### General notes

N/A

### Issue

Bill payment in Retail POS Refund to Source

### Sub-Issue

N/A

### Notes

Refund Scenarios  
  
The customer has requested a refund for a bill payment made via POS in below Scenarios  
  
1.     Stand Alone POS : Credit Card payments less than 5k QAR within 7 days  
  
2.     Integrated POS : Debit card payments upto 90 days - Credit card payments upto 1 year  
  
SLA  
  
From 7 -10 days.  
  
Retail Actions  
  
Agent  
·         Complete customer verification.  
  
·         Validate payment in Open UI under payments tab. Click here to view.  
  
·         Refund form to be filled & signed by customer.  
  
·         Request for WINCASH reversal from store manager.  
  
Store Manager  
·         Validate request.   
  
·         Stand alone POS : Perform Wincash reversal. & POS reversal   
  
·       Integrated POS : Wincash reversal will automatically trigger POS Reversal "POS reversal is not required".  
  
Note of Integrated POS  
  
                                     •Debit Cards: Refunds can be processed within 90 days from the original sale date.  
  
                                     •Credit Card/Apple pay/Google pay: Refunds can be processed within 1 year from the original sale date  
  
Agent  
·         Raise the refund TT for payment reversal attaching wincash reversal receipt.  
  
·         Give authorization code for follow up to the customer  
  
·         Inform customer refund timeline of 7 to 10 working days  
  
Note : Stand alone POS :If transaction is not visible after 7 days in POS . Use transfer to bank account refund process

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Payment Reversal

### TT Template

Issue: Payment Reversal- Retail Bill Payment via POS  
  
MSISDN:  
  
Account Number:  
  
Amount:  
  
Correct Billing Profile:  
  
Date and Time of Payment:  
  
[Mandatory] Primary Requirement  
  
Payment Channel:  
  
Payment Number:  
  
Reason for Reversal [Mandatory]:

---

## Row 317: Refund | Bill Payment In Retail POS Refund to Bank

### Ticket Type

Refund

### General notes

N/A

### Issue

Bill Payment In Retail POS Refund to Bank

### Sub-Issue

N/A

### Notes

Refund Scenarios  
  
1.     Stand Alone POS:  
  
All Credit Card payments >5k QAR and all <5k QAR transactions older than 7 days  
All debit card transactions  
2.     Integrated POS:  
  
Debit card transactions > 90 days  
Credit card transactions>1 year  
SLA  
  
From 7 -10 days.  
  
Retail Actions  
  
Agent:  
  
Complete customer verification.  
Validate payment in Open UI . Click here to view.  
Customer to fill physical refund form and sign it .  
Validate if IBAN provided is valid by visiting any free online IBAN checker. Eg:  IBAN Checker: Validate & Check IBAN Number for Errors   
Fill refund excel form based on information shared by customer.  
Raise Refund ticket and attach all required documents (refund form -refund excel-Payment screenshot in Open UI).  
Forward refund request & TT number to SM validation. (*specific email subject)   
Request for WINCASH reversal from store Manager & attach the reversal receipt in the TT.  
IBAN is Mandatory: ask the customer to share IBAN screen form the bank app / or IBAN Certificate with Chat team while being in the store  
Attach email in TT & leave activity  
Store Manager:  
  
Validate details and obtain F band approval  
Attach F band approval & submit Ticket.  
Update Open UI activity.

### Source

Customer

### TT Category

Complaints

### Area

Payment

### Sub-Area

Duplicate Payments

### TT Template

Online Bill Payment in Retail – Refund to Bank account  
  
Card Type: Credit Card/Debit card  
  
Customer Name in Open UI account  
  
First 4 and Last 4 digits of Customer card  
  
MSISDN for which payment was made  
  
Contact Number  
  
Transaction Date & Amount  
  
Payment Channel  
  
Bank Name  
  
IBAN Number  
  
Swift Code  
  
IBAN screen shot (Mnadatory)  
  
Mnadatory Attachments  
  
Copy of physical Refund form  
 F band approval  
Refund excel to Finance.  
incash Reversal receipt  
Transaction Reversal in open UI  
IBAN screen shot/Certificate

---

## Row 318: Refund | Device return in Retail for devices purchased using Retail POS- Refund to bank

### Ticket Type

Refund

### General notes

N/A

### Issue

Device return in Retail for devices purchased using Retail POS- Refund to bank

### Sub-Issue

N/A

### Notes

Device Return Refunds  
  
Device return using Debit Card or Credit Card for amount greater than 5k QAR  
  
SLA  
  
14 working days  
  
Devices Return Business Rules  
  
Change of mind:  
  
•      Device to be returned without opening package within 7 days.  
  
•      After 7 days not allowed.  
  
Faulty Device  
  
•      Within 7 days: Replace with new device if stock is available  
  
•      Post 7 days: Visit service center  
  
•      Note :  Retail will confirm that the returned device matches the original purchase (IMEI and payment verified in Wincash).   
  
Return Device via WinCash  
  
Click Here to view steps.  
  
Retail Actions  
  
Agent:  
  
Ø  Complete customer verification.   
  
Ø  Customer to fill physical refund form and sign it.  
  
Ø  Validate if IBAN provided is valid by visiting IBAN Checker: Validate & Check IBAN Number for Errors   
  
Ø  Fill refund excel form based on information shared by customer.  
  
Ø  Raise Refund ticket and attach all required documents (refund form -refund excel- WINCASH reversal from).  
  
Ø   Forward refund request & TT number to team lead validation.  
  
Ø  Email subject line of refund:  
Customer Refund Request – MSISDN Number / Account Number/ Customer Name” mentioned correctly in the refund request email.  
  
Ø  Request for WINCASH reversal from Store Manager & attach the reversal receipt the TT.  
  
Ø  Attach email in TT & leave activity  
  
Store Manager:  
  
Ø  Validate details and secure F band approval  
  
Ø  Perform Wincash Reversal   
  
Ø  Attach F band approval & submit Ticket.  
  
Ø  Update Open UI activity.

### Source

Customer

### TT Category

Requests

### Area

Refunds

### Sub-Area

Device Refund - Retail

### TT Template

Device Return in Retail for POS purchase- Refund to bank Account  
  
Card Type: Credit Card/Debit card  
  
Customer Name in Open UI account  
  
First 4 and Last 4 digits of Customer card  
  
MSISDN for which payment was made  
  
Contact Number  
  
Transaction Date & Amount  
  
Payment Channel  
  
Bank Name  
  
IBAN Number  
  
Swift Code

---

## Row 319: Refund | Online Order Refund
Refund only prior to pick up/ delivery

### Ticket Type

Refund

### General notes

N/A

### Issue

Online Order Refund  
Refund only prior to pick up/ delivery

### Sub-Issue

N/A

### Notes

Overview  
  
Refunding the payment for online purchases by crediting it back to the customer’s account. These purchases encompass SIM cards, postpaid plans, devices, and accessories  
  
Types of Refund  
  
·       Cancellation  
  
·       Change of mind (order is not received by the customer)  
  
·       Rejection form Fulfilment (SIM cards)  
  
SLA  
  
10 - 15 Business days  
  
What is the time frame of raising cancellation request?  
  
Anytime before delivery of the device  
  
Can customer cancel the order at the VF store while visit for device pick up?  
  
Yes, it is possible to cancel while collecting the device  
  
What is the cancellation charge for booked device?  
  
No cancellation charges.  
  
Is there any rules for Refund, if a customer receives a damaged device from store and if he want to cancel the order instead of replacement?  
  
Within 7 days the customer can return to a store and based on the condition, if sealed, refund will be processed from stores.  
  
Check the below links for more details.  
  
https://www.vodafone.qa/en/help/online-orders#onlineorders  
  
https://www.vodafone.qa/en/about-us/legal-and-regulatory/terms-and-conditions#othertnc  
  
If a customer is not able to pick up the device within 5 days and the order gets cancelled and the customer wants to place another order, how will that money be adjusted in his next order?  
  
In case device not collected, after 5 working days once the device is back to the warehouse, refund is initiated and it takes 10-15 working days.  
  
If customer is placing new order, it will be a new order and no payment adjustment happens.  
  
Escalation Matrix  
  
If refund exceeded 15 days, you could contact.  
  
·       First level: nathiya.ramakrishnan@vodafone.qa  
  
·       Second level: MUHAMMAD.KHAN02@vodafone.qa  
  
Important Note  
  
Eligibility for Refund  
  
·       Customers who have not received their online order are eligible to proceed with a refund request  
  
Exclusions  
  
·       Recharge cards are not eligible for refunds.  
  
·       Returned devices are only eligible for refunds if they were purchased through a retail store; other channels do not offer refunds for returned devices.

### Source

Customer

### TT Category

Requests

### Area

Refunds

### Sub-Area

Online Refund

### TT Template

Issue: Refund/Order Cancellation Request (Device)  
  
Confirmation Order Number (mandatory):  
  
Full Name:  
  
QID #:  
  
Contact Number:  
  
Amount Paid:   
  
Date of Purchase:  
  
Device Make and Model:  
  
Device Colour:  
  
Device Capacity:  
  
Accessories and Colour:  
  
Last 4 digits of card:  
  
Proof of Payment: Not mandatory   
  
(For calls not needed but for chats -good to have that information)  
  
Comments:

---

## Row 320: Refund | Online Order Refund
Refund only prior to pick up/ delivery

### Ticket Type

Refund

### General notes

N/A

### Issue

Online Order Refund  
Refund only prior to pick up/ delivery

### Sub-Issue

N/A

### Notes

Overview  
  
Refunding the payment for online purchases by crediting it back to the customer’s account. These purchases encompass SIM cards, postpaid plans, devices, and accessories  
  
Types of Refund  
  
·       Cancellation  
  
·       Change of mind (order is not received by the customer)  
  
·       Rejection form Fulfilment (SIM cards)  
  
SLA  
  
10 - 15 Business days  
  
What is the time frame of raising cancellation request?  
  
Anytime before delivery of the device  
  
Can customer cancel the order at the VF store while visit for device pick up?  
  
Yes, it is possible to cancel while collecting the device  
  
What is the cancellation charge for booked device?  
  
No cancellation charges.  
  
Is there any rules for Refund, if a customer receives a damaged device from store and if he want to cancel the order instead of replacement?  
  
Within 7 days the customer can return to a store and based on the condition, if sealed, refund will be processed from stores.  
  
Check the below links for more details.  
  
https://www.vodafone.qa/en/help/online-orders#onlineorders  
  
https://www.vodafone.qa/en/about-us/legal-and-regulatory/terms-and-conditions#othertnc  
  
If a customer is not able to pick up the device within 5 days and the order gets cancelled and the customer wants to place another order, how will that money be adjusted in his next order?  
  
In case device not collected, after 5 working days once the device is back to the warehouse, refund is initiated and it takes 10-15 working days.  
  
If customer is placing new order, it will be a new order and no payment adjustment happens.  
  
Escalation Matrix  
  
If refund exceeded 15 days, you could contact.  
  
·       First level: nathiya.ramakrishnan@vodafone.qa  
  
·       Second level: MUHAMMAD.KHAN02@vodafone.qa  
  
Important Note  
  
Eligibility for Refund  
  
·       Customers who have not received their online order are eligible to proceed with a refund request  
  
Exclusions  
  
·       Recharge cards are not eligible for refunds.  
  
·       Returned devices are only eligible for refunds if they were purchased through a retail store; other channels do not offer refunds for returned devices.

### Source

Customer

### TT Category

Requests

### Area

Refunds

### Sub-Area

Online Refund

### TT Template

Issue:  Refund/Order Cancellation Request (SIM)  
  
Confirmation Order Number (mandatory):  
  
Full Name:  
  
QID #:  
  
Contact Number:  
  
Amount Paid:  
  
Date of Purchase:  
  
SIM #:  
  
Last 4 digits of card:  
  
Proof of Payment: Not mandatory  
  
(For calls not needed but for chats -good to have that information)  
  
Comments:

---

## Row 321: Refund | Device Return in Retail Post Delivery
eShop Hub/Home Delivery

### Ticket Type

Refund

### General notes

N/A

### Issue

Device Return in Retail Post Delivery  
eShop Hub/Home Delivery

### Sub-Issue

N/A

### Notes

Device Return Refunds  
  
eShop Home/Hub Delivery  
  
SLA  
  
14 working days  
  
Devices Return Business Rules  
  
Change of mind:  
  
Device to be returned without opening package within 7 days.  
After 7 days not allowed.  
Faulty Device  
  
Within 7 days: Replace with new device if stock is available  
Post 7 days: Visit service center  
Return Device via WinCash  
  
Click Here to view steps.  
  
Retail Actions  
  
Agent:  
  
Complete customer verification.   
Customer to fill physical refund form and sign it.  
Validate if IBAN provided is valid by visiting IBAN Checker: Validate & Check IBAN Number for Errors   
Fill refund excel form based on information shared by customer.  
Raise Refund ticket and attach all required documents (refund form -refund excel)  
Forward refund request & TT number to team lead validation.  
Email subject line of refund:  
Customer Refund Request – MSISDN Number / Account Number/ Customer Name” mentioned correctly in the refund request email.  
Request for device return in wincash from Store Manager  
Attach email in TT & leave activity  
Store Manager:  
  
Validate details and secure F band approval  
Perform Wincash device return   
(Note: Blind Return is done in wincash)  
  
Attach F band approval & submit Ticket.  
Update Open UI activity.

### Source

Customer

### TT Category

Requests

### Area

Refunds

### Sub-Area

Device Refund - Retail

### TT Template

Device Return in Retail (eShop Hub/Home Delivery) - Refund to bank Account  
  
Card Type: Credit Card/Debit card  
  
Customer Name in Open UI account  
  
First 4 and Last 4 digits of Customer card  
  
MSISDN for which payment was made  
  
Contact Number  
  
Transaction Date & Amount  
  
Payment Channel  
  
Bank Name  
  
IBAN Number  
  
Swift Code  
  
   
  
Mandatory documents Attached  
  
Refund to Bank account Excel to Finance: Yes/No  
  
wincash device return receipt : Yes/No  
  
IBAN screen shot/Certificate : Yes/No  
  
F band Approval          Retail ONLY: Yes/No  
  
Scanned copy of physical refund form signed by customer: Yes/No

---

## Row 322: Refund | Online Bill payment (MVA, Website, Bank App) Refund to Bank account

### Ticket Type

Refund

### General notes

N/A

### Issue

Online Bill payment (MVA, Website, Bank App) Refund to Bank account

### Sub-Issue

N/A

### Notes

Refund Scenarios  
  
Excess payments made via Debit card /Credit Card/Apple Pay/Google Pay / bank Apps.  
  
Minimum amount for refund  
  
The minimum amount for a refund is QR 100.  
Any amount below QR100 will be adjusted in the Customer’s next bill. If refund amount is less than QR 500, check with customer if he is OK with the amount being used as advance payment.  
Refund SLA  
  
SLA to be informed to customer for refund is 14 business days.  
  
Care Teams  
  
For Online Bill payment (MVA, Website, Bank APP) refund requests, please advise the customer to contact Chat team  
Send SMS via Open UI to Customer to make the information mentioned ready before chatting with us . Click here to view SMS details.  
Agents should request their team leaders to perform the iPoints reversal directly. Click here to view the steps for  iPoints Reversal. (Note: Only Managers and Team Leaders are authorized to reverse iPoints and Tier Points)  
Chat Actions  
  
Complete customer verification  
Validate the payment under Payment related tab in Open UI (Click here to view)  
Validate if IBAN provided is valid by visiting IBAN Checker: Validate & Check IBAN Number for Errors   
Attach Customer chat conversation in the refund TT.  
IBAN is Mandatory: ask the customer to share IBAN screen form the bank app / or IBAN certificate.  
For Apple Pay and Google Pay transactions, the last 4 digits of the virtual card number (NOT the actual card number) must be populated in the Refund to Bank Account  Excel sheet – failure to do so results in delayed refunds.  
Click here to view the steps to find Virtual Card Number in Apple Pay  
Click here to view the steps to find Virtual Card Number in Google Pay  
  
Raise Refund ticket & attach all required documents.

### Source

Customer

### TT Category

Requests

### Area

Refunds

### Sub-Area

Payment Refund

### TT Template

Online Bill Payment Refund to Bank account  
  
Card Type: Credit Card/Debit card  
  
Payment channel- MVA/Website/ Bank App  
  
Customer Name in Open UI account  
  
First 4 and Last 4 digits of Customer card  
  
The last 4 digits of the virtual card number (For Apple Pay and Google Pay transactios)  
  
MSISDN for which payment was done  
  
Contact Number  
  
Transaction Date & Amount  
  
Reason for refund:  
  
Payment Channel  
  
Bank Name  
  
IBAN Number  
  
Swift Code  
  
IBAN screen shot (Mandatory)  
  
   
  
Mandatory documents Attached  
  
   
  
Refund to Bank account Excel to Finance: Attached Yes/No:  
  
Payment screen shot in Open UI: Attached Yes/No:  
  
IBAN screen shot/Certificate: Attached Yes/No:  
  
Chat screen shot of bank details & T&C      Attached Yes/No:

---

## Row 323: Refund | Online Recharge via (MVA, Website, Bank App) Refund to Bank account

### Ticket Type

Refund

### General notes

N/A

### Issue

Online Recharge via (MVA, Website, Bank App) Refund to Bank account

### Sub-Issue

N/A

### Notes

Refund Reason  
  
Request refund for online Recharge (Duplicate Recharge).  Debit Card - Credit Card/Apple Pay/Google Pay  
  
Minimum amount for refund  
  
<100 QAR- refund by giving 100 QAR as primary balance  
>100 QAR- Frontline to raise Refund Ticket with card detail post removing recharge benefits  
Refund SLA  
  
SLA to be informed to customer for refund is 14 business days.  
  
Customer Care  
  
Remove recharge benefits (adjustment- nonmonetary)  
For Online Bill payment (MVA, Website, Bank APP) refund requests, please advise the customer to contact Chat team  
Send SMS via Open UI to Customer to make the information mentioned ready before chatting with us . Open UI SMS keyword (Refund Request).  
Agents should request their team leaders to perform the iPoints reversal directly. Click here to view the steps for  iPoints Reversal. (Note: Only Managers and Team Leaders are authorized to reverse iPoints and Tier Points)  
Chat Actions  
  
Complete customer verification  
Validate the payment under Payment related tab in Open UI (Click here to view)  
Validate if IBAN provided is valid by visiting IBAN Checker: Validate & Check IBAN Number for Errors   
For Apple Pay and Google Pay transactions, the last 4 digits of the virtual card number (NOT the actual card number) must be populated in the Refund to Bank Account  Excel sheet – failure to do so results in delayed refunds.  
Click here to view the steps to find Virtual Card Number in Apple Pay  
Click here to view the steps to find Virtual Card Number in Google Pay  
Attach Customer chat conversation in the refund TT.  
IBAN is Mandatory: ask the customer to share IBAN screen form the bank app / or IBAN certificate.  
Raise Refund ticket & attach all required documents.

### Source

Customer

### TT Category

Requests

### Area

Refunds

### Sub-Area

Recharge Refund

### TT Template

Online Recharge Refund to Bank account  
  
Card Type: Credit Card/Debit card  
  
Payment channel- MVA/Website/ Bank App  
  
Recharge Denomination:  
  
Primary Balance Removal Needed: Yes/No  
  
Customer Name in Open UI account  
  
First 4 and Last 4 digits of Customer card  
  
The last 4 digits of the virtual card number (For Apple Pay and Google Pay transactios)  
  
MSISDN for which payment was made  
  
Contact Number  
  
Transaction Date & Time  
  
Transaction Amount  
  
Payment Channel  
  
Bank Name  
  
IBAN Number  
  
Swift Code  
  
   
  
Mandatory documents Attached  
  
   
  
Refund to Bank account Excel to Finance Attached Yes/No:  
  
Payment screen shot in Open UI Attached Yes/No:  
  
IBAN screen shot/Certificate Attached Yes/No:  
  
Chat screen shot of bank details & T&C Attached Yes/No:  
  
Recharge benefit removal adjustment history screen shot Attached Yes/No:

---

## Row 324: Requests | Short Code deactivation request

### Ticket Type

Requests

### General notes

N/A

### Issue

Short Code deactivation request

### Sub-Issue

N/A

### Notes

N/A

### Source

System

### TT Category

Request

### Area

Account Manager

### Sub-Area

Other

### TT Template

Request: Short code Deactivation Request  
  
MSISDN:  
  
Short code:

---

## Row 325: Requests | Campaign SMS language Change

### Ticket Type

Requests

### General notes

N/A

### Issue

Campaign SMS language Change

### Sub-Issue

N/A

### Notes

N/A

### Source

System

### TT Category

Request

### Area

Account Manager

### Sub-Area

Language Change

### TT Template

Request: Campaign Language Change  
  
MSISDN:  
  
Current Language:  
  
Requested Language:

---

## Row 326: Requests | RMS Card Reservation

### Ticket Type

Requests

### General notes

N/A

### Issue

RMS Card Reservation

### Sub-Issue

N/A

### Notes

N/A

### Source

Customer

### TT Category

Request

### Area

Billing request

### Sub-Area

Billing request

### TT Template

Request: RMS Card Reservation  
  
MSISDN:  
  
Card Serial:  
  
PIN number (Mandatory):  
  
Comments:

---

## Row 327: Requests | Number reservation/ Recycling request

### Ticket Type

Requests

### General notes

N/A

### Issue

Number reservation/ Recycling request

### Sub-Issue

N/A

### Notes

N/A

### Source

System

### TT Category

Requests

### Area

Account Manager

### Sub-Area

Number Recycling

### TT Template

Request: Number Reservation/Recycling Request  
  
MSISDN:  
  
Account #:    
  
QID:  
  
Customer Name:

---

## Row 328: Requests | Surepay adjustment request

### Ticket Type

Requests

### General notes

N/A

### Issue

Surepay adjustment request

### Sub-Issue

N/A

### Notes

N/A

### Source

System

### TT Category

Request

### Area

Billing Request

### Sub-Area

Surepay Adjustment

### TT Template

Surepay Request: Remove Add-on Credit (Customer Mistake)  
  
Product Name to be removed:  
  
Date Product Added  
  
MSISDN:  
  
Value:  
  
Validity:  
  
TL Approval (Y/N):  
  
TL Name:  
  
Channel of Activation (Mandatory):  
  
Adjustment should be made by frontline/ team leader by following the business rules of adjustment  
  
Reason for Removal (Mandatory):

---

## Row 329: Requests | SMS Campaign Opt-Out

### Ticket Type

Requests

### General notes

N/A

### Issue

SMS Campaign Opt-Out

### Sub-Issue

N/A

### Notes

N/A

### Source

System

### TT Category

Request

### Area

Account Management

### Sub-Area

SMS Notification

### TT Template

Request: Campaign SMS Opt-Out  
  
MSISDN:  
  
Comments:

---

## Row 330: Requests | Ticket escalations and follow up

### Ticket Type

Requests

### General notes

N/A

### Issue

Ticket escalations and follow up

### Sub-Issue

N/A

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 331: Requests | Bill Payment receipt request

### Ticket Type

Requests

### General notes

N/A

### Issue

Bill Payment receipt request

### Sub-Issue

N/A

### Notes

N/A

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 332: Retention Request

### Ticket Type

Retention Request

### General notes

If Expatriate customer, would like to migrate to prepaid or disconnect the services or downgrade postpaid plan , raise below TT and inform the customer the concern team will contact them within 72 hours.  
If Qatari customer, first try to retain the customer, if not, add the ‘Postpaid to Prepaid Migration Fee’ add-on and submit the order (view Migration fees Open UI). Finally, raise below TT and agent must close the TT.

### Issue

N/A

### Sub-Issue

N/A

### Notes

Important Note:   
Upon creating the ticket under the MSISDN tab, select the number which the customer requires to be disconnected or migrated or retention.  
  
Select the language (Arabic OR English OR HINDI) as per customer preference or nationality.  
  
Ensure the Target Date field is completed for every retention ticket raised. The selected date and time must reflect the customer's preferred availability for a callback.  
For Discount renewal don’t raise retention TT unless customer is not happy with discount expiry and request for disconnect, migration to prepaid or port out.  
  
General Guidelines:  
Retention desk toll free number is 40051126  
Care Teams to stop call transfers to the retention team. Customers to contact the retention team through the 111 IVR or the retention direct number and follow the IVR flow  
For all escalations, first point of escalation will be channel TT, if no channel TT then the email will be ignored.  
The SLA for Retention TT is 72 hours and Channel TT is 48 hours (expectation to pre-billing and bill days, when the channel TT TAT might extend to 48hours)

### Source

Customer

### TT Category

Requests

### Area

Account Management

### Sub-Area

Plan Downgrade or Migration to Prepay or Disconnection or Retention

### TT Template

TT Description: Retention TT  
  
Comments:  
  
Store Name: XXXX  
  
Store Code:  
  
MSISDN :  
  
Nationality:  
  
Request:  
  
Reason:  
  
Alternative contact: Please make sure that an alternate contact number is mentioned in trouble ticket especially for Data Plan customers.  
  
Preferred Time for Callback (MANDATORY)

---

## Row 333: Roaming | Roaming Failure | Roaming Service Interruption

### Ticket Type

Roaming

### General notes

N/A

### Issue

Roaming Failure

### Sub-Issue

Roaming Service Interruption

### Notes

Notes  
System Checks:  
   
   
Outage Check: Check any communicated outages.  
Barring Check:  Admin Bar /Roaming bar/OG bar (Click here for more details) and number status [Active, inactive, suspended] in Open UI.  
Balance Check: Check if customer has enough balance to receive calls.  
Bill Limit Check: Check if customer has enough Bill limit to receive calls.  
Verify the Roaming destination is included in the Roaming pack ,Bill Manager and Global Data   
   
  
*If there are no barring on the account and the customer has enough credits, proceed to Probing.Probing Questions:  
Location of the customer (Country, City, and Network Operator).  
 Error message or announcement received.  
 Phone manufacturer / model is being used (samsung, I Phone, Nokia]  
Network operator that is detected?  
Can the customer see the desired network available in the Live Network Operators list  
If Yes, go to next step  
 If not,  suggest  the available network in respective country and verify functionality (Click here for details)  
Date and time of the last failed attempt.Notes  
Please ask the customer to provide a second number to call in order to go through below Troubleshooting Steps  
   
  
• Airplane Mode:   
  
Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
  
• Change the network (IOS - Android)  
  
1. IOS (Click here for details)  
  
2. Android (Click here for details)  
  
3. Preferred Network (Click here for details)  
  
• Try SIM Card in another handset   
  
   
  
1. If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  
   
  
2. If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket  
  
   
  
   
   
  
   
  
   
   
  
• Choose correct SIM (IOS - Android)  
   
  
   
1. IOS (Click here for details)  
   
2. Android (Click here for details)  
  
• Change Network Mode (4G/5G)   
  
1. IOS (Click here for details).  
  
2. Android (Click here for details).  
  
• Reset Network Settings (IOS - Android)  
  
1. IOS (Click here for details)  
  
2. Android (Click here for details)

### Source

Customer

### TT Category

Complaint

### Area

Roaming

### Sub-Area

Roaming Service Failure

### TT Template

Issue: Roaming Registration Failure   
  
MSISDN:  
  
BILL LIMIT (For postpaid plans):  
  
Current Balance:  
  
Mobile Type:  
  
Manufacturer and Model:  
  
Country:  
  
City:  
  
Roaming Network Operator Name:  
  
Error Message:  
  
Network Signal Presence/Strength:  
  
Did the customer try to change Network Operator (manual to automatic):  
  
Did the customer try to manually latch to the Network (preferred Network): Yes or No  
  
Did the customer try to manually switch between 4G/5G:  
  
Latest Timestamp of the failed attempt (MANDATORY):  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Preferred Time for Callback:  
  
Alternate Number:   
  
Comments (MANDATORY):

---

## Row 334: Roaming | Roaming Failure | Roaming Registration Problem

### Ticket Type

Roaming

### General notes

N/A

### Issue

Roaming Failure

### Sub-Issue

Roaming Registration Problem

### Notes

Notes  
System Checks:  
   
   
Outage Check: Check any communicated outages.  
Barring Check:  Admin Bar /Roaming bar/OG bar (Click here for more details) and number status [Active, inactive, suspended] in Open UI.  
Balance Check: Check if customer has enough balance to receive calls.  
Bill Limit Check: Check if customer has enough Bill limit to receive calls.  
Verify the Roaming destination is included in the Roaming pack ,Bill Manager and Global Data   
   
  
*If there are no barring on the account and the customer has enough credits, proceed to Probing.Probing Questions:  
Location of the customer (Country, City, and Network Operator).  
 Error message or announcement received.  
 Phone manufacturer / model is being used (samsung, I Phone, Nokia]  
Network operator that is detected?  
Can the customer see the desired network available in the Live Network Operators list  
If Yes, go to next step  
 If not,  suggest  the available network in respective country and verify functionality (Click here for details)  
Date and time of the last failed attempt.Notes  
Please ask the customer to provide a second number to call in order to go through below Troubleshooting Steps  
   
  
• Airplane Mode:   
  
Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
  
• Change the network (IOS - Android)  
  
1. IOS (Click here for details)  
  
2. Android (Click here for details)  
  
3. Preferred Network (Click here for details)  
  
• Try SIM Card in another handset   
  
   
  
1. If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  
   
  
2. If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket  
  
   
  
   
   
  
   
  
   
   
  
• Choose correct SIM (IOS - Android)  
   
  
   
1. IOS (Click here for details)  
   
2. Android (Click here for details)  
  
• Change Network Mode (4G/5G)   
  
1. IOS (Click here for details).  
  
2. Android (Click here for details).  
  
• Reset Network Settings (IOS - Android)  
  
1. IOS (Click here for details)  
  
2. Android (Click here for details)

### Source

Customer

### TT Category

Complaint

### Area

Roaming

### Sub-Area

Roaming Service Failure

### TT Template

Issue: Roaming Registration Failure   
  
MSISDN:  
  
BILL LIMIT (For postpaid plans):  
  
Current Balance:  
  
Mobile Type:  
  
Manufacturer and Model:  
  
Country:  
  
City:  
  
Roaming Network Operator Name:  
  
Error Message:  
  
Network Signal Presence/Strength:  
  
Did the customer try to change Network Operator (manual to automatic):  
  
Did the customer try to manually latch to the Network (preferred Network): Yes or No  
  
Did the customer try to manually switch between 4G/5G:  
  
Latest Timestamp of the failed attempt (MANDATORY):  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Preferred Time for Callback:  
  
Alternate Number:   
  
Comments (MANDATORY):

---

## Row 335: Roaming | Calls | Cannot make calls while roaming.

### Ticket Type

Roaming

### General notes

N/A

### Issue

Calls

### Sub-Issue

Cannot make calls while roaming.

### Notes

Notes  
System Checks:  
   
Outage Check: Check any communicated outages.  
Barring Check:  Admin Bar /Roaming bar/OG bar (Click here for more details) and number status [Active, inactive, suspended] in Open UI.  
Balance Check: Check if customer has enough balance to make calls.  
Bill Limit Check: Check if customer has enough Bill limit to make calls.  
*If there are no barring on the account and the customer has enough credits, proceed to ProbingProbing Question  
  
1. SIM Card Check  
  
Check if the customer using correct SIM (IOS - Android)  
Ask if the SIM Card is properly inserted in the handset (suggest removing and re-insert).   
2. Preferred Network?   
  
Check on the Vodafone website and advise the customer the preferred Network to be connected to. Go to https://www.vodafone.qa/en/services/roaming to check the preferred Network  
  
3. Location Update Details  
  
Update Location from the Handset  
Did it ever work before in this country  
When was the last time it worked?  
Is it happening only in one location or in all locations?  
4. Second Party number  
  
Unable to make calls to any number or to specific numbers. If specific numbers, check that number.  
For all numbers, follow the Troubleshooting Steps   
Check dialed format (+974 or 00 etc]  
 5. Caller ID Settings (CLIR Check)  
  
Ask the customer if they changed their settings for "Show My Caller ID"   
For Android users: Ask the customer to select "Always Show Number or Network Default".  
  
For IOS users: Ask the customer to re-enable their Caller Identity if they have disabled it.

### Source

Customer

### TT Category

Complaint

### Area

Roaming

### Sub-Area

Calls

### TT Template

Issue: Cannot Make Roaming Calls   
  
MSISDN:  
  
BILL LIMIT (For postpaid plans):  
  
Current Balance:  
  
Mobile Type:  
  
Manufacturer and Model:  
  
Country :  
  
City:  
  
Roaming Network Operator:  
  
Exact Error message:  
  
Is the customer unable to make calls to a specific number or all numbers?  
  
Dialed Number and exact dialed format (00 or + or…) (Mandatory at least 1 sample)  
  
Latest Timestamp of the Call failed (MANDATORY) :  
  
Did the customer try to change Network Operator (manual to automatic)  
  
Did the customer try to manually latch to the Network (preferred Network): Yes or No  
  
Did the customer try to manually switch between 4G/5G:  
  
Is the Caller Line set as “Show my Caller ID”? Yes or No:  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Preferred Time for Callback:  
  
Alternate Number:   
  
Comments (MANDATORY):

---

## Row 336: Roaming | Calls | Cannot receive calls while roaming.

### Ticket Type

Roaming

### General notes

N/A

### Issue

Calls

### Sub-Issue

Cannot receive calls while roaming.

### Notes

Notes  
System Checks:  
   
Outage Check: Check any communicated outages.  
Barring Check:  Admin Bar /Roaming bar/OG bar (Click here for more details) and number status [Active, inactive, suspended] in Open UI.  
Balance Check: Check if customer has enough balance to make calls.  
Bill Limit Check: Check if customer has enough Bill limit to make calls.  
*If there are no barring on the account and the customer has enough credits, proceed to ProbingProbing Question  
  
1. SIM Card Check  
  
Check if the customer using correct SIM (IOS - Android)  
Ask if the SIM Card is properly inserted in the handset (suggest removing and re-insert).   
2. Preferred Network?   
  
Check on the Vodafone website and advise the customer the preferred Network to be connected to. Go to https://www.vodafone.qa/en/services/roaming to check the preferred Network  
  
3. Location Update Details  
  
Update Location from the Handset  
Did it ever work before in this country  
When was the last time it worked?  
Is it happening only in one location or in all locations?  
4. Second Party number  
  
Unable to make calls to any number or to specific numbers. If specific numbers, check that number.  
For all numbers, follow the Troubleshooting Steps   
Check dialed format (+974 or 00 etc]  
 5. Caller ID Settings (CLIR Check)  
  
Ask the customer if they changed their settings for "Show My Caller ID"   
For Android users: Ask the customer to select "Always Show Number or Network Default".  
  
For IOS users: Ask the customer to re-enable their Caller Identity if they have disabled it.

### Source

Customer

### TT Category

Complaint

### Area

Roaming

### Sub-Area

Calls

### TT Template

Issue: Cannot receive Calls while roaming   
  
MSISDN:  
  
BILL LIMIT (For postpaid plans):  
  
Current Balance:  
  
Mobile Type:  
  
Manufacturer and Model:  
  
Country :  
  
City:  
  
Roaming Network Operator:  
  
Exact Error message:  
  
Is the customer unable to receive calls from any number or from specific numbers?  
  
B_Party Numbers – numbers that dialed the customer ((Mandatory at least 1 sample):  
  
Latest Timestamp of the Call failed (MANDATORY) :  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Preferred Time for Callback :

---

## Row 337: Roaming | Data

### Ticket Type

Roaming

### General notes

N/A

### Issue

Data

### Sub-Issue

N/A

### Notes

Notes  
Mandatory System Checks  
  
•  Check any communicated outages.  
  
• Check admin bar /collection bar /roaming bar (Click here for more details) and number status [Active, inactive, suspended] in Open UI), if yes proceed to Barring  
Notes  
Probing  
  
1.      Does the customer have any network signal  
  
a.      If no network, go to Roaming Registration Problem  
  
b.       If network is there, proceed to next step  
  
2.    What is the location of the customer (Country, City, and Network Operator)  
  
3.     What is the error message or announcement received /issue (Calls –Data – registration failed )?  
  
4.    What Phone manufacturer / model is being used?  
  
5.    Which Operator customer is trying to register in Roaming network.  
  
6.    What is the network operator that is detected?  
  
7.    Can the customer see the Preferred Network in the Operators list (check list from Website)? If not, Customer Care should suggest to the customer the available network in respective country and verify functionality  
  
8.     What is the date and time of the last failed attempt? (at least date should be provided)  
  
If Nothing from above, go to Troubleshooting steps  
• Check for sufficient balance {Plan benefits –Bill limit or Roaming packs} if there are not enough benefits proceed to Insufficient balance.  
  
• Verify the Roaming destination is included in the Roaming countries  
  
• If nothing from above, proceed to ProbingNotes  
Please ask the customer to provide a second number to call in order to go through below Troubleshooting Steps  
  
• Data Roaming is on   
  
• Disabled VPN   
  
• Switch off Wi-fi   
  
• Airplane Mode:   
  
Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
  
• Change the network (IOS - Android)  
  
1. IOS (Click here for details)  
  
2. Android (Click here for details)  
  
3. Preferred Network (Click here for details)  
  
• Try SIM Card in another handset   
  
1. If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  
2. If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket  
  
• Choose correct SIM (IOS - Android)  
  
1. IOS (Click here for details)  
  
2. Android (Click here for details)  
  
• Change Network Mode (4G/5G)   
  
1. IOS (Click here for details).  
  
2. Android (Click here for details).  
  
• Reset Network Settings (IOS - Android)  
  
1. IOS (Click here for details)  
  
2. Android (Click here for details)

### Source

Customer

### TT Category

Complaint

### Area

Roaming

### Sub-Area

Data

### TT Template

Issue: Unable to use Data while roaming/slow data while roaming.  
  
MSISDN:  
  
Plan:  
  
Bill limit (for postpaid plans):  
  
Add-Ons:  
  
Current Balance:  
  
SIM Serial:  
  
Country:  
  
City:  
  
Roaming Network Operator:  
  
Date/Time of last failed attempt:  
  
Network Signal Presence/Strength:  
  
Radio Access Type / network (4G,5G)  
  
Phone Model:  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Alternate Contact Number:  
  
Did the customer try to manually latch to the Network (preferred Network): Yes or No  
  
Did the customer try to manually switch between 4G/5G:  
  
Did the customer try to manually select 4G/5G type network, and both are failing (i.e. is it a global issue or only one type of network not working)?  
  
Is the customer having any other problems with calls/sms/mms?  
  
For Slow Data while Roaming below details are Mandatory:  
  
GPS Coordinates(Mandatory):  
  
Speed Test Result(Mandatory):  
  
Comments (MANDATORY)::

---

## Row 338: Roaming | SMS | Cannot Receive SMS While Roaming

### Ticket Type

Roaming

### General notes

N/A

### Issue

SMS

### Sub-Issue

Cannot Receive SMS While Roaming

### Notes

Notes  
System Checks:  
Outage Check: Check any communicated outages.  
Check number status [Active, inactive, suspended] in Open UI.Probing Questions  
Check  network signal  
 If no network ,go to Registration Problem Troubleshooting,Click Here.  
If network is there,  proceed to next step  
Network operator that is detected.  
Can the customer see the desired network available in the Live Network Operators list.  
If network available, Proceed to next step.  
If network not available, inform available network in respective country and verify functionality. Click Here.  
Check Message center Number :  +97477922222  
Unable to receive SMS  from  any number or from specific number.  
If specific numbers, check that number .  
For all numbers, follow the below steps  
Date and time of last failed attempt that was made .  
Error message.otes  
Please ask the customer to provide a second number to call in order to go through below Troubleshooting Steps  
   
  
• Airplane Mode:   
  
Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
  
• Change the network (IOS - Android)  
  
1. IOS (Click here for details)  
  
2. Android (Click here for details)  
  
3. Preferred Network (Click here for details)  
  
• Try SIM Card in another handset   
  
   
  
1. If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  
   
  
2. If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket  
  
   
  
   
   
  
   
  
   
  
   
• Choose correct SIM (IOS - Android)  
   
  
   
1. IOS (Click here for details)  
   
   
2. Android (Click here for details)  
  
• Change Network Mode (4G/5G)   
  
1. IOS (Click here for details).  
  
2. Android (Click here for details).  
  
• Reset Network Settings (IOS - Android)  
  
1. IOS (Click here for details)  
  
2. Android (Click here for details)

### Source

Customer

### TT Category

Complaint

### Area

Roaming

### Sub-Area

SMS

### TT Template

Issue: Cannot receive SMS while roaming  
  
MSISDN:  
  
BILL LIMIT (For postpaid plans):  
  
Current Balance:  
  
Mobile Type:  
  
Manufacturer and Model:  
  
Is the customer unable to receive SMS from a Specific number or all numbers?:  
  
Country:  
  
City:  
  
Roaming Network Operator Name:  
  
Error Message:  
  
Network Signal Presence/Strength:  
  
Sample Numbers suppose to receive from? (provide samples) MANDATORY :  
  
Latest Timestamp of the failed SMS (MANDATORY) :  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Preferred Time for Callback :  
  
Alternate Number:  
  
Comments (MANDATORY):

---

## Row 339: Roaming | SMS | Cannot Send SMS While Roaming

### Ticket Type

Roaming

### General notes

N/A

### Issue

SMS

### Sub-Issue

Cannot Send SMS While Roaming

### Notes

Notes  
System Checks:  
Outage Check: Check any communicated outages.  
Check number status [Active, inactive, suspended] in Open UI.Probing Questions  
Check  network signal  
 If no network ,go to Registration Problem Troubleshooting,Click Here.  
If network is there,  proceed to next step  
Network operator that is detected.  
Can the customer see the desired network available in the Live Network Operators list.  
If network available, Proceed to next step.  
If network not available, inform available network in respective country and verify functionality. Click Here.  
Check Message center Number :  +97477922222  
Unable to receive SMS  from  any number or from specific number.  
If specific numbers, check that number .  
For all numbers, follow the below steps  
Date and time of last failed attempt that was made .  
Error message.otes  
Please ask the customer to provide a second number to call in order to go through below Troubleshooting Steps  
   
  
• Airplane Mode:   
  
Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
  
• Change the network (IOS - Android)  
  
1. IOS (Click here for details)  
  
2. Android (Click here for details)  
  
3. Preferred Network (Click here for details)  
  
• Try SIM Card in another handset   
  
   
  
1. If customer is able to use or get a better signal on other devices, the issue is possibly due to a device error-check with the device manufacturer  
  
   
  
2. If customer is not able to use the get a better signal after moving the SIM Card in another handset, please raise a ticket  
  
   
  
   
   
  
   
  
   
  
   
• Choose correct SIM (IOS - Android)  
   
  
   
1. IOS (Click here for details)  
   
   
2. Android (Click here for details)  
  
• Change Network Mode (4G/5G)   
  
1. IOS (Click here for details).  
  
2. Android (Click here for details).  
  
• Reset Network Settings (IOS - Android)  
  
1. IOS (Click here for details)  
  
2. Android (Click here for details)

### Source

Customer

### TT Category

Complaint

### Area

Roaming

### Sub-Area

SMS

### TT Template

Issue: Cannot send SMS while roaming   
  
MSISDN:  
  
BILL LIMIT (For postpaid plans):  
  
Current Balance:  
  
Mobile Type:  
  
Manufacturer and Model:  
  
Is the customer able to use other services while roaming ie. calls/data/etc?  
  
Is the customer unable to send SMS to a Specific number or all numbers?:  
  
Country:  
  
City:  
  
Roaming Network Operator Name:  
  
Error Message:  
  
Network Signal Presence/Strength:  
  
Latest Timestamp of the failed SMS (MANDATORY) :  
  
Sample Numbers (provide at least 1 number) MANDATORY :  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Preferred Time for Callback :  
  
Alternate Number:  
  
Comments (MANDATORY):

---

## Row 340: Roaming Call+ | Call+ Option Not Displayed in MVA

### Ticket Type

Roaming Call+

### General notes

N/A

### Issue

Call+ Option Not Displayed in MVA

### Sub-Issue

N/A

### Notes

System Validation:  
  
• MSISDN is Active  
  
• SIM State is not Barred  
  
• Installed Assets are Synced         Properly in ODS Assets  
  
• Plan is eligible for App Call Service  
  
• Note: If ODS Assets are not synced then proceed directly to raise TT  
  
Probing/Troubleshooting:  
  
1. Is customer logged in with Correct MSISDN  
  
2. What details are not visible  
  
3. What Steps customer followed or in which Page Customer is trying to see App Call.  
  
4. What’s the Error Customer is Receiving  
  
5. On Which Exact Page or Step customer is getting Error  
  
6. Customer should be connected to Mobile data or Wi-Fi.  
  
8. VPN should be turned off.  
  
9. For iPhone; Ensure to guide customers to turn off Private Relay  
  
10. MVA app should be updated in the Version.  
  
11. Clear cache and cookies from app information (For android: Click on App information\\ For IOS: Setting - General Setting -App -App information)"  
  
12. Uninstall & Re-Install the App

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Issue: Call+ – VF App Unable to View App Call Option/Details  
  
MSISDN:  
  
Email ID (If logged in with Email ID):  
  
Plan:  
  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs)  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)What details are not visible:  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
Last time it worked properly (Date):  
  
Alternate contact number:  
  
Preferred Time for Callback (MANDATORY):

---

## Row 341: Roaming Call+ | Issue Subscribing to or Activating Call+ Service in MVA | a) If Plan is eligible with existing Minutes, then customer will get the option to Directly Make Call+s

### Ticket Type

Roaming Call+

### General notes

N/A

### Issue

Issue Subscribing to or Activating Call+ Service in MVA

### Sub-Issue

a) If Plan is eligible with existing Minutes, then customer will get the option to Directly Make Call+s

### Notes

System Validation:  
  
• MSISDN is Active  
  
• SIM State is not Barred  
  
• Installed Assets are Synced Properly in ODS Assets  
  
• Plan is eligible for Call+ Service  
  
• Note: If ODS Assets are not synced then proceed directly to raise TT  
  
Probing/Troubleshooting:  
  
1. Is customer logged in with Correct MSISDN  
  
2. Which pack/add-on customer is unable to Subscribe  
  
3. What Steps customer followed or in which Page Customer is trying to subscribe to Call+ Add-on.  
  
4. What’s the Error Customer is Receiving  
  
5. On Which Exact Page or Step customer is getting Error  
  
6. Customer should be connected to Mobile data or Wi-Fi.  
  
8. VPN should be turned off.  
  
9. For iPhone; Ensure to guide customers to turn off Private Relay  
  
10. MVA app should be updated in the Version.  
  
11. Clear cache and cookies from app information (For android: Click on App information\\ For IOS: Setting - General Setting -App -App information)"  
  
12. Uninstall & Re-Install the App

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Issue: Call+ – VF App Unable to subscribe Call+s Add-on  
  
MSISDN:  
  
Email ID (If logged in with Email ID):  
  
Plan:  
  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs)  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
Add-on Name/Amount:  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
Last time it worked properly (Date):  
  
Alternate contact number:  
  
Preferred Time for Callback (MANDATORY):

---

## Row 342: Roaming Call+ | Issue Subscribing to or Activating Call+ Service in MVA | b) If Plan is eligible with no existing minutes, then customers must Purchase the Call+ Add-on which includes Call+ Minutes

### Ticket Type

Roaming Call+

### General notes

N/A

### Issue

Issue Subscribing to or Activating Call+ Service in MVA

### Sub-Issue

b) If Plan is eligible with no existing minutes, then customers must Purchase the Call+ Add-on which includes Call+ Minutes

### Notes

System Validation:  
  
• MSISDN is Active  
  
• SIM State is not Barred  
  
• Installed Assets are Synced Properly in ODS Assets  
  
• Plan is eligible for Call+ Service  
  
• Note: If ODS Assets are not synced then proceed directly to raise TT  
  
Probing/Troubleshooting:  
  
1. Is customer logged in with Correct MSISDN  
  
2. Which pack/add-on customer is unable to Subscribe  
  
3. What Steps customer followed or in which Page Customer is trying to subscribe to Call+ Add-on.  
  
4. What’s the Error Customer is Receiving  
  
5. On Which Exact Page or Step customer is getting Error  
  
6. Customer should be connected to Mobile data or Wi-Fi.  
  
8. VPN should be turned off.  
  
9. For iPhone; Ensure to guide customers to turn off Private Relay  
  
10. MVA app should be updated in the Version.  
  
11. Clear cache and cookies from app information (For android: Click on App information\\ For IOS: Setting - General Setting -App -App information)"  
  
12. Uninstall & Re-Install the App

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Issue: Call+ – VF App Unable to subscribe Call+s Add-on  
  
MSISDN:  
  
Email ID (If logged in with Email ID):  
  
Plan:  
  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs)  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
Add-on Name/Amount:  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
Last time it worked properly (Date):  
  
Alternate contact number:  
  
Preferred Time for Callback (MANDATORY):

---

## Row 343: Roaming Call+ | Contact Page Fails to Load within the My Vodafone App Journey

### Ticket Type

Roaming Call+

### General notes

N/A

### Issue

Contact Page Fails to Load within the My Vodafone App Journey

### Sub-Issue

N/A

### Notes

System Validation:  
  
• MSISDN is Active  
  
• SIM State is not Barred  
  
• Installed Assets are Synced Properly in ODS Assets  
  
• Plan is eligible for Call+  Service  
  
Probing/Troubleshooting:  
  
1. Is customer logged in with Correct MSISDN  
  
2. Did customer shared Contacts Permission for My Vodafone App. (Verify if App Level Permissions for accessing contacts is done)  
  
3. What Steps customer followed or in which Page Customer is getting an error.  
  
4. What’s the Error Customer is Receiving  
  
5. Customer should be connected to Mobile data or Wi-Fi.  
  
6. VPN should be turned off.  
  
7. For iPhone; Ensure to guide customers to turn off Private Relay  
  
8. MVA app should be updated Version.  
  
9. Clear cache and cookies from app information (For android: Click on App information\\ For IOS: Setting - General Setting -App -App information)"  
  
10. Uninstall & Re-Install the App

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Issue: Call+ – VF App Contact Page Fails to Load  
  
MSISDN:  
  
Email ID (If logged in with Email ID):  
  
Plan:  
  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs)  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
Contacts Permission Given for App (Yes/No):  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
Last time it worked properly (Date):  
  
Alternate contact number:  
  
Preferred Time for Callback (MANDATORY):  
  
Comments:

---

## Row 344: Roaming Call+ | Call+ Failures (Unable to Make Call)

### Ticket Type

Roaming Call+

### General notes

N/A

### Issue

Call+ Failures (Unable to Make Call)

### Sub-Issue

N/A

### Notes

System Validation:  
  
• MSISDN is Active  
  
• SIM State is not Barred  
  
• Installed Assets are Synced Properly in ODS Assets  
  
• Plan is eligible for Call+ Service  
  
• Outage Check: Check any communicated outages for My Vodafone App.  
  
• Barring Check: Admin Bar /Roaming bar/OG bar and number status [Active] in Open UI.  
  
• Balance Check: Check if customer has Roaming Call+ benefits to make calls  
  
• Bill Limit Check: Check if customer has enough Bill limit to make calls as OOB.  
  
• *If there are no barring on the account and the customer has enough credits, proceed to Probing"  
  
Probing:  
  
1. SIM Card Check - Check if the customer logged in to My Vodafone App with Correct Number  
  
2. Data Connectivity? Check with customer if he is successfully connected to Mobile/Wi-Fi Data to use My Vodafone app to make Call+s.  
  
Note: In case on no data connectivity the customer will not be able to use the Call+s.  
  
3. App Update - Update the My Vodafone to the latest Version  
  
Did it ever work before in this country  
  
When was the last time it worked?  
  
Is it happening only in one location or in all locations?  
  
4. Second Party number  
  
Unable to make calls to any number or to specific numbers. If specific numbers, check that number.  
  
For all numbers, follow the Troubleshooting Steps  
  
Check dialed format (+974 or 00 etc.]  
  
5. Is customer facing issue with Call+ or Normal Calls (If Normal Calls then kindly follow the Normal BAU ticket Process - Not to Proceed with Call+s Ticket Journey)  
  
   
  
Troubleshooting:  
  
1. Which Journey customer followed to make Call+  
  
2. On Which Exact Page or Step customer is getting Error  
  
3. What’s the Error Customer is Receiving  
  
4. Customer should be connected to Mobile data or Wi-Fi.  
  
5. Do Speed Test to check the Network/Data Connectivity.  
  
6. VPN should be turned off.  
  
7. MVA app should be updated Version.  
  
8. Clear cache and cookies from app information (For android: Click on App information\\ For IOS: Setting - General Setting -App -App information)"  
  
9. Uninstall & Re-Install the App

### Source

Customer

### TT Category

Complaints

### Area

Roaming

### Sub-Area

Calls

### TT Template

Issue: Call+ - Unable to Make Roaming Calls  
  
MSISDN:  
  
BILL LIMIT:  
  
Current Balance (Call+ Minutes):  
  
Mobile Type:  
  
Manufacturer and Model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(MANDATORY) Speed Test Result:  
  
Roaming Country:  
  
Roaming City:  
  
Roaming Network Operator:  
  
Connected to Mobile Data or Wi-Fi:  
  
(MANDATORY)How customer is trying to make Calls (Journey & Steps followed to mentioned Clearly):  
  
Exact Error message (MANDATORY):  
  
Latest Timestamp of the Call failed (MANDATORY- within 4-8 hours):  
  
B Party Number:  
  
Local, International or Both:  
  
Is the customer unable to make calls to a specific number or all numbers?  
  
Dialed Number and exact dialed format (00 or + or…) (Mandatory at least 1 sample)  
  
Last time it worked properly (Date):  
  
Preferred Time for Callback:  
  
Alternate Number:  
  
Comments (MANDATORY):

---

## Row 345: Roaming Call+ | Voice Quality/Dropped Calls Issue for Call+

### Ticket Type

Roaming Call+

### General notes

N/A

### Issue

Voice Quality/Dropped Calls Issue for Call+

### Sub-Issue

N/A

### Notes

System Validation:  
  
• MSISDN is Active  
  
• SIM State is not Barred  
  
• Installed Assets are Synced Properly in ODS Assets  
  
• Plan is eligible for Call+ Service  
  
• Outage Check: Check any communicated outages for My Vodafone App.  
  
• Barring Check: Admin Bar /Roaming bar/OG bar and number status [Active] in Open UI.  
  
• Balance Check: Check if customer has Roaming Call+ benefits to make calls  
  
• Bill Limit Check: Check if customer has enough Bill limit to make calls as OOB.  
  
• *If there are no barring on the account and the customer has enough credits, proceed to Probing"  
  
Probing:  
  
1. SIM Card Check - Check if the customer logged in to My Vodafone App with Correct Number  
  
2. Data Connectivity? Check with customer if he is succeE136:F136ssfully connected to Mobile/Wi-Fi Data to use My Vodafone app to make Call+s.  
  
Note: In case of no data connectivity the customer will not be able to use the Call+s & In Poor Connectivity/Coverage it will impact the Voice Quality/Dropped Calls.  
  
3. App Update - Update the My Vodafone to the latest Version  
  
Did it ever work before in this country  
  
When was the last time it worked?  
  
Is it happening only in one location or in all locations?  
  
4. Second Party number  
  
Unable to make calls to any number or to specific numbers. If specific numbers, check that number.  
  
For all numbers, follow the Troubleshooting Steps  
  
Check dialed format (+974 or 00 etc.]  
  
5. Is customer facing issue with Call+ or Normal Calls (If Normal Calls then kindly follow the Normal BAU ticket Process - Not to Proceed with Call+s Ticket Journey)  
  
   
  
Troubleshooting:  
  
1. Which Journey customer followed to make Call+  
  
2. What's the issue customer is facing  
  
3. What’s the Error Customer is Receiving  
  
4. Customer should be connected to Mobile data or Wi-Fi.  
  
5. Do Speed Test to check the Network/Data Connectivity.  
  
6. VPN should be turned off.  
  
7. MVA app should be updated Version.  
  
8. Clear cache and cookies from app information (For android: Click on App information\\ For IOS: Setting - General Setting -App -App information)"  
  
9. Uninstall & Re-Install the App

### Source

Customer

### TT Category

Complaints

### Area

Network Coverage

### Sub-Area

Voice - General or Voice - Local or Voice - Internation

### TT Template

Issue: Call+ - Voice Quality/Dropped Calls  
  
MSISDN:  
  
BILL LIMIT:  
  
Current Balance (Call+ Minutes):  
  
Mobile Type:  
  
Manufacturer and Model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(MANDATORY) Speed Test Result:  
  
Roaming Country:  
  
Roaming City:  
  
Roaming Network Operator:  
  
Connected to Mobile Data or Wi-Fi:  
  
(MANDATORY)How customer is trying to make Calls (Journey & Steps followed to mentioned Clearly):  
  
Exact Error message (MANDATORY):  
  
Latest Timestamp of the Call failed (MANDATORY- within 4-8 hours) to be validated in Airtime Usage logs:  
  
B Party Number to be validated in Airtime Usage logs:  
  
Local, International or Both:  
  
Is the customer facing issue for a specific number or all numbers?  
  
Last time it worked properly (Date):  
  
Preferred Time for Callback:  
  
Alternate Number:  
  
Comments (MANDATORY):

---

## Row 346: Roaming Call+ | Incorrect Caller ID Display (Wrong Number Appearing to the B Party (Receiving Customer))

### Ticket Type

Roaming Call+

### General notes

N/A

### Issue

Incorrect Caller ID Display (Wrong Number Appearing to the B Party (Receiving Customer))

### Sub-Issue

N/A

### Notes

System Validation:  
  
• MSISDN is Active  
  
• SIM State is not Barred  
  
• Installed Assets are Synced Properly in ODS Assets  
  
• Plan is eligible for Call+ Service  
  
• Outage Check: Check any communicated outages for My Vodafone App.  
  
• Barring Check: Admin Bar /Roaming bar/OG bar and number status [Active] in Open UI.  
  
• Balance Check: Check if customer has Roaming Call+ benefits to make calls  
  
• Bill Limit Check: Check if customer has enough Bill limit to make calls as OOB.  
  
• *If there are no barring on the account and the customer has enough credits, proceed to Probing"  
  
Probing:  
  
1. SIM Card Check - Check if the customer logged in to My Vodafone App with Correct Number  
  
2. Data Connectivity? Check with customer if he is successfully connected to Mobile/Wi-Fi Data to use My Vodafone app to make Call+s.  
  
Note: In case on no data connectivity the customer will not be able to use the Call+s.  
  
3. App Update - Update the My Vodafone to the latest Version  
  
Did it ever work before in this country  
  
When was the last time it worked?  
  
Is it happening only in one location or in all locations?  
  
4. Second Party number  
  
Unable to make calls to any number or to specific numbers. If specific numbers, check that number.  
  
For all numbers, follow the Troubleshooting Steps  
  
Check dialed format (+974 or 00 etc.]  
  
5. What wrong Caller ID is reflecting at B Party end?  
  
6. Is customer facing issue with Call+ or Normal Calls (If Normal Calls then kindly follow the Normal BAU ticket Process - Not to Proceed with Call+s Ticket Journey)  
  
   
  
Troubleshooting:  
  
1. Which Journey customer followed to make Call+  
  
2. Is call connecting to correct B party with wrong Caller ID or It's Connecting to Wrong B Party  
  
3. On Which Exact Page or Step customer is getting Error  
  
4. What’s the Error Customer is Receiving  
  
5. Customer should be connected to Mobile data or Wi-Fi.  
  
6. Do Speed Test to check the Network/Data Connectivity.  
  
7. VPN should be turned off.  
  
8. MVA app should be updated Version.  
  
9. Clear cache and cookies from app information (For android: Click on App information\\ For IOS: Setting - General Setting -App -App information)"  
  
10. Uninstall & Re-Install the App

### Source

Customer

### TT Category

Complaints

### Area

Roaming

### Sub-Area

Calls

### TT Template

Issue: Call+ - Wrong Caller ID Reflecting  
  
MSISDN:  
  
BILL LIMIT:  
  
Current Balance (Call+ Minutes):  
  
Mobile Type:  
  
Manufacturer and Model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(MANDATORY) Speed Test Result:  
  
Roaming Country:  
  
Roaming City:  
  
Roaming Network Operator:  
  
Connected to Mobile Data or Wi-Fi:  
  
VPN Disabled:  
  
Caller ID Enabled/Disabled:  
  
(MANDATORY)How customer is trying to make Calls (Journey & Steps followed to mentioned Clearly):  
  
Exact Error message (MANDATORY):  
  
 Is call connecting to correct B party with wrong Caller ID or It's Connecting to Wrong B Party:  
  
Latest Timestamp of the Call failed (MANDATORY- within 4-8 hours) :  
  
B Party Number:  
  
Wrong Caller ID Number Reflecting to B party:  
  
Local, International or Both:  
  
Is the customer unable to make calls to a specific number or all numbers?  
  
Dialed Number and exact dialed format (00 or + or…) (Mandatory at least 1 sample)  
  
Last time it worked properly (Date):  
  
Preferred Time for Callback:  
  
Alternate Number:  
  
Comments (MANDATORY):

---

## Row 347: Roaming Call+ | Order of Consumption Issue

### Ticket Type

Roaming Call+

### General notes

N/A

### Issue

Order of Consumption Issue

### Sub-Issue

N/A

### Notes

System Validation:  
  
• MSISDN is Active  
  
• SIM State is not Barred  
  
• Installed Assets are Synced Properly in ODS Assets  
  
• Plan is eligible for Call+ Service  
  
• Outage Check: Check any communicated outages for My Vodafone App.  
  
• Barring Check: Admin Bar /Roaming bar/OG bar and number status [Active] in Open UI.  
  
• Balance Check: Check if customer has Roaming Call+ benefits to make calls  
  
• Bill Limit Check: Check if customer has enough Bill limit to make calls as OOB.  
  
• *If there are no barring on the account and the customer has enough credits, proceed to Probing"  
  
Probing:  
  
1. Verify which product customer was charged incorrectly and the date/time of the incident.  
  
2. Identify the customer's plan, and categorize which one is for Call+ & Normal Call  
  
3. Make sure that the usages are complying with the order of consumption  
  
4. Check broadcasts for any product changes related to the dispute.  
  
5. SIM Card Check - Check if the customer logged in to My Vodafone App with Correct Number  
  
6. Data Connectivity? Check with customer if he is successfully connected to Mobile/Wi-Fi Data to use My Vodafone app to make Call+s.  
  
Note: In case on no data connectivity the customer will not be able to use the Call+s.  
  
7. App Update - Update the My Vodafone to the latest Version  
  
Did it ever work before in this country  
  
When was the last time it worked?  
  
   
  
Troubleshooting:  
  
1. Which Journey customer followed to make Call+  
  
2. Customer should be connected to Mobile data or Wi-Fi.  
  
3. Do Speed Test to check the Network/Data Connectivity.  
  
4. VPN should be turned off.  
  
5. MVA app should be updated Version.  
  
6. Clear cache and cookies from app information (For android: Click on App information\\ For IOS: Setting - General Setting -App -App information)"  
  
7. Perform End Data Session  
  
8. Check "airtime usages" to check customer's dispute following the correct order of consumption.  
  
If you see that customer was charged incorrectly from a different bucket or order of consumption is incorrect, please raise a trouble ticket.  
  
For incorrect order of consumption, customers are advised to restart their handsets as part of the troubleshooting steps.

### Source

Customer

### TT Category

Complaints

### Area

Billing

### Sub-Area

Order of Consumption

### TT Template

Issue: Call+ - Incorrect Order of Consumption (Postpaid)  
  
MSISDN:  
  
Account Number:  
  
Plan:  
  
Current Balance:  
  
Mobile Type:  
  
Manufacturer and Model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(MANDATORY) Speed Test Result:  
  
Roaming Country:  
  
Roaming City:  
  
Roaming Network Operator:  
  
Connected on Mobile Data or Wi-Fi:  
  
VPN Disabled:  
  
Service type (Voice):  
  
Product customers should be charged from:  
  
Product customers were charged incorrectly:  
  
Date of Incorrect Charges:  
  
Did the customer have enough credit on the product customer should have been charged from (Yes/No):  
  
Did the customer make calls through App or Normal from Device Dialpad or Contacts:  
  
Alternate Contact number:  
  
Preferred Time for Callback (MANDATORY):  
  
Comments (MANDATORY)

---

## Row 348: Slow Data performance | No Outage

### Ticket Type

Slow Data performance

### General notes

Notes  
Use the script for Outage below:  
English:-  
We are currently experiencing some technical issues with our Internet service and you may experience service interruptions or slowness in data speed. We are working on resolving this as soon as possible. We apologize for any inconvenience and thank you for your patience. Can I assist you with something else?  
   
Send SMS from OPEN UI with device troubleshooting steps at any point wherein customer did not wish to complete the Troubleshooting on the call. Click here to view the SMS  
   
You would need to ask the customer when the proper time to call after the customer completed the troubleshooting shared via SMS. If issue still not resolved, raise the TT

### Issue

No Outage

### Sub-Issue

N/A

### Notes

Notes  
System Check  
Q. Is the number barred in the assets or in the network view?  
A. If the number is barred, please ask the customer to pay his bills. (Click here for more details)  
   
Q. Is the customer in the throttling bucket?  
A. If customer is in Throttling Bucket, Please ask the customer either to add add-on or upgrade plan  
   
Q. Perform end the data session.  
A. Must do it ( Do not inform the customer with ending data session performed) (Steps in attachment).  
   
Whether the trouble ticket raised for same concern in last 30 days.  
If there is no bar in the assets nor in the network view, Customer is not using from throttled buckets then please proceed with next step (Probing Questions )Signal Presence or Strength*  
Q1. If there is a weak or strong signal presence on the handset. How many signal bars do you see?  
A: If the customer has 1-2 signal bars, then its (network issue) , please use the Network Troubleshooting Guide(Link in attachment).  
Q2. Is this happening all day or just on certain times of the day?  
A: If this is happening all day so it might be a network issue or device issue (try the SIM in other phone ).  
Q3. Is this happening on all applications or just one app?  
A: If this is happening on one app only ;please ask the customer to uninstall and install the app   
Location Details*  
Q1. Was the customer able to use faster data connection in this area before?  
A. If yes, Try SIM in different phone.  
Q2. Is this happening in one location only or on all locations?  
A. If its in one location then it might be network issue, if all location is phone issue.  
Q3. Is it happening indoors or outdoors?   
Q4. Is there any other users having same issue or its for one single user ?  
A. if Single user, please ask csutomer to try SIM in different phone.  
Speed Test*  
Q1. Ask the customer to go to Speedtest.net and perform a speed test   
Q2. Ask for the download and upload speed results (keep the rsult handy in case TT is raised )Troubleshooting Steps  
   
If the customer can’t complete the below TS during the call, request a second number and call back to complete it on the affected device.  
   
Check device settings and handset compatibility to make sure device is not set to 3G ( 3G Sunset ) click here to view the steps, if the settings were set correctly and issue still persists then follow below TS  
1. Turn Flight Mode ON and OFF – after the call   
2. Turn off the WIFI    
3. Disable VPN     
4. Disable Hotspot     
5. Change network band setting from 5G/4G  
6. Is location refreshed  
7. Is it dual SIM or single SIM device  
If Dual SIM device, ensure Vodafone SIM is selected as the primary SIM for mobile data.  
8. Phone requires a restart /Reset Network Setting. After call  
   
Note : Send SMS from OPEN UI with device troubleshooting steps at any point wherein customer did not wish to complete the Troubleshooting on the call. Click here to view the SMS  
   
Check Picture Guide in below attachment for further explanation about Device Troubleshooting steps.

### Source

Customer

### TT Category

Complaints

### Area

Network Coverage

### Sub-Area

Slow Data Performance / Indoor Coverage / Outdoor Coverage

### TT Template

Issue: Slow Data Performance  
  
MSISDN:  
  
Speed Test Results  
  
Upload Speed :  
  
Download Speed :  
  
Is the VPN Disabled (Yes or No):  
  
Current Balance:  
  
Speed throttling product is on RTB (Yes or No):  
  
Apps (applications experiencing the slowness):  
  
Date & Time (Latest Timestamp) issue started-Mandatory:  
  
Radio Access Type / network (4G, 5G):  
  
Problem is Indoors or Outdoors?  
  
Location Details (Mandatory)  
  
Location Name/Address/Landmark:  
  
Building Number:  
  
Zone Number:  
  
Street Number:  
  
Building Type: What type of building do you live in? Villa, or Apartment or Other (please specify):  
  
Floor Number : On which floor is the issue occurring? :  
  
Issue Location: Is the issue happening throughout the entire building or only in a specific part (please specify)? :  
  
Part of the Building/House Affected: Which part of the building or house is experiencing the issue(please specify)?:  
  
Is this a HOME or WORK location? (Mandatory):  
  
Handset/Device Model:  
  
Alternate Number:  
  
Preferred Time for Callback (MANDATORY) :  
  
Summary of Steps/Troubleshooting done:  
  
Comments (MANDATORY):

---

## Row 349: USSD | Postpaid | Activation Deactivation (Cannot deactivate Short Code (VAS)
)

### Ticket Type

USSD

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

Activation Deactivation (Cannot deactivate Short Code (VAS)  
)

### Notes

Notes  
System Checks  
  
1. Check any communicated outages.  
2. Check Admin Bar (Click here for more details) and number status [Active, inactive, suspended ,OG bar ] in Open UI.  
3. Check SIM State as Active  Notes  
System Checks  
  
1.Check Credit Limit whether the customer exhausted all or not.  
  
2. Check Bill Limit whether they set the Bill Limit according to the add on which he wants to activate or not. Also, share the method and procedure to set bill limit.  
  
Note: These system checks are only for VAS, RBT and Add Ons   Notes  
Probing  
1. Verify any error or confirmation message from the customer.  
NOTE: If the error is MMI related, please follow network troubleshooting.  
2. Verify the short code used for deactivation.   
3. Verify date/time of deactivation.  
4. Verify if customer has tried another handset.   Notes  
Troubleshooting Steps  
NOTE: Analyze the error message received by the customer upon deactivating short code as it will provide the exact reason for the error.   
1. Verify the deactivation short code used by the customer if it's correct or not. More information on Genie > SMS Subscription based services  
2. Check RTB if customer has enough SMS balance to deactivate the short code.  
NOTE: Deactivation cost if FREE however, customer needs to have remaining balance.  
3. Restart handset and have the customer try to deactivate again.  
4. If all else fails, please raise a trouble ticket.  
NOTE: Deactivate vas proactively for quick resolution and raise TT to resolve the root cause

### Source

Customer

### TT Category

Complaints

### Area

USSD

### Sub-Area

Activation Deactivation

### TT Template

TT Template  
Issue: Unable to deactivate Short Code (VAS)  
  
MSISDN:  
  
Plan:  
  
Short code used for deactivation:  
  
Date/Time of Deactivation:  
  
Error message:  
  
Did the customer try another handset (Yes/No)?:  
  
Did the customer has enough balance to deactivate the short code (Yes/No)?:  
  
Handset Model:  
  
2nd Phone:  
  
Preferred Time for Callback (MANDATORY) :  
  
Alternate Contact number :  
  
Comments (MANDATORY):

---

## Row 350: USSD | Postpaid | Activation Deactivation (Cannot activate or deactivate Ring Back Tone (RBT)
)

### Ticket Type

USSD

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

Activation Deactivation (Cannot activate or deactivate Ring Back Tone (RBT)  
)

### Notes

Notes  
System Checks  
  
1.Check Credit Limit whether the customer exhausted all or not.  
  
2. Check Bill Limit whether they set the Bill Limit according to the add on which he wants to activate or not. Also, share the method and procedure to set bill limit.  
  
Note: These system checks are only for VAS, RBT and Add Ons      
Notes  
Probing  
1. Verify any error or confirmation message from the customer.  
NOTE: If the error is MMI related, please follow network troubleshooting.  
2. Verify the method used in activating/deactivating RBT.   
3. Verify date/time of activation/deactivation.  
4. Verify if customer has tried another handset.   Notes  
Troubleshooting Steps  
NOTE: Analyze the error message received by the customer upon activating or deactivating RBT as it will provide the exact reason for the error.  
1. For prepaid, check ring back tone if customer has enough balance to activate/deactivate RBT.  For postpaid, check if customer has available spend limit or credit limit.  
2. Make sure that following activation or deactivation steps are followed.  
NOTE: Deactivate RBT proactively for quick resolution and raise TT to resolve the root cause  
Activation Method  
Call 195 from your mobile number and follow the instructions to choose the song you would like to listen to. [ A call to 195 costs 50 Dhs per minute ]  
SMS to 195 : Send ACT RBT SONG CODE to 195 E.g. ACT RBT 111222 [ An SMS to 195 costs Free ].   
Note - If you have already set a song earlier and then pressed a * key SMS or Send an SMS for copying a song, your song set for all callers will be replaced with a new song  
Press * when you listen to a song that you like while waiting for your friends to pick up the phone , this is applicable if your friend is Vodafone customer  
Deactivation Method  
Deactivate this service by sending an SMS with the letters 'DCT' to 195 and service will be deactivated.  
Customer can also call 195 and follow the instructions on how to activate Caller Tunes  
Calls to 195 costs 50 Dhs / Minute  
SMS to 195 is Free  
Restart handsets and have customer try to activate or deactivate again

### Source

Customer

### TT Category

Complaints

### Area

USSD

### Sub-Area

Activation Deactivation

### TT Template

TT Template  
Issue: Unable to activate or deactivate Ring Back Tone  
  
MSISDN:  
  
Plan:  
  
Customer 's Issue (Activation/Deactivation):  
  
Channel of activation/deactivation of caller tunes service? (*key, SMS, Calls, CCC GUI):  
  
Date/Time of Activation/Deactivation:  
  
If for a Certain Caller Mention his number:  
  
Steps followed by the customer when activating/deactivating:  
  
SMS Details sent to Caller Tune No:  
  
Error message or confirmation message received:  
  
Did the customer perform network troubleshooting (Yes/No)?:  
  
Preferred Time for Callback (MANDATORY) :  
  
Alternate Contact number :  
  
Comments (MANDATORY):

---

## Row 351: USSD | Postpaid | Activation Deactivation (Cannot activate or deactivate Add-on
)

### Ticket Type

USSD

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

Activation Deactivation (Cannot activate or deactivate Add-on  
)

### Notes

Notes  
System Checks  
  
1.Check Credit Limit whether the customer exhausted all or not.  
  
2. Check Bill Limit whether they set the Bill Limit according to the add on which he wants to activate or not. Also, share the method and procedure to set bill limit.  
  
Note: These system checks are only for VAS, RBT and Add Ons   Notes  
Note: For Family Plan, members can not add addon or modify Bill limit via USSD.   
   
Probing  
1. Verify which addon customer wants to activate/deactivate.  
2 Verify USSD code used.  
3. Verify date/time of activation/deactivation.  
4. Verify any error or confirmation message.  
NOTE: If the error is MMI related, please follow network troubleshooting.  
5. Verify if customer has tried another handset    
Notes  
Troubleshooting Steps  
1. Check real time balance to see if customer is having enough balance to activate the addon based on the cost.  
2. Check if customer used the right USSD code for the add on customer wants to activate/deactivate.  
3. Ask customer to try another handset.  
4. If same issue occurs, raise a trouble ticket.  
5. Check credit Limit in Open UI  
Note: Ask customer to activate the same from MVA or activate proactively after confirmation for quick resolution and raise TT to resolve root cause.

### Source

Customer

### TT Category

Complaints

### Area

USSD

### Sub-Area

Activation Deactivation

### TT Template

TT Template  
Issue: Not able to activate or deactivate Add-on Offer - USSD  
  
MSISDN:  
  
Account Number :  
  
Plan:  
  
Addon Name:  
  
USSD Code Used :  
  
Current Balance:  
  
Date and Time of the Activation/Deactivation:  
  
Did the customer received confirmation SMS ( Yes or No ) :  
  
Is the customer is eligible to this offer( Yes or No ) :  
  
Did the customer try in other phone ( Yes or No ) :  
  
Is the balance of the customer reflected correctly in RTB ( Yes or No ) :  
  
Is the customer having enough Balance to Activate the offer ( Yes or No ):  
  
Did the customer perform network troubleshooting (Yes/No)?:  
  
Preferred Time for Callback (MANDATORY) :  
  
Alternate Contact number :  
  
Comments (MANDATORY):

---

## Row 352: USSD | Postpaid | SMS not received through *100#

### Ticket Type

USSD

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

SMS not received through *100#

### Notes

Notes  
System Checks  
  
1. Check any communicated outages.  
2. Check Admin Bar (Click here for more details) and number status [Active, inactive, suspended ,OG bar ] in Open UI.  
3. Check SIM State as Active   Notes  
Probing:  
  
Ask the customer that he can only check flex balance by using this   
  
Ask if the customer does not receive balance SMS on *130#, *100#  
o   For *100#, use the TT Guide: Balance SMS not received through *100#  
  
o   For *130#, move to the next step  
  
Ask if the customer is able to receive regular SMS.  
o   If No, use the TT Guide: Unable to receive SMS  
  
o   If Yes, move to the next step  
  
Guide the customer step by step to check the Spam/Junk folder.  
If SMS or Vodafone sender ID (Vodafone) is showing Blocked or Marked as SPAM then Guide the customer to Unblock or remove it from SPAM.  
Verify if the handset has been restarted  
o   Ask the customer if the handset has been restarted ever since the issue started, if not advise a restart and try again.  
  
o   Call the customer back to check if the issue is resolved or not     
Notes  
Troubleshooting steps:  
  
1.       Check Admin Bar on Siebel, if there is, remove it (after verification) and if not, go for the next step.  
  
2.       Mobile data off  
  
3.       Airplane mode on/off  
  
4.       Guide the customer step by step to check the Spam/Junk folder.  
  
5.       If SMS or Vodafone sender ID (Vodafone) is showing Blocked or Marked as SPAM then Guide the customer to Unblock or remove it from SPAM.  
  
6.       Select Network to Automatic, if already selected then select manually as 4G/5G  
  
    Click here to view the steps for Android  
    Click here to view the steps for iPhone  
7.       Test freshly *100# ussd code  
  
8.       Check user received notification SMS in inbox  
  
9.   To Set the default phone Message Centre (+97477922222) in his message settings  
  
10.   Check that “Reply via Same Centre” is selected to NO.  
  
11.   Check message validity to be set to the “maximum time”.  
  
12.   Restart handset  
  
13.   Replication (try SIM card in another handset).  
  
For iPhone users  
  
1. Ensure that the customer has updated their iOS to latest version.  
  
2. Ask the customer to go to Settings > Select Cellular> Cellular Data Options> Voice and Data  
  
3. Ask the customer to try to connect to 4G if the 5G is not working or vice versa  
  
For Android users  
  
1.Go to Settings > Mobile Networks > Network Mode

### Source

Customer

### TT Category

Complaints

### Area

USSD

### Sub-Area

Accessibility

### TT Template

TT Template  
  
Issue: Balance SMS Not Received through *100#  
  
MSISDN:  
  
Plan:  
  
Alternate Number:  
  
Affected USSD (*100#):  
  
Mandatory: Timestamp of the most recent attempt to dial *100#:  
  
Last Date/Time customer was able to receive BALANCE SMS:  
  
Does customer able to receive normal balance SMS (yes/no)?  
  
Last Date/Time customer was able to receive NORMAL SMS:  
Did customer check the SPAM/JUNK folder:  
  
Mobile Manufacturer & Model:  
  
Network Mode tried (4G/5G):  
Zone/Location Name:   
  
Preferred Time for Callback (MANDATORY) :  
Error Received if any:  
Is Phone Restarted Yes or No?  
Summary of Steps Done:

---

## Row 353: USSD | Postpaid | Balance SMS Not received through *130#

### Ticket Type

USSD

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

Balance SMS Not received through *130#

### Notes

Notes  
System Checks  
  
1. Check any communicated outages.  
2. Check Admin Bar (Click here for more details) and number status [Active, inactive, suspended ,OG bar ] in Open UI.  
3. Check SIM State as Active   Notes  
Probing:  
  
Note: Ask customer that he can only check flex balance by using this   
  
Ask if the customer does not receive balance SMS on *130#, *100#  
For *100#, use the TT Guide: Balance SMS not received through *100#  
For *130#, move to the next step  
Ask if the customer is able to receive regular SMS.  
If No, use the TT Guide: Unable to receive SMS  
If Yes, move to the next step  
Guide the customer step by step to check the Spam/Junk folder.  
If SMS or Vodafone sender ID (Vodafone) is showing Blocked or Marked as SPAM then Guide the customer to Unblock or remove it from SPAM.  
Verify if the handset has been restarted  
Ask the customer if the handset has been restarted ever since the issue started, if not advise a restart and try again.  
Call the customer back to check if the issue is resolved or not  
  
 Notes  
Troubleshooting steps:  
  
1.       Check Admin Bar on Siebel, if there is, remove it (after verification) and if not, go for the next step.  
  
2.       Mobile data off  
  
3.       Airplane mode on/off  
  
4.       Guide the customer step by step to check the Spam/Junk folder.  
  
5.       If SMS or Vodafone sender ID (Vodafone) is showing Blocked or Marked as SPAM then Guide the customer to Unblock or remove it from SPAM.  
  
6.       Select Network to Automatic, if already selected then select manually as 4G/5G  
  
    Click here to view the steps for Android  
    Click here to view the steps for iPhone  
7.       Test freshly *100# ussd code  
  
8.       Check user received notification SMS in inbox  
  
9.   To Set the default phone Message Centre (+97477922222) in his message settings  
  
10.   Check that “Reply via Same Centre” is selected to NO.  
  
11.   Check message validity to be set to the “maximum time”.  
  
12.   Restart handset  
  
13.   Replication (try SIM card in another handset).  
  
For iPhone users  
  
1. Ensure that the customer has updated their iOS to latest version.  
  
2. Ask the customer to go to Settings > Select Cellular> Cellular Data Options> Voice and Data  
  
3. Ask the customer to try to connect to 4G if the 5G is not working or vice versa  
  
For Android users  
  
1.Go to Settings > Mobile Networks > Network Mode

### Source

Customer

### TT Category

Complaints

### Area

USSD

### Sub-Area

Accessibility

### TT Template

Ticket Template  
Issue: Balance SMS Not Received through *130#  
  
MSISDN:  
  
Plan:  
  
Alternate Number:  
  
Affected USSD (*130#):  
  
Mandatory: Timestamp of the most recent attempt to dial *130#:  
  
Last Date/Time customer was able to receive BALANCE SMS:  
Does customer able to receive normal balance SMS (yes/no)?  
Last Date/Time customer was able to receive NORMAL SMS:  
Did customer check the SPAM/JUNK folder:  
Mobile Manufacturer & Model:  
  
Network Mode tried (4G/5G):  
Zone/Location name:  
Preferred Time for Callback (MANDATORY) :  
Error Received if any:  
Is Phone Restarted Yes or No?  
Summary of Steps Done:  
Comments (MANDATORY):

---

## Row 354: USSD | Postpaid | Balance SMS Not received through *129#

### Ticket Type

USSD

### General notes

N/A

### Issue

Postpaid

### Sub-Issue

Balance SMS Not received through *129#

### Notes

Notes  
System Checks  
  
1. Check any communicated outages.  
2. Check Admin Bar (Click here for more details) and number status [Active, inactive, suspended ,OG bar ] in Open UI.  
3. Check SIM State as Active  Notes  
Probing:  
  
Ask if the customer does not receive balance SMS on *129#, *100#  
For *100#, use the TT Guide: Balance SMS not received through *100#  
For *129#, move to the next step  
Ask if the customer is able to receive regular SMS.  
If No, use the TT Guide: Unable to receive SMS  
If Yes, move to the next step  
Guide the customer step by step to check the Spam/Junk folder.  
If SMS or Vodafone sender ID (Vodafone) is showing Blocked or Marked as SPAM then Guide the customer to Unblock or remove it from SPAM.  
Verify if the handset has been restarted  
Ask the customer if the handset has been restarted ever since the issue started, if not advise a restart and try again.  
Call the customer back to check if the issue is resolved or not  Notes  
Troubleshooting steps:  
  
1.       Check Admin Bar on Siebel, if there is, remove it (after verification) and if not, go for the next step.  
  
2.       Mobile data off  
  
3.       Airplane mode on/off  
  
4.       Guide the customer step by step to check the Spam/Junk folder.  
  
5.       If SMS or Vodafone sender ID (Vodafone) is showing Blocked or Marked as SPAM then Guide the customer to Unblock or remove it from SPAM.  
  
6.       Select Network to Automatic, if already selected then select manually as 4G/5G  
  
    Click here to view the steps for Android  
    Click here to view the steps for iPhone  
7.       Test freshly *100# ussd code  
  
8.       Check user received notification SMS in inbox  
  
9.   To Set the default phone Message Centre (+97477922222) in his message settings  
  
10.   Check that “Reply via Same Centre” is selected to NO.  
  
11.   Check message validity to be set to the “maximum time”.  
  
12.   Restart handset  
  
13.   Replication (try SIM card in another handset).  
  
For iPhone users  
  
1. Ensure that the customer has updated their iOS to latest version.  
  
2. Ask the customer to go to Settings > Select Cellular> Cellular Data Options> Voice and Data  
  
3. Ask the customer to try to connect to 4G if the 5G is not working or vice versa  
  
For Android users  
  
1.Go to Settings > Mobile Networks > Network Mode

### Source

Customer

### TT Category

Complaints

### Area

USSD

### Sub-Area

Accessibility

### TT Template

TT Template  
Issue: Balance SMS Not Received through *129#  
  
MSISDN:  
Plan:  
Alternate Number:  
Affected USSD (*129#):  
Mandatory: Timestamp of the most recent attempt to dial *129#:  
Last Date/Time customer was able to receive BALANCE SMS:  
Does customer able to receive normal balance SMS (yes/no)?  
Last Date/Time customer was able to receive NORMAL SMS:  
  
Did customer check the SPAM/JUNK folder:  
Mobile Manufacturer & Model:  
Network Mode tried (4G/5G):  
  
Zone/Location name:  
  
Preferred Time for Callback (MANDATORY) :  
Error Received if any:  
Is Phone Restarted Yes or No?  
Summary of Steps Done:  
Comments (MANDATORY):

---

## Row 355: USSD | Prepaid | Activation Deactivation (Cannot activate or deactivate Ring Back Tone
)

### Ticket Type

USSD

### General notes

N/A

### Issue

Prepaid

### Sub-Issue

Activation Deactivation (Cannot activate or deactivate Ring Back Tone  
)

### Notes

Notes  
System Checks  
  
1. Check any communicated outages.  
2. Check Admin Bar (Click here for more details) and number status [Active, inactive, suspended ,OG bar ] in Open UI.  
3. Check SIM State as Active  Notes  
Probing  
  
1. Verify any error or confirmation message from the customer.  
NOTE: If the error is MMI related, please follow network troubleshooting.  
2. Verify the method used in activating/deactivating RBT.   
3. Verify date/time of activation/deactivation.  
4. Verify if customer has tried another handset.  Notes  
Troubleshooting Steps  
NOTE: Analyze the error message received by the customer upon activating or deactivating RBT as it will provide the exact reason for the error.  
1. For prepaid, check ring back tone if customer has enough balance to activate/deactivate RBT.  For postpaid, check if customer has available bill limit or credit limit.  
2. Make sure that following activation or deactivation steps are followed.  
NOTE: Deactivate vas proactively for quick resolution and raise TT to resolve the root cause  
   
Activation Method  
Call 195 from your mobile number and follow the instructions to choose the song you would like to listen to. [ A call to 195 costs 50 Dhs per minute ]  
SMS to 195 : Send ACT RBT SONG CODE to 195 E.g. ACT RBT 111222 [ An SMS to 195 costs Free ].   
Note - If you have already set a song earlier and then pressed a * key SMS or Send an SMS for copying a song, your song set for all callers will be replaced with a new song  
Press * when you listen to a song that you like while waiting for your friends to pick up the phone , this is applicable if your friend is Vodafone customer  
Deactivation Method  
Deactivate this service by sending an SMS with the letters 'DCT' to 195 and service will be deactivated.  
Customer can also call 195 and follow the instructions on how to activate Caller Tunes  
Calls to 195 costs 50 Dhs / Minute  
SMS to 195 is Free  
Restart handsets and have the customer try to activate or deactivate again

### Source

Customer

### TT Category

Complaints

### Area

USSD

### Sub-Area

Activation Deactivation

### TT Template

TT Template  
Issue: Unable to activate or deactivate Ring Back Tone  
  
MSISDN:  
  
Plan:  
  
Customer 's Issue (Activation/Deactivation):  
  
Channel of activation/deactivation of caller tunes service? (*key, SMS, Calls, CCC GUI):  
  
Date/Time of Activation/Deactivation:  
  
If for a Certain Caller Mention his number:  
  
Steps followed by the customer when activating/deactivating:  
  
SMS Details sent to Caller Tune No:  
  
Error message or confirmation message received:  
  
Did the customer perform network troubleshooting (Yes/No)?:  
  
Preferred Time for Callback (MANDATORY) :  
  
Alternate Contact number :  
  
Comments (MANDATORY):

---

## Row 356: USSD | Prepaid | Activation Deactivation (Cannot activate or deactivate Add-on/Services
)

### Ticket Type

USSD

### General notes

N/A

### Issue

Prepaid

### Sub-Issue

Activation Deactivation (Cannot activate or deactivate Add-on/Services  
)

### Notes

Notes  
System Checks  
  
1. Check any communicated outages.  
2. Check Admin Bar (Click here for more details) and number status [Active, inactive, suspended ,OG bar ] in Open UI.  
3. Check SIM State as Active   Notes  
Probing  
1. Verify which addon customer wants to activate/deactivate.  
2. Verify USSD code used.  
3. Verify date/time of activation/deactivation.  
4. Verify any error or confirmation message.  
NOTE: If the error is MMI related, please follow network troubleshooting.  
5. Verify if customer has tried another handset    
Notes  
Troubleshooting Steps  
1. Check real time balance to see if customer is having enough balance to activate the addon based on the cost.  
2. Check if customer used the right USSD code for the add on customer wants to activate/deactivate.  
3. Ask the customer to try another handset.  
4. If the same issue occurs, raise a trouble ticket.  
Note: Ask customer to activate the same from MVA for quick resolution and raise TT to resolve root cause

### Source

Customer

### TT Category

Complaints

### Area

USSD

### Sub-Area

Activation Deactivation

### TT Template

Ticket Template  
Issue: Not able to activate or deactivate Add-on Offer - USSD  
  
MSISDN:  
  
Account Number :  
  
Plan:  
  
Addon Name:  
  
USSD Code Used :  
  
Current Balance:  
  
Date and Time of the Activation/Deactivation:  
  
Did the customer received confirmation SMS ( Yes or No ) :  
  
Is the customer is eligible to this offer( Yes or No ) :  
  
Did the customer try in other phone ( Yes or No ) :  
  
Is the balance of the customer reflected correctly in RTB ( Yes or No ) :  
  
Is the customer having enough Balance to Activate the offer ( Yes or No ):  
  
Did the customer perform network troubleshooting (Yes/No)?:  
  
Preferred Time for Callback (MANDATORY) :  
  
Alternate Contact number :  
  
Comments (MANDATORY):

---

## Row 357: USSD | Prepaid | Activation Deactivation (Cannot take Advance Credit)
)

### Ticket Type

USSD

### General notes

N/A

### Issue

Prepaid

### Sub-Issue

Activation Deactivation (Cannot take Advance Credit)  
)

### Notes

Notes  
System Checks  
  
1. Check any communicated outages.  
2. Check Admin Bar (Click here for more details) and number status [Active, inactive, suspended ,OG bar ] in Open UI.  
3. Check SIM State as Active   Notes  
Probing  
1. Verify current primary balance (it should be less than QR1).  
2. Verify how long customer has been using the Vodafone number (MSISDN should be active for 30 days from the date of activation).  
3. Verify date/time of last recharge & recharge value.  
4. Verify how many advance credits customer was able to activate after the last recharge.  
5. Verify last date/time he was able to take advance credit.  
6. Verify if he received any SMS that he is eligible for Advance Credit limit increase.  
7. Verify any error or confirmation message.  
NOTE: If the error is MMI related, please follow network troubleshooting.  Notes  
Troubleshooting Steps  
1. Check orders to see when the number was activated (MSISDN should be active for 30 days from the date of activation).  
2. Check Usage (Unbilled Usage) and check the following:  
- Did customer recently recharged and was automatically deducted for previous advance credits?  
- How many advance credits did he already take after the last recharge.  
3. If customer has passed all the criteria but still unable to take advance credit, please raise a trouble ticket.

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

TT Template  
  
Issue: Cannot take Advance Credit  
  
MSISDN :  
  
Account Number :  
  
Plan:  
  
Current balance:  
  
Has the number been active for more than 30 days (Yes/No)?:  
  
Last Recharge:  
  
Last Recharge Value:  
  
How many advance credit has the customer already took since the last recharge?:  
  
Last Date/Time customer was able to take advance credit:  
  
Did customer get an error message (Yes/No):  
  
If yes, provide details:  
  
Did customer get the confirmation message (Yes/No):  
  
Did customer receive an SMS for Advance Credit Increase (Yes/No)?  
  
If yes, provide date/time:  
  
Preferred Time for Callback (MANDATORY) :  
  
Alternate Contact number :  
  
Comments (MANDATORY):

---

## Row 358: USSD | Prepaid | Activation Deactivation (Cannot deactivate Short Code (VAS)
)

### Ticket Type

USSD

### General notes

N/A

### Issue

Prepaid

### Sub-Issue

Activation Deactivation (Cannot deactivate Short Code (VAS)  
)

### Notes

Notes  
System Checks  
  
1. Check any communicated outages.  
2. Check Admin Bar (Click here for more details) and number status [Active, inactive, suspended ,OG bar ] in Open UI.  
3. Check SIM State as Active   Notes  
Probing  
1. Verify any error or confirmation message from the customer.  
NOTE: If the error is MMI related, please follow network troubleshooting.  
2. Verify the short code used for deactivation.   
3. Verify date/time of deactivation.  
4. Verify if customer has tried another handset.  Notes  
Troubleshooting Steps  
NOTE: Analyze the error message received by the customer upon deactivating short code as it will provide the exact reason for the error.   
1. Verify the deactivation short code used by the customer if it's correct or not. More information on Genie > SMS Subscription based services  
2. Check RTB if customer has enough SMS balance to deactivate the short code.  
NOTE: Deactivation cost if FREE however, customer needs to have remaining balance.  
3. Restart handset and have customer try to deactivate again.  
4. If all else fails, please raise a trouble ticket.  
Note: Deactivate vas proactively for quick resolution and raise TT to resolve the root cause

### Source

Customer

### TT Category

Complaints

### Area

USSD

### Sub-Area

Activation Deactivation

### TT Template

TT Template  
Issue: Unable to deactivate Short Code (VAS)  
  
MSISDN:  
  
Plan:  
  
Short code used for deactivation:  
  
Date/Time of Deactivation:  
  
Error message:  
  
Did the customer try another handset (Yes/No)?:  
  
Did the customer has enough balance to deactivate the short code (Yes/No)?:  
  
Handset Model:  
  
2nd Phone:  
  
Preferred Time for Callback (MANDATORY) :  
  
Alternate Contact number :  
  
Comments (MANDATORY):

---

## Row 359: USSD | Prepaid | Balance SMS Not received through *129#

### Ticket Type

USSD

### General notes

N/A

### Issue

Prepaid

### Sub-Issue

Balance SMS Not received through *129#

### Notes

Notes  
System Checks  
  
1. Check any communicated outages.  
2. Check Admin Bar (Click here for more details) and number status [Active, inactive, suspended ,OG bar ] in Open UI.  
3. Check SIM State as Active   Notes  
Probing:  
  
Ask the customer that he can only check flex balance by using this   
  
   
  
Ask if the customer does not receive balance SMS on *130#, *100#  
For *100#, use the TT Guide: Balance SMS not received through *100#  
For *130#, move to the next step  
Ask if the customer is able to receive regular SMS.  
If No, use the TT Guide: Unable to receive SMS  
If Yes, move to the next step  
Guide the customer step by step to check the Spam/Junk folder.  
If SMS or Vodafone sender ID (Vodafone) is showing Blocked or Marked as SPAM then Guide the customer to Unblock or remove it from SPAM.  
Verify if the handset has been restarted  
Ask the customer if the handset has been restarted ever since the issue started, if not advise a restart and try again.  
Call the customer back to check if the issue is resolved or not     
Notes  
Troubleshooting steps:  
  
1.       Check Admin Bar on Siebel, if there is, remove it (after verification) and if not, go for the next step.  
  
2.       Mobile data off  
  
3.       Airplane mode on/off  
  
4.       Guide the customer step by step to check the Spam/Junk folder.  
  
5.       If SMS or Vodafone sender ID (Vodafone) is showing Blocked or Marked as SPAM then Guide the customer to Unblock or remove it from SPAM.  
  
6.       Select Network to Automatic, if already selected then select manually as 4G/5G  
  
    Click here to view the steps for Android  
    Click here to view the steps for iPhone  
7.       Test freshly *100# ussd code  
  
8.       Check user received notification SMS in inbox  
  
9.   To Set the default phone Message Centre (+97477922222) in his message settings  
  
10.   Check that “Reply via Same Centre” is selected to NO.  
  
11.   Check message validity to be set to the “maximum time”.  
  
12.   Restart handset  
  
13.   Replication (try SIM card in another handset).  
  
For iPhone users  
  
1. Ensure that the customer has updated their iOS to latest version.  
  
2. Ask the customer to go to Settings > Select Cellular> Cellular Data Options> Voice and Data  
  
3. Ask the customer to try to connect to 4G if the 5G is not working or vice versa  
  
For Android users  
  
1.Go to Settings > Mobile Networks > Network Mode

### Source

Customer

### TT Category

Complaints

### Area

USSD

### Sub-Area

Accessibility

### TT Template

TT template  
  
Issue: Balance SMS Not Received through *129#  
  
MSISDN:  
  
Plan:  
Alternate Number:  
Affected USSD (*129#):  
Mandatory: Timestamp of the most recent attempt to dial *129#:  
Last Date/Time customer was able to receive BALANCE SMS:  
Does customer able to receive normal balance SMS (yes/no)?  
Last Date/Time customer was able to receive NORMAL SMS:  
  
Did customer check the SPAM/JUNK folder:  
Mobile Manufacturer & Model:  
Network Mode tried (4G/5G):  
  
Zone/Location Name:  
  
Preferred Time for Callback (MANDATORY) :  
Error Received if any:  
Is Phone Restarted Yes or No?  
Summary of Steps Done:  
Comments (MANDATORY):

---

## Row 360: USSD | Prepaid | Balance SMS Not received through *130#

### Ticket Type

USSD

### General notes

N/A

### Issue

Prepaid

### Sub-Issue

Balance SMS Not received through *130#

### Notes

Notes  
System Checks  
  
1. Check any communicated outages.  
2. Check Admin Bar (Click here for more details) and number status [Active, inactive, suspended ,OG bar ] in Open UI.  
3. Check SIM State as Active Notes  
Probing:  
  
   
  
Ask the customer that he can only check flex balance by using this   
  
Ask if the customer does not receive balance SMS on *130#, *100#  
For *100#, use the TT Guide: Balance SMS not received through *100#  
For *130#, move to the next step  
Ask if the customer is able to receive regular SMS.  
If No, use the TT Guide: Unable to receive SMS  
If Yes, move to the next step  
Guide the customer step by step to check the Spam/Junk folder.  
If SMS or Vodafone sender ID (Vodafone) is showing Blocked or Marked as SPAM then Guide the customer to Unblock or remove it from SPAM.  
Verify if the handset has been restarted  
Ask the customer if the handset has been restarted ever since the issue started, if not advise a restart and try again.  
Call the customer back to check if the issue is resolved or not    
Notes  
Troubleshooting steps:  
  
1.       Check Admin Bar on Siebel, if there is, remove it (after verification) and if not, go for the next step.  
  
2.       Mobile data off  
  
3.       Airplane mode on/off  
  
4.       Guide the customer step by step to check the Spam/Junk folder.  
  
5.       If SMS or Vodafone sender ID (Vodafone) is showing Blocked or Marked as SPAM then Guide the customer to Unblock or remove it from SPAM.  
  
6.       Select Network to Automatic, if already selected then select manually as 4G/5G  
  
    Click here to view the steps for Android  
    Click here to view the steps for iPhone  
7.       Test freshly *100# ussd code  
  
8.       Check user received notification SMS in inbox  
  
9.   To Set the default phone Message Centre (+97477922222) in his message settings  
  
10.   Check that “Reply via Same Centre” is selected to NO.  
  
11.   Check message validity to be set to the “maximum time”.  
  
12.   Restart handset  
  
13.   Replication (try SIM card in another handset).  
  
For iPhone users  
  
1. Ensure that the customer has updated their iOS to latest version.  
  
2. Ask the customer to go to Settings > Select Cellular> Cellular Data Options> Voice and Data  
  
3. Ask the customer to try to connect to 4G if the 5G is not working or vice versa  
  
For Android users  
  
1.Go to Settings > Mobile Networks > Network Mode

### Source

Customer

### TT Category

Complaints

### Area

USSD

### Sub-Area

Accessibility

### TT Template

Ticket Template  
  
Issue: Balance SMS Not Received through *130#  
  
MSISDN:  
  
Plan:  
Alternate Number:  
Affected USSD (*130#):  
Mandatory: Timestamp of the most recent attempt to dial *130#:  
Last Date/Time customer was able to receive BALANCE SMS:  
Does customer able to receive normal balance SMS (yes/no)?  
Last Date/Time customer was able to receive NORMAL SMS:  
  
Did customer check the SPAM/JUNK folder:  
Mobile Manufacturer & Model:  
Network Mode tried (4G/5G):  
  
Zone/Location Name:  
Preferred Time for Callback (MANDATORY) :  
Error Received if any:  
Is Phone Restarted Yes or No?  
Summary of Steps Done:  
Comments (MANDATORY):

---

## Row 361: USSD | Prepaid | Balance SMS not received through *100#

### Ticket Type

USSD

### General notes

N/A

### Issue

Prepaid

### Sub-Issue

Balance SMS not received through *100#

### Notes

Notes  
System Checks  
  
1. Check any communicated outages.  
2. Check Admin Bar (Click here for more details) and number status [Active, inactive, suspended ,OG bar ] in Open UI.  
3. Check SIM State as Active   Notes  
Probing:  
  
   
  
   
  
Ask the customer that he can only check flex balance by using this   
  
   
  
Ask if the customer does not receive balance SMS on *130#, *100#  
For *100#, use the TT Guide: Balance SMS not received through *100#  
For *130#, move to the next step  
Ask if the customer is able to receive regular SMS.  
If No, use the TT Guide: Unable to receive SMS  
If Yes, move to the next step  
Guide the customer step by step to check the Spam/Junk folder.  
If SMS or Vodafone sender ID (Vodafone) is showing Blocked or Marked as SPAM then Guide the customer to Unblock or remove it from SPAM.  
Verify if the handset has been restarted  
Ask the customer if the handset has been restarted ever since the issue started, if not advise a restart and try again.  
Call the customer back to check if the issue is resolved or not   Notes  
Troubleshooting steps:  
  
1.       Check Admin Bar on Siebel, if there is, remove it (after verification) and if not, go for the next step.  
  
2.       Mobile data off  
  
3.       Airplane mode on/off  
  
4.       Guide the customer step by step to check the Spam/Junk folder.  
  
5.       If SMS or Vodafone sender ID (Vodafone) is showing Blocked or Marked as SPAM then Guide the customer to Unblock or remove it from SPAM.  
  
6.       Select Network to Automatic, if already selected then select manually as 4G/5G  
  
    Click here to view the steps for Android  
    Click here to view the steps for iPhone  
7.       Test freshly *100# ussd code  
  
8.       Check user received notification SMS in inbox  
  
9.   To Set the default phone Message Centre (+97477922222) in his message settings  
  
10.   Check that “Reply via Same Centre” is selected to NO.  
  
11.   Check message validity to be set to the “maximum time”.  
  
12.   Restart handset  
  
13.   Replication (try SIM card in another handset).  
  
For iPhone users  
  
1. Ensure that the customer has updated their iOS to latest version.  
  
2. Ask the customer to go to Settings > Select Cellular> Cellular Data Options> Voice and Data  
  
3. Ask the customer to try to connect to 4G if the 5G is not working or vice versa  
  
For Android users  
  
1.Go to Settings > Mobile Networks > Network Mode

### Source

Customer

### TT Category

Complaints

### Area

USSD

### Sub-Area

Accessibility

### TT Template

TT Template  
Issue: Balance SMS Not Received through *100#  
  
MSISDN:  
  
Plan:  
  
Alternate Number:  
  
Affected USSD (*100#):  
  
Mandatory: Timestamp of the most recent attempt to dial *100#:  
Last Date/Time customer was able to receive BALANCE SMS:  
Does customer able to receive normal balance SMS (yes/no)?  
Last Date/Time customer was able to receive NORMAL SMS:  
Did customer check the SPAM/JUNK folder:  
Mobile Manufacturer & Model:  
Network Mode tried (4G/5G):  
Zone/Location Name:  
Preferred Time for Callback (MANDATORY) :  
Error Received if any:  
Is Phone Restarted Yes or No?  
Summary of Steps Done:

---

## Row 362: USSD | Prepaid | Unable use *123#

### Ticket Type

USSD

### General notes

N/A

### Issue

Prepaid

### Sub-Issue

Unable use *123#

### Notes

Notes  
System Checks  
  
1. Check any communicated outages.  
2. Check Admin Bar (Click here for more details) and number status [Active, inactive, suspended ,OG bar ] in Open UI.  
3. Check SIM State as Active   Notes  
Probing:  
  
Ask the customer that he can only check flex balance by using this   
  
Ask if the customer does not receive balance SMS on *130#, *100#  
For *100#, use the TT Guide: Balance SMS not received through *100#  
For *130#, move to the next step  
Ask if the customer is able to receive regular SMS.  
If No, use the TT Guide: Unable to receive SMS  
If Yes, move to the next step  
Guide the customer step by step to check the Spam/Junk folder.  
If SMS or Vodafone sender ID (Vodafone) is showing Blocked or Marked as SPAM then Guide the customer to Unblock or remove it from SPAM.  
Verify if the handset has been restarted  
Ask the customer if the handset has been restarted ever since the issue started, if not advise a restart and try again.  
Call the customer back to check if the issue is resolved or not   Notes  
Troubleshooting steps:  
  
1.       Check Admin Bar on Siebel, if there is, remove it (after verification) and if not, go for the next step.  
  
2.       Mobile data off  
  
3.       Airplane mode on/off  
  
4.       Guide the customer step by step to check the Spam/Junk folder.  
  
5.       If SMS or Vodafone sender ID (Vodafone) is showing Blocked or Marked as SPAM then Guide the customer to Unblock or remove it from SPAM.  
  
6.       Select Network to Automatic, if already selected then select manually as 4G/5G  
  
    Click here to view the steps for Android  
    Click here to view the steps for iPhone  
7.       Test freshly *100# ussd code  
  
8.       Check user received notification SMS in inbox  
  
9.   To Set the default phone Message Centre (+97477922222) in his message settings  
  
10.   Check that “Reply via Same Centre” is selected to NO.  
  
11.   Check message validity to be set to the “maximum time”.  
  
12.   Restart handset  
  
13.   Replication (try SIM card in another handset).  
  
For iPhone users  
  
1. Ensure that the customer has updated their iOS to latest version.  
  
2. Ask the customer to go to Settings > Select Cellular> Cellular Data Options> Voice and Data  
  
3. Ask the customer to try to connect to 4G if the 5G is not working or vice versa  
  
For Android users  
  
1.Go to Settings > Mobile Networks > Network Mode

### Source

Customer

### TT Category

Complaints

### Area

USSD

### Sub-Area

Accessibility

### TT Template

TT Template  
Issue: Unable use *123#  
  
MSISDN:  
  
Plan:  
  
Account Number:  
  
Mandatory: Timestamp(within 24hrs) attempt to dial *123#:  
  
Last Date/Time customer was able to receive offers using *123#:  
  
Is SIM Validity Expired(If yes advise customer to recharge and try):  
  
Mobile Manufacturer & Model:  
  
Error Received while dialling *123#(Mandatory):  
  
Summary of Steps Done:  
  
Preferred Time for Callback (MANDATORY) :  
  
Comments (MANDATORY):

---

## Row 363: Vodafone App | Unable to login with MSISDN

### Ticket Type

Vodafone App

### General notes

Notes  
Please ensure below troubleshooting steps are checked with the customer.  
  
 1.  Check the OS version:  
  
        1. Compatible IOS version : IOS version should be 10.0 or greater for My Vodafone App to work.  
  
        2.  Compatible Android version : Android version should be 4.2 or greater for My Vodafone App to work  
  
2. Check if the phone is modified by external applications. If the phone has the below applications installed, inform the customer that the phone is not compatible with the MyVodafone App  
  
        1.  iPhone user :  
  
                  1.  Installer.  
  
               2.  Cydia.  
  
               3.  Icy.  
  
        2.  Android user :  
  
                  1.  Kinguser.  
  
               2.  SuperSu.  
  
3.   Does the customer have enough credit in this account?  
  
        1.  Customers accessing the app through Mobile Data may need to have some balance in their accounts in order to access it. If the customer does not have enough balance, please advise them to recharge.  
  
4.  Check for any Planned Maintenance or Unplanned outage affecting My Vodafone App (Directly or Indirectly) TO be updated as Common check for all tickets before proceeding further with System Validation.

### Issue

Unable to login with MSISDN

### Sub-Issue

N/A

### Notes

Notes  
System Checks:  
  
1. MSISDN is Active  
  
2. SIM State is not Barred  
  
3. Installed Assets are Synced Properly in ODS AssetsNotes  
Probing/Troubleshooting  
  
1. Is customer logged in with MSISDN or Email ID  
  
2. What’s the Error Customer is Receiving  
  
3. On Which Exact Page or Step customer is getting Error  
  
4. Customer should be connected to Mobile data.  
  
5. Date time should be selected automatic (Local Qatar Timing)  
  
6. VPN should be turned off.  
  
7. For iPhone; Ensure to guide customer to turn off Private Relay  
  
8. MVA app should be updated Version. (Ask to Re-Install the App)  
  
9. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
  
10. For IOS: Please guide customer to switch lockdown mode off (Click here for details)  
  
11. For 5G & Fixed Numbers any OTP will be triggered to Notification Number (Ensure to Confirm if the Notification Number is Correct)  
  
12. Advice customer to try logging his number in different device, if it’s working fine in other device then advice to check the handset settings

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Unable to Log-in

### TT Template

Ticket Template  
  
Issue: VF App – Unable to login with MSISDN  
  
MSISDN:  
  
(Mandatory)Latest Date & Timestamp of failure (Within 2hrs):  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
Logging with OTP or Password:  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Last time worked it properly(Date):  
  
Alternate contact number :  
  
Preferred Time for Callback (MANDATORY):  
  
Comments:  
  
Note: If MSISDN is Registered with email ID, then OTP will not be sent as OTP login is not Valid

---

## Row 364: Vodafone App | Unable to login with Email ID

### Ticket Type

Vodafone App

### General notes

Notes  
Please ensure below troubleshooting steps are checked with the customer.  
  
 1.  Check the OS version:  
  
        1. Compatible IOS version : IOS version should be 10.0 or greater for My Vodafone App to work.  
  
        2.  Compatible Android version : Android version should be 4.2 or greater for My Vodafone App to work  
  
2. Check if the phone is modified by external applications. If the phone has the below applications installed, inform the customer that the phone is not compatible with the MyVodafone App  
  
        1.  iPhone user :  
  
                  1.  Installer.  
  
               2.  Cydia.  
  
               3.  Icy.  
  
        2.  Android user :  
  
                  1.  Kinguser.  
  
               2.  SuperSu.  
  
3.   Does the customer have enough credit in this account?  
  
        1.  Customers accessing the app through Mobile Data may need to have some balance in their accounts in order to access it. If the customer does not have enough balance, please advise them to recharge.  
  
4.  Check for any Planned Maintenance or Unplanned outage affecting My Vodafone App (Directly or Indirectly) TO be updated as Common check for all tickets before proceeding further with System Validation.

### Issue

Unable to login with Email ID

### Sub-Issue

N/A

### Notes

Notes  
System Checks:  
  
1. MSISDN is Active  
  
2. SIM State is not Barred  
  
3. Installed Assets are Synced Properly in ODS AssetsNotes  
Probing/Troubleshooting  
  
1. Is customer logged in with MSISDN or Email ID  
  
2. What’s the Error Customer is Receiving  
  
3. On Which Exact Page or Step customer is getting Error  
  
4. Customer should be connected to Mobile data.  
  
5. Date time should be selected automatic (Local Qatar Timing)  
  
6. VPN should be turned off.  
  
7. For iPhone; Ensure to guide customer to turn off Private Relay  
  
8. MVA app should be updated Version. (Ask to Re-Install the App)  
  
9. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
  
10. For IOS: Please guide customer to switch lockdown mode off (Click here for details)  
  
11. For 5G & Fixed Numbers any OTP will be triggered to Notification Number (Ensure to Confirm if the Notification Number is Correct)  
  
12. Advice customer to try logging his number in different device, if it’s working fine in other device then advice to check the handset settings

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Unable to Log-in

### TT Template

Ticket Template   
  
Issue: VF App – Unable to login with Email ID  
  
MSISDN:  
  
(Mandatory)Email ID:  
  
(Mandatory)Latest Date & Timestamp of failure (Within 2hrs):  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
Last time worked it properly(Date):  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Alternate contact number :  
  
Preferred Time for Callback (MANDATORY):  
  
Comments:  
  
Note: If MSISDN is Registered with email ID, then OTP will not be sent as OTP login is not Valid

---

## Row 365: Vodafone App | Auto Login Not Working (Biometric to be Enabled)

### Ticket Type

Vodafone App

### General notes

Notes  
Please ensure below troubleshooting steps are checked with the customer.  
  
 1.  Check the OS version:  
  
        1. Compatible IOS version : IOS version should be 10.0 or greater for My Vodafone App to work.  
  
        2.  Compatible Android version : Android version should be 4.2 or greater for My Vodafone App to work  
  
2. Check if the phone is modified by external applications. If the phone has the below applications installed, inform the customer that the phone is not compatible with the MyVodafone App  
  
        1.  iPhone user :  
  
                  1.  Installer.  
  
               2.  Cydia.  
  
               3.  Icy.  
  
        2.  Android user :  
  
                  1.  Kinguser.  
  
               2.  SuperSu.  
  
3.   Does the customer have enough credit in this account?  
  
        1.  Customers accessing the app through Mobile Data may need to have some balance in their accounts in order to access it. If the customer does not have enough balance, please advise them to recharge.  
  
4.  Check for any Planned Maintenance or Unplanned outage affecting My Vodafone App (Directly or Indirectly) TO be updated as Common check for all tickets before proceeding further with System Validation.

### Issue

Auto Login Not Working (Biometric to be Enabled)

### Sub-Issue

N/A

### Notes

Notes  
System Checks:  
  
1. MSISDN is Active  
  
2. SIM State is not Barred  
  
3. Installed Assets are Synced Properly in ODS AssetsNotes  
Probing/Troubleshooting  
  
1. Is customer logged in with MSISDN or Email ID  
  
2. What’s the Error Customer is Receiving  
  
3. On Which Exact Page or Step customer is getting Error  
  
4. Customer should be connected to Mobile data.  
  
5. Date time should be selected automatic (Local Qatar Timing)  
  
6. VPN should be turned off.  
  
7. For iPhone; Ensure to guide customer to turn off Private Relay  
  
8. MVA app should be updated Version. (Ask to Re-Install the App)  
  
9. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
  
10. For IOS: Please guide customer to switch lockdown mode off (Click here for details)  
  
11. For 5G & Fixed Numbers any OTP will be triggered to Notification Number (Ensure to Confirm if the Notification Number is Correct)  
  
12. Advice customer to try logging his number in different device, if it’s working fine in other device then advice to check the handset settings

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Unable to Log-in

### TT Template

Ticket Template  
  
Issue: VF App – Auto Login Not Working  
  
MSISDN:  
  
(Mandatory)Email ID:  
  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
(Mandatory)Biometric (On/Off):  
  
(Mandatory)Password (On/off):  
  
Last time worked it properly(Date):  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Alternate contact number :  
  
Preferred Time for Callback (MANDATORY):  
  
Comments:

---

## Row 366: Vodafone App | Homepage not loading

### Ticket Type

Vodafone App

### General notes

Notes  
Please ensure below troubleshooting steps are checked with the customer.  
  
 1.  Check the OS version:  
  
        1. Compatible IOS version : IOS version should be 10.0 or greater for My Vodafone App to work.  
  
        2.  Compatible Android version : Android version should be 4.2 or greater for My Vodafone App to work  
  
2. Check if the phone is modified by external applications. If the phone has the below applications installed, inform the customer that the phone is not compatible with the MyVodafone App  
  
        1.  iPhone user :  
  
                  1.  Installer.  
  
               2.  Cydia.  
  
               3.  Icy.  
  
        2.  Android user :  
  
                  1.  Kinguser.  
  
               2.  SuperSu.  
  
3.   Does the customer have enough credit in this account?  
  
        1.  Customers accessing the app through Mobile Data may need to have some balance in their accounts in order to access it. If the customer does not have enough balance, please advise them to recharge.  
  
4.  Check for any Planned Maintenance or Unplanned outage affecting My Vodafone App (Directly or Indirectly) TO be updated as Common check for all tickets before proceeding further with System Validation.

### Issue

Homepage not loading

### Sub-Issue

N/A

### Notes

Notes  
System Checks:  
  
1. MSISDN is Active  
  
2. SIM State is not Barred  
  
3. Installed Assets are Synced Properly in ODS AssetsNotes  
Probing/Troubleshooting  
  
1. Is customer logged in with MSISDN or Email ID  
  
2. What’s the Error Customer is Receiving  
  
3. On Which Exact Page or Step customer is getting Error  
  
4. Customer should be connected to Mobile data.  
  
5. Date time should be selected automatic (Local Qatar Timing)  
  
6. VPN should be turned off.  
  
7. For iPhone; Ensure to guide customer to turn off Private Relay  
  
8. MVA app should be updated Version. (Ask to Re-Install the App)  
  
9. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
  
10. For IOS: Please guide customer to switch lockdown mode off (Click here for details)  
  
11. For 5G & Fixed Numbers any OTP will be triggered to Notification Number (Ensure to Confirm if the Notification Number is Correct)  
  
12. Advice customer to try logging his number in different device, if it’s working fine in other device then advice to check the handset settings

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Home Page not Loading

### TT Template

Ticket Template  
  
Issue: VF App – Homepage not loading  
  
MSISDN:  
  
Email ID (If Logged in with Email ID):  
  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
Last time worked it properly(Date):  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Alternate contact number :  
  
Preferred Time for Callback (MANDATORY):  
  
Comments:

---

## Row 367: Vodafone App | Bill/Credit Display Issue

### Ticket Type

Vodafone App

### General notes

Notes  
Please ensure below troubleshooting steps are checked with the customer.  
  
 1.  Check the OS version:  
  
        1. Compatible IOS version : IOS version should be 10.0 or greater for My Vodafone App to work.  
  
        2.  Compatible Android version : Android version should be 4.2 or greater for My Vodafone App to work  
  
2. Check if the phone is modified by external applications. If the phone has the below applications installed, inform the customer that the phone is not compatible with the MyVodafone App  
  
        1.  iPhone user :  
  
                  1.  Installer.  
  
               2.  Cydia.  
  
               3.  Icy.  
  
        2.  Android user :  
  
                  1.  Kinguser.  
  
               2.  SuperSu.  
  
3.   Does the customer have enough credit in this account?  
  
        1.  Customers accessing the app through Mobile Data may need to have some balance in their accounts in order to access it. If the customer does not have enough balance, please advise them to recharge.  
  
4.  Check for any Planned Maintenance or Unplanned outage affecting My Vodafone App (Directly or Indirectly) TO be updated as Common check for all tickets before proceeding further with System Validation.

### Issue

Bill/Credit Display Issue

### Sub-Issue

N/A

### Notes

Notes  
System Checks:  
  
1. MSISDN is Active  
  
2. SIM State is not Barred  
  
3. Installed Assets are Synced Properly in ODS AssetsNotes  
Probing/Troubleshooting  
  
1. Is customer logged in with MSISDN or Email ID  
  
2. What’s the Error Customer is Receiving  
  
3. On Which Exact Page or Step customer is getting Error  
  
4. Customer should be connected to Mobile data.  
  
5. Date time should be selected automatic (Local Qatar Timing)  
  
6. VPN should be turned off.  
  
7. For iPhone; Ensure to guide customer to turn off Private Relay  
  
8. MVA app should be updated Version. (Ask to Re-Install the App)  
  
9. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
  
10. For IOS: Please guide customer to switch lockdown mode off (Click here for details)  
  
11. For 5G & Fixed Numbers any OTP will be triggered to Notification Number (Ensure to Confirm if the Notification Number is Correct)  
  
12. Advice customer to try logging his number in different device, if it’s working fine in other device then advice to check the handset settings

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Bill/Credit Display Issue

### TT Template

Ticket Template  
  
Issue: VF App – Bill/Credit Display Issue  
  
MSISDN:  
  
Primary MSISDN:  
  
Email ID (If Logged in with Email ID):  
  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)What details are not displaying:  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
Last time worked it properly(Date):  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Alternate contact number :  
  
Preferred Time for Callback (MANDATORY):  
  
Comments:

---

## Row 368: Vodafone App | Unable to receive OTP/Invalid OTP

### Ticket Type

Vodafone App

### General notes

Notes  
Please ensure below troubleshooting steps are checked with the customer.  
  
 1.  Check the OS version:  
  
        1. Compatible IOS version : IOS version should be 10.0 or greater for My Vodafone App to work.  
  
        2.  Compatible Android version : Android version should be 4.2 or greater for My Vodafone App to work  
  
2. Check if the phone is modified by external applications. If the phone has the below applications installed, inform the customer that the phone is not compatible with the MyVodafone App  
  
        1.  iPhone user :  
  
                  1.  Installer.  
  
               2.  Cydia.  
  
               3.  Icy.  
  
        2.  Android user :  
  
                  1.  Kinguser.  
  
               2.  SuperSu.  
  
3.   Does the customer have enough credit in this account?  
  
        1.  Customers accessing the app through Mobile Data may need to have some balance in their accounts in order to access it. If the customer does not have enough balance, please advise them to recharge.  
  
4.  Check for any Planned Maintenance or Unplanned outage affecting My Vodafone App (Directly or Indirectly) TO be updated as Common check for all tickets before proceeding further with System Validation.

### Issue

Unable to receive OTP/Invalid OTP

### Sub-Issue

N/A

### Notes

Notes  
Probing/Troubleshooting  
  
1. MSISDN is Registered on Not  
  
2. If MSISDN is Registered with email ID, then OTP will not be sent  
  
3. Is Customer Entering Correct MSISDN  
  
4. Customer is expecting OTP for Login or for some other Step  
  
5. What’s the Error Customer is Receiving  
  
6. On Which Exact Page or Step customer is getting Error  
  
7. Customer should be connected to Mobile data.  
  
8. Date time should be selected automatic (Local Qatar Timing)  
  
9. Check Spam/Junk Folder (Vodafone Sender ID to be not marked as Blocked or Spam)  
  
10. VPN should be turned off.  
  
11. For iPhone; Ensure to guide customer to turn off Private Relay  
  
12. MVA app should be updated Version.  
  
13. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
  
14. For IOS: Please guide customer to switch lockdown mode off (Click here for details)  
  
15. For 5G & Fixed Numbers any OTP will be triggered to Notification Number (Ensure to Confirm if the Notification Number is Correct)  
  
16. Check if the customer has “proactive Bar” under SIM Sate , if yes , Advice the customer OTPs will not be received from any application until the SIM manually latches to the local Qatar network."  
  
Go to --> Prepaid billing profile --> Sure pay --> SIM State (Click here to view OpenUI screen)

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

OTP Error

### TT Template

Ticket Template  
  
Issue: VF App – Unable to receive OTP/Invalid OTP  
  
MSISDN:  
  
Notification MSISDN (For Fixed/5G Plans):  
  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
Last time worked it properly(Date):  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Alternate contact number :  
  
Preferred Time for Callback (MANDATORY):  
  
Comments:  
  
Note: If MSISDN is Registered with email ID, then OTP will not be sent as OTP login is not Valid.

---

## Row 369: Vodafone App | Unable to Accept/See (Packages or Offers)

### Ticket Type

Vodafone App

### General notes

Notes  
Please ensure below troubleshooting steps are checked with the customer.  
  
 1.  Check the OS version:  
  
        1. Compatible IOS version : IOS version should be 10.0 or greater for My Vodafone App to work.  
  
        2.  Compatible Android version : Android version should be 4.2 or greater for My Vodafone App to work  
  
2. Check if the phone is modified by external applications. If the phone has the below applications installed, inform the customer that the phone is not compatible with the MyVodafone App  
  
        1.  iPhone user :  
  
                  1.  Installer.  
  
               2.  Cydia.  
  
               3.  Icy.  
  
        2.  Android user :  
  
                  1.  Kinguser.  
  
               2.  SuperSu.  
  
3.   Does the customer have enough credit in this account?  
  
        1.  Customers accessing the app through Mobile Data may need to have some balance in their accounts in order to access it. If the customer does not have enough balance, please advise them to recharge.  
  
4.  Check for any Planned Maintenance or Unplanned outage affecting My Vodafone App (Directly or Indirectly) TO be updated as Common check for all tickets before proceeding further with System Validation.

### Issue

Unable to Accept/See (Packages or Offers)

### Sub-Issue

N/A

### Notes

Notes  
System Checks:  
  
1. MSISDN is Active  
  
2. SIM State is not Barred  
  
3. Installed Assets are Synced Properly in ODS Assets  Notes  
 Probing/Troubleshooting  
  
1. Is customer eligible for complaining Offer  
  
2. If Offer visible in Open UI.  
  
3. Is Customer Logged In with Correct MSISDN  
  
4. What’s the Error Customer is Receiving  
  
5. Which Offer Customer is unable to see or Accept  
  
6. On Which Exact Page or Step customer is getting Error  
  
7. Customer should be connected to Mobile data.  
  
8. VPN should be turned off.  
  
9. For iPhone; Ensure to guide customer to turn off Private Relay  
  
10. MVA app should be updated Version.  
  
11. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
  
12. For IOS: Please guide customer to switch lockdown mode off (Click here for details)

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Ticket Template  
  
Issue: VF App – Unable to Accept/See (Packages or Offers)  
  
MSISDN:  
  
Email ID (If Logged in with Email ID):  
  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
(Mandatory)Which Offer Customer is unable to see or Accept:  
  
Last time worked it properly(Date):  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Alternate contact number :  
  
Preferred Time for Callback (MANDATORY):  
  
Comments:  
  
Note: If there are no offers visible in Open UI as "No Offers Available" then customer is not eligible for any Offers

---

## Row 370: Vodafone App | Unable to View Usage Details

### Ticket Type

Vodafone App

### General notes

Notes  
Please ensure below troubleshooting steps are checked with the customer.  
  
 1.  Check the OS version:  
  
        1. Compatible IOS version : IOS version should be 10.0 or greater for My Vodafone App to work.  
  
        2.  Compatible Android version : Android version should be 4.2 or greater for My Vodafone App to work  
  
2. Check if the phone is modified by external applications. If the phone has the below applications installed, inform the customer that the phone is not compatible with the MyVodafone App  
  
        1.  iPhone user :  
  
                  1.  Installer.  
  
               2.  Cydia.  
  
               3.  Icy.  
  
        2.  Android user :  
  
                  1.  Kinguser.  
  
               2.  SuperSu.  
  
3.   Does the customer have enough credit in this account?  
  
        1.  Customers accessing the app through Mobile Data may need to have some balance in their accounts in order to access it. If the customer does not have enough balance, please advise them to recharge.  
  
4.  Check for any Planned Maintenance or Unplanned outage affecting My Vodafone App (Directly or Indirectly) TO be updated as Common check for all tickets before proceeding further with System Validation.

### Issue

Unable to View Usage Details

### Sub-Issue

N/A

### Notes

Notes  
System Checks:  
  
1. MSISDN is Active  
  
2. SIM State is not Barred  
  
3. Installed Assets are Synced Properly in ODS Assets Notes  
Probing/Troubleshooting  
  
1. Is customer logged in with Correct MSISDN  
  
2. What details are not visible  
  
3. What Steps customer followed or in which Page Customer is trying to see Usage Details.  
  
4. What’s the Error Customer is Receiving  
  
5. On Which Exact Page or Step customer is getting Error  
  
6. Customer should be connected to Mobile data.  
  
7. Date time should be selected automatic (Local Qatar Timing)  
  
8. VPN should be turned off.  
  
9. For iPhone; Ensure to guide customer to turn off Private Relay  
  
10. MVA app should be updated Version.  
  
11. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
  
12. For IOS: Please guide customer to switch lockdown mode off (Click here for details)  
  
13. For 5G & Fixed Numbers any OTP will be triggered to Notification Number (Ensure to Confirm if the Notification Number is Correct)

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Bill/Credit Display Issue

### TT Template

Ticket Template  
  
Issue: VF App – Unable to View Usage Details  
  
MSISDN:  
  
Email ID (If Logged in with Email ID):  
  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)What details are not visible:  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
Last time worked it properly(Date):  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Alternate contact number :  
  
Preferred Time for Callback (MANDATORY):  
  
Comments:

---

## Row 371: Vodafone App | MSISDN under QID not Reflecting/Different MSISDN under QID reflecting

### Ticket Type

Vodafone App

### General notes

Notes  
Please ensure below troubleshooting steps are checked with the customer.  
  
 1.  Check the OS version:  
  
        1. Compatible IOS version : IOS version should be 10.0 or greater for My Vodafone App to work.  
  
        2.  Compatible Android version : Android version should be 4.2 or greater for My Vodafone App to work  
  
2. Check if the phone is modified by external applications. If the phone has the below applications installed, inform the customer that the phone is not compatible with the MyVodafone App  
  
        1.  iPhone user :  
  
                  1.  Installer.  
  
               2.  Cydia.  
  
               3.  Icy.  
  
        2.  Android user :  
  
                  1.  Kinguser.  
  
               2.  SuperSu.  
  
3.   Does the customer have enough credit in this account?  
  
        1.  Customers accessing the app through Mobile Data may need to have some balance in their accounts in order to access it. If the customer does not have enough balance, please advise them to recharge.  
  
4.  Check for any Planned Maintenance or Unplanned outage affecting My Vodafone App (Directly or Indirectly) TO be updated as Common check for all tickets before proceeding further with System Validation.

### Issue

MSISDN under QID not Reflecting/Different MSISDN under QID reflecting

### Sub-Issue

N/A

### Notes

Notes  
System Checks:  
  
1. MSISDN is Active  
  
2. SIM State is not Barred  
  
3. Installed Assets are Synced Properly in ODS Assets Notes  
Probing/Troubleshooting  
  
1. Is customer logged in with Correct (Primary MSISDN)  
  
2. Any Specific Number is Not visible or all  
  
3. How many wrong MSISDN are showing  
  
4. What Steps customer followed or in which Page Customer is trying to see Number Details.  
  
5. Customer should be connected to Mobile data.  
  
6. Date time should be selected automatic (Local Qatar Timing)  
  
7. VPN should be turned off.  
  
8. For iPhone; Ensure to guide customer to turn off Private Relay  
  
9. MVA app should be updated Version.  
  
10. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
  
11. For IOS: Please guide customer to switch lockdown mode off (Click here for details)  
  
12. For 5G & Fixed Numbers any OTP will be triggered to Notification Number (Ensure to Confirm if the Notification Number is Correct)

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Ticket Template  
  
Issue: VF App – Under QID MSISDN not Reflecting/Different MSISDN reflecting  
  
MSISDN:  
  
Primary MSISDN:  
  
Email ID (If Logged in with Email ID):  
  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)Any Specific Number is Not visible or all (Mention the MSISDN):  
  
(Mandatory)How many wrong MSISDNs are showing (Mention the MSISDN):  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
Last time worked it properly(Date):  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Alternate contact number :  
  
Preferred Time for Callback (MANDATORY):  
  
Comments:

---

## Row 372: Vodafone App | VF App - Unable to Activate/Subscribe (Valet/iPass/Loyalty Points/Combo+ Pass)

### Ticket Type

Vodafone App

### General notes

Notes  
Please ensure below troubleshooting steps are checked with the customer.  
  
 1.  Check the OS version:  
  
        1. Compatible IOS version : IOS version should be 10.0 or greater for My Vodafone App to work.  
  
        2.  Compatible Android version : Android version should be 4.2 or greater for My Vodafone App to work  
  
2. Check if the phone is modified by external applications. If the phone has the below applications installed, inform the customer that the phone is not compatible with the MyVodafone App  
  
        1.  iPhone user :  
  
                  1.  Installer.  
  
               2.  Cydia.  
  
               3.  Icy.  
  
        2.  Android user :  
  
                  1.  Kinguser.  
  
               2.  SuperSu.  
  
3.   Does the customer have enough credit in this account?  
  
        1.  Customers accessing the app through Mobile Data may need to have some balance in their accounts in order to access it. If the customer does not have enough balance, please advise them to recharge.  
  
4.  Check for any Planned Maintenance or Unplanned outage affecting My Vodafone App (Directly or Indirectly) TO be updated as Common check for all tickets before proceeding further with System Validation.

### Issue

VF App - Unable to Activate/Subscribe (Valet/iPass/Loyalty Points/Combo+ Pass)

### Sub-Issue

N/A

### Notes

Notes  
System Checks:  
  
1. MSISDN is Active  
  
2. SIM State is not Barred  
  
3. Installed Assets are Synced Properly in ODS Assets  
  
4. Valet Pass line item is active in Installed Assets  
  
5. iPass line item is active in Installed Assets Notes  
Probing/Troubleshooting  
  
1. Is customer logged in with Correct MSISDN.  
  
2. What’s the Error Customer is Receiving  
  
3. On Which Exact Page or Step customer is getting Error  
  
4. For Loyalty points; customer should be Logged in with Primary MSISDN only (For Prepaid logged in with Notification Number)  
  
5. Customer should be connected to Mobile data.  
  
6. Date time should be selected automatic (Local Qatar Timing)  
  
7. VPN should be turned off.  
  
8. For iPhone; Ensure to guide customer to turn off Private Relay  
  
9. MVA app should be updated Version.  
  
10. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
  
11. For IOS: Please guide customer to switch lockdown mode off (Click here for details)  
  
12. For 5G & Fixed Numbers any OTP will be triggered to Notification Number (Ensure to Confirm if the Notification Number is Correct)

### Source

Customer

### TT Category

Complaints

### Area

iPass/Loyalty Points

### Sub-Area

Subscription/Other

### TT Template

Ticket Template  
  
Issue: VF App – Unable to Activate/Subscribe (Valet/iPass/Loyalty Points/Combo+ pass)  
  
MSISDN:  
  
Primary MSISDN:  
  
Email ID (If Logged in with Email ID):  
  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)Attachment:  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
Last time worked it properly(Date):  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Alternate contact number :  
  
Preferred Time for Callback (MANDATORY):  
  
Comments:  
  
Note: For Loyalty points; customer should be Logged in with Primary MSISDN only (For Prepaid logged in with Notification Number)

---

## Row 373: Vodafone App | VF App - Unable to see (Valet/iPass/Loyalty Points/Combo+ Pass)

### Ticket Type

Vodafone App

### General notes

Notes  
Please ensure below troubleshooting steps are checked with the customer.  
  
 1.  Check the OS version:  
  
        1. Compatible IOS version : IOS version should be 10.0 or greater for My Vodafone App to work.  
  
        2.  Compatible Android version : Android version should be 4.2 or greater for My Vodafone App to work  
  
2. Check if the phone is modified by external applications. If the phone has the below applications installed, inform the customer that the phone is not compatible with the MyVodafone App  
  
        1.  iPhone user :  
  
                  1.  Installer.  
  
               2.  Cydia.  
  
               3.  Icy.  
  
        2.  Android user :  
  
                  1.  Kinguser.  
  
               2.  SuperSu.  
  
3.   Does the customer have enough credit in this account?  
  
        1.  Customers accessing the app through Mobile Data may need to have some balance in their accounts in order to access it. If the customer does not have enough balance, please advise them to recharge.  
  
4.  Check for any Planned Maintenance or Unplanned outage affecting My Vodafone App (Directly or Indirectly) TO be updated as Common check for all tickets before proceeding further with System Validation.

### Issue

VF App - Unable to see (Valet/iPass/Loyalty Points/Combo+ Pass)

### Sub-Issue

N/A

### Notes

Notes  
System Checks:  
  
1. MSISDN is Active  
  
2. SIM State is not Barred  
  
3. Installed Assets are Synced Properly in ODS Assets  
  
4. Valet Pass line item is active in Installed Assets  
  
5. iPass line item is active in Installed AssetsNotes  
Probing/Troubleshooting  
  
1. Is customer logged in with Correct MSISDN.  
  
2. On Which Exact Page or Step customer is checking the Valet, iPass or Loyalty Points Option  
  
3. For Loyalty points; customer should be Logged in with Primary MSISDN only (For Prepaid logged in with Notification Number)  
  
4. Customer should be connected to Mobile data.  
  
5. Date time should be selected automatic (Local Qatar Timing)  
  
6. VPN should be turned off.  
  
7. For iPhone; Ensure to guide customer to turn off Private Relay  
  
8. MVA app should be updated Version.  
  
9. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
  
10. For IOS: Please guide customer to switch lockdown mode off (Click here for details)  
  
11. For 5G & Fixed Numbers any OTP will be triggered to Notification Number (Ensure to Confirm if the Notification Number is Correct)

### Source

Customer

### TT Category

Complaints

### Area

iPass/Loyalty Points

### Sub-Area

Redemption/Offer Redemption

### TT Template

Ticket Template  
  
Issue: VF App – Unable to see (Valet/iPass/Loyalty Points/Combo+ Pass)  
  
MSISDN:  
  
Primary MSISDN:  
  
Email ID (If Logged in with Email ID):  
  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)Attachment:  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
Last time worked it properly(Date):  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Alternate contact number :  
  
Preferred Time for Callback (MANDATORY):  
  
Comments:

---

## Row 374: Vodafone App | VF App - Other Features are Not Working

### Ticket Type

Vodafone App

### General notes

Notes  
Please ensure below troubleshooting steps are checked with the customer.  
  
 1.  Check the OS version:  
  
        1. Compatible IOS version : IOS version should be 10.0 or greater for My Vodafone App to work.  
  
        2.  Compatible Android version : Android version should be 4.2 or greater for My Vodafone App to work  
  
2. Check if the phone is modified by external applications. If the phone has the below applications installed, inform the customer that the phone is not compatible with the MyVodafone App  
  
        1.  iPhone user :  
  
                  1.  Installer.  
  
               2.  Cydia.  
  
               3.  Icy.  
  
        2.  Android user :  
  
                  1.  Kinguser.  
  
               2.  SuperSu.  
  
3.   Does the customer have enough credit in this account?  
  
        1.  Customers accessing the app through Mobile Data may need to have some balance in their accounts in order to access it. If the customer does not have enough balance, please advise them to recharge.  
  
4.  Check for any Planned Maintenance or Unplanned outage affecting My Vodafone App (Directly or Indirectly) TO be updated as Common check for all tickets before proceeding further with System Validation.

### Issue

VF App - Other Features are Not Working

### Sub-Issue

N/A

### Notes

Notes  
System Checks:  
  
1. MSISDN is Active  
  
2. SIM State is not Barred  
  
3. Installed Assets are Synced Properly in ODS Assets  
  
4. Customer to be eligible for the specific service or feature  Notes  
Probing/Troubleshooting  
  
1. Logged in with Correct MSISDN  
  
2. Which Feature or Service is not working  
  
3. Which Journey customer followed  
  
4. On Which Exact Page or Step customer is getting Error  
  
5. What’s the Error Customer is Receiving  
  
6. Customer should be connected to Mobile data.  
  
7. Date time should be selected automatic (Local Timing)  
  
8. VPN should be turned off.  
  
9. MVA app should be updated Version.  
  
10. Once the OTP is generated, customer need to wait for 10 Mins.  
  
11. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
  
12. For IOS: Please guide customer to switch lockdown mode off (Click here for details)  
  
13. Customer need to select the correct option (Postpaid/Fixed)  
  
14. For Fixed Line connection login into fixed connection  
  
For Vodafone MyBook:  
  
Ask the customer if customer is already Signed up or not.  
- If not, then ask the customer to sign up (If customer already used his email Id earlier with different number, then ask to use some other email Id).

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Ticket Template  
  
Issue: 1. VF-App (Bill Limit, E-SIM, Multi-SIM or Other Features are Not Working)  
  
MSISDN:  
  
Primary MSISDN:  
  
Email ID (If Logged in with Email ID):  
  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)Which Feature or Service is not working:  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
Last time worked it properly(Date):  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Alternate contact number :  
  
Preferred Time for Callback (MANDATORY):  
  
Comments:  
  
Issue: 2.  Vodafone My Book App Issue  
  
MSISDN:  
Account Number:  
Plan:  
Error Message:  
Timestamp (Within 2hrs Date & Time):  
Exact Issue:  
Comments:

---

## Row 375: Vodafone App | VF App - Unable to Register Email ID

### Ticket Type

Vodafone App

### General notes

Notes  
Please ensure below troubleshooting steps are checked with the customer.  
  
 1.  Check the OS version:  
  
        1. Compatible IOS version : IOS version should be 10.0 or greater for My Vodafone App to work.  
  
        2.  Compatible Android version : Android version should be 4.2 or greater for My Vodafone App to work  
  
2. Check if the phone is modified by external applications. If the phone has the below applications installed, inform the customer that the phone is not compatible with the MyVodafone App  
  
        1.  iPhone user :  
  
                  1.  Installer.  
  
               2.  Cydia.  
  
               3.  Icy.  
  
        2.  Android user :  
  
                  1.  Kinguser.  
  
               2.  SuperSu.  
  
3.   Does the customer have enough credit in this account?  
  
        1.  Customers accessing the app through Mobile Data may need to have some balance in their accounts in order to access it. If the customer does not have enough balance, please advise them to recharge.  
  
4.  Check for any Planned Maintenance or Unplanned outage affecting My Vodafone App (Directly or Indirectly) TO be updated as Common check for all tickets before proceeding further with System Validation.

### Issue

VF App - Unable to Register Email ID

### Sub-Issue

N/A

### Notes

Notes  
System Checks:  
  
1. MSISDN is Active  
  
2. SIM State is not Barred  
  
3. Installed Assets are Synced Properly in ODS Assets Notes  
Probing/Troubleshooting  
  
1. If MSISDN is Registered with email ID, then OTP will not be sent, and customer have to login with Password  
  
2. Is Customer Entering Correct Email ID  
  
3. What’s the Error Customer is Receiving  
  
4. On Which Exact Page or Step customer is getting Error  
  
5. Did customer already register the Same email ID with Other MSISDN (If yes, then advice to use other email Id or follow Unlink Email Guide)  
  
6. Customer should be connected to Mobile data.  
  
7. Date time should be selected automatic (Local Qatar Timing)  
  
8. VPN should be turned off.  
  
9. For iPhone; Ensure to guide customer to turn off Private Relay  
  
10. MVA app should be updated Version.  
  
11. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
  
12. For IOS: Please guide customer to switch lockdown mode off (Click here for details)  
  
13. For 5G & Fixed Numbers any OTP will be triggered to Notification Number (Ensure to Confirm if the Notification Number is Correct)  
  
CMT: Validate if MSISDN & Email ID is Linked

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Ticket Template  
  
Issue: VF App – Unable to Register Email ID  
  
MSISDN:  
  
(Mandatory)Email ID:  
  
(Mandatory)Latest Date & Timestamp of failure (Within 2hrs):  
  
Device name and model:  
  
Android or iOS Version:  
  
VF APP Version:  
  
(Mandatory)Exact Error Message:  
  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
  
Last time worked it properly(Date):  
  
Lockdown Mode deactivated - IOS only (Mandatory):  
  
Alternate contact number :  
  
Preferred Time for Callback (MANDATORY):  
  
Comments:  
  
Note: If MSISDN or email ID is already Registered with email ID or MSISDN, then advice customer to use other email Id or follow Unlink Email Guide

---

## Row 376: Vodafone App | VF App - Unlink Email ID

### Ticket Type

Vodafone App

### General notes

Notes  
Please ensure below troubleshooting steps are checked with the customer.  
  
 1.  Check the OS version:  
  
        1. Compatible IOS version : IOS version should be 10.0 or greater for My Vodafone App to work.  
  
        2.  Compatible Android version : Android version should be 4.2 or greater for My Vodafone App to work  
  
2. Check if the phone is modified by external applications. If the phone has the below applications installed, inform the customer that the phone is not compatible with the MyVodafone App  
  
        1.  iPhone user :  
  
                  1.  Installer.  
  
               2.  Cydia.  
  
               3.  Icy.  
  
        2.  Android user :  
  
                  1.  Kinguser.  
  
               2.  SuperSu.  
  
3.   Does the customer have enough credit in this account?  
  
        1.  Customers accessing the app through Mobile Data may need to have some balance in their accounts in order to access it. If the customer does not have enough balance, please advise them to recharge.  
  
4.  Check for any Planned Maintenance or Unplanned outage affecting My Vodafone App (Directly or Indirectly) TO be updated as Common check for all tickets before proceeding further with System Validation.

### Issue

VF App - Unlink Email ID

### Sub-Issue

N/A

### Notes

Notes  
System Checks:  
  
1. MSISDN is Active  
  
2. SIM State is not Barred  
  
3. Installed Assets are Synced Properly in ODS Assets  Notes  
Probing/Troubleshooting  
  
1. Perform security checks with the customer as per knowmax (Click here to view the details)  
  
2. Is customer getting error “Email ID Already Registered” or “MSISDN is already Registered” while trying to register his email Id or MSISDN  
  
Important Note: If a ticket is raised without completing the required security checks, or if the checks are incomplete, it may result in a fraud unlink request. In such cases, the agent will be held accountable, and disciplinary action may be taken.  
  
3. For IOS: Please guide customer to switch lockdown mode off (Click here for details)

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/AUnlink My Vodafone App Registered Email ID via Open UI (Click here to view the steps)  
  
The unlinking action will also clear all logged in sessions in MVA

---

## Row 377: Vodafone App | Primary number is not getting the notification to approve in MVA

### Ticket Type

Vodafone App

### General notes

Notes  
Please ensure below troubleshooting steps are checked with the customer.  
  
 1.  Check the OS version:  
  
        1. Compatible IOS version : IOS version should be 10.0 or greater for My Vodafone App to work.  
  
        2.  Compatible Android version : Android version should be 4.2 or greater for My Vodafone App to work  
  
2. Check if the phone is modified by external applications. If the phone has the below applications installed, inform the customer that the phone is not compatible with the MyVodafone App  
  
        1.  iPhone user :  
  
                  1.  Installer.  
  
               2.  Cydia.  
  
               3.  Icy.  
  
        2.  Android user :  
  
                  1.  Kinguser.  
  
               2.  SuperSu.  
  
3.   Does the customer have enough credit in this account?  
  
        1.  Customers accessing the app through Mobile Data may need to have some balance in their accounts in order to access it. If the customer does not have enough balance, please advise them to recharge.  
  
4.  Check for any Planned Maintenance or Unplanned outage affecting My Vodafone App (Directly or Indirectly) TO be updated as Common check for all tickets before proceeding further with System Validation.

### Issue

Primary number is not getting the notification to approve in MVA

### Sub-Issue

N/A

### Notes

N/A

### Source

Customer

### TT Category

Complaints

### Area

My Vodafone App

### Sub-Area

Others

### TT Template

TT Template  
Issue : Primary number is not getting the notification to approve in MVA  
Requester MSISDN#  
Approver MSISDN#  
Timestamp:  
App version#  
Device Platform: iOS/Android  
Device version:  
Screenshot:  
Contact Number:

---

## Row 378: Vodafone App | Request is approved by Primary user, but the action was not done

### Ticket Type

Vodafone App

### General notes

Notes  
Please ensure below troubleshooting steps are checked with the customer.  
  
 1.  Check the OS version:  
  
        1. Compatible IOS version : IOS version should be 10.0 or greater for My Vodafone App to work.  
  
        2.  Compatible Android version : Android version should be 4.2 or greater for My Vodafone App to work  
  
2. Check if the phone is modified by external applications. If the phone has the below applications installed, inform the customer that the phone is not compatible with the MyVodafone App  
  
        1.  iPhone user :  
  
                  1.  Installer.  
  
               2.  Cydia.  
  
               3.  Icy.  
  
        2.  Android user :  
  
                  1.  Kinguser.  
  
               2.  SuperSu.  
  
3.   Does the customer have enough credit in this account?  
  
        1.  Customers accessing the app through Mobile Data may need to have some balance in their accounts in order to access it. If the customer does not have enough balance, please advise them to recharge.  
  
4.  Check for any Planned Maintenance or Unplanned outage affecting My Vodafone App (Directly or Indirectly) TO be updated as Common check for all tickets before proceeding further with System Validation.

### Issue

Request is approved by Primary user, but the action was not done

### Sub-Issue

N/A

### Notes

N/A

### Source

Customer

### TT Category

Complaints

### Area

My Vodafone App

### Sub-Area

Others

### TT Template

TT Template  
Issue : Request is approved by Primary user, but the action was not done  
Requester MSISDN#  
Approver MSISDN#  
Timestamp:  
App version#  
Device Platform: iOS/Android  
Device version:  
Screenshot:  
Contact Number:

---

## Row 379: Vodafone World | Apple, Google (YouTube & DOB) and Huawei Discount not applied on Bill

### Ticket Type

Vodafone World

### General notes

N/A

### Issue

Apple, Google (YouTube & DOB) and Huawei Discount not applied on Bill

### Sub-Issue

N/A

### Notes

System Validation:  
1. Verify any recent order customer has requested to remove the discount before Bill generation.  
2. Verify any recent order of plan downgrade/change as this may result discount removal.  
3. Verify if recent order for suspension or barring as this may result discount removal or to miss the discount addition in bill.  
4. Verify bill in which discount was not reflected  
5.VF World Add On/App Credit Add On and App Credit Sure pay Bundle is present  
6. VF Billing should have been selected for DOB Billing  
Probing/Troubleshooting Steps:  
1. Check any recent orders created to modify the customer plan to confirm if the customer is still eligible for the discount.  
2. Verify that the original order when the discount was applied was configured/completed properly.  
3. Make sure that the order was completed before the bill cycle date (1st and 15th). Please note if order is completed after Bill Cycle then Discount will show in Unbilled Usage  
4. Check if the discount is reflected on installed assets & ODS Assets.  
5. If you see any discrepancy, please raise a trouble ticket

### Source

Customer

### TT Category

Complaints

### Area

Billing

### Sub-Area

Discount & Promotions

### TT Template

Issue: VW - DOB Discount Not Applied on Bill  
MSISDN:  
Plan:  
Account Number:  
Which VF World DOB Discount is Opted:  
Discount Amount:  
Bill Number (Discount not applied):  
Billing Cycle:  
Discount Order Number:  
Discount added before Bill Cycle Renewal:  
Comments:

---

## Row 380: Vodafone World | DOB Discount incorrect in Bill

### Ticket Type

Vodafone World

### General notes

N/A

### Issue

DOB Discount incorrect in Bill

### Sub-Issue

N/A

### Notes

System Validation:  
1. Check if the discount line item is correct in Installed Assets & ODS Assets  
2. Verify if the customer has requested to modified his Discount  
3. Verify what type of order & date of order request.  
4. Verify the discount in the bill and those shown in installed assets.  
5.  Verify incorrect bill and bill month.  
6.VF World Add On/App Credit Add On and App Credit Sure pay Bundle is present  
7. VF Billing should have been selected for DOB Billing  
  
Probing/Troubleshooting Steps:  
1. Check open UI Orders if their discount that was removed.  
2. Check any recent orders created to modify the discount prior to the incorrect discount on the bill.  
3. Check the net price of discount order to see if the price is correct or not.  
4. Check discount reflecting in installed assets and those shown on the Bill.  
5. If you see any discrepancy, please raise a trouble ticket.

### Source

Customer

### TT Category

Complaints

### Area

Billing

### Sub-Area

Discount & Promotions

### TT Template

Issue: VW DOB Discount Incorrect in Bill  
MSISDN:  
Plan:  
Account Number:  
Billing Cycle:  
Which VF World DOB Discount is Opted:  
Discount Amount:  
What Amount/Discount is showing Incorrectly:  
Date of Incorrect Charges:  
Bill number:  
Billing Profile:  
Comments:

---

## Row 381: Vodafone World | Snoonu/Uber/Karti (Xbox, PlayStation, Steam) Voucher is not working

### Ticket Type

Vodafone World

### General notes

N/A

### Issue

Snoonu/Uber/Karti (Xbox, PlayStation, Steam) Voucher is not working

### Sub-Issue

N/A

### Notes

System Validation:  
1. Voucher line item available in System  
2. Voucher is still eligible or not expired to use  
  
Probing/Troubleshooting Steps-Customer to check with below teams not agent  
Snoonu: Issues with Promo Code to be directed to Snoonu – customer should be redirected to Snoonu to get support  
Uber: Issues with Promo Code to be directed to Uber – customer should be redirected to Uber to get support  
Karti (Xbox, PlayStation, Steam): Issues with gaming vouchers code to be directed to KARTI - customer should be redirected to Karti to get support

### Source

N/A

### TT Category

N/A

### Area

N/A

### Sub-Area

N/A

### TT Template

N/A

---

## Row 382: Vodafone World | Unable to select VF World Benefit in App (facing error when subscribing to the benefit)

### Ticket Type

Vodafone World

### General notes

N/A

### Issue

Unable to select VF World Benefit in App (facing error when subscribing to the benefit)

### Sub-Issue

N/A

### Notes

System Validation:  
1. MSISDN is Active  
2. SIM State is not Barred  
3. Plan is eligible for VF World Benefits  
4. Installed Assets are Synced Properly in ODS Assets  
5. VF World line item is active in Installed Assets  
6. Voucher line item is active in Installed Assets  
  
Probing/Troubleshooting Steps:  
1. Is customer logged in with Correct MSISDN.  
2. On Which Exact Page or Step customer is checking the Vodafone World Benefits/Voucher for Vodafone World  
4. Customer should be connected to Mobile data.  
5. Date time should be selected automatic (Local Qatar Timing)  
6. VPN should be turned off.  
7. For iPhone; Ensure to guide customer to turn off Private Relay  
8. MVA app should be updated Version.  
9. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
10. For 5G & Fixed Numbers any OTP will be triggered to Notification Number (Ensure to Confirm if the Notification Number is Correct)

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Issue: VW- Unable to See/Select Benefits in App  
MSISDN:  
Email ID (If Logged in with Email ID):  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
Device name and model:  
Android or iOS Version:  
VF APP Version:  
(Mandatory)Exact Error Message:  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
(Mandatory)Which Offer Customer is unable to see or Accept:  
(Mandatory) Error Screenshot:  
Last time worked it properly(Date):  
Alternate contact number :  
Preferred Time for Callback (MANDATORY):  
Comments:

---

## Row 383: Vodafone World | Unable to View the VF World Section

### Ticket Type

Vodafone World

### General notes

N/A

### Issue

Unable to View the VF World Section

### Sub-Issue

N/A

### Notes

System Validation:  
1. MSISDN is Active  
2. SIM State is not Barred  
3. Plan is eligible for VF World Benefits  
4. Installed Assets are Synced Properly in ODS Assets  
5. VF World line item is active in Installed Assets  
6. Voucher line item is active in Installed Assets  
  
Probing/Troubleshooting Steps:  
1. Is customer logged in with Correct MSISDN.  
2. On Which Exact Page or Step customer is checking the Vodafone World Benefits/Voucher for Vodafone World  
4. Customer should be connected to Mobile data.  
5. Date time should be selected automatic (Local Qatar Timing)  
6. VPN should be turned off.  
7. For iPhone; Ensure to guide customer to turn off Private Relay  
8. MVA app should be updated Version.  
9. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
10. For 5G & Fixed Numbers any OTP will be triggered to Notification Number (Ensure to Confirm if the Notification Number is Correct)

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Issue: VW - Unable to View the VF World Section in VF App  
MSISDN:  
Email ID (If Logged in with Email ID):  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
Device name and model:  
Android or iOS Version:  
VF APP Version:  
(Mandatory)Exact Error Message:  
(Mandatory)On Which Exact Page or Step customer is trying to see the VF World benefits:  
(Mandatory) Error Screenshot:  
Last time worked it properly(Date):  
Alternate contact number :  
Preferred Time for Callback (MANDATORY):  
Comments:

---

## Row 384: Vodafone World | Opted in for another benefit but is not reflecting on App (Unsubscribed on current benefit and subscribed to new benefit)

### Ticket Type

Vodafone World

### General notes

N/A

### Issue

Opted in for another benefit but is not reflecting on App (Unsubscribed on current benefit and subscribed to new benefit)

### Sub-Issue

N/A

### Notes

System Validation:  
1. MSISDN is Active  
2. SIM State is not Barred  
3. Installed Assets are Synced Properly in ODS Assets  
4. VF World line item is active in Installed Assets  
5. Voucher line item is active in Installed Assets  
6.VF Billing should have been selected for DOB Billing  
  
Probing/Troubleshooting Steps:  
1. Is customer logged in with Correct MSISDN.  
2. On Which Exact Page or Step customer is checking the Vodafone World Benefits/Voucher for Vodafone World  
4. Customer should be connected to Mobile data.  
5. Date time should be selected automatic (Local Qatar Timing)  
6. VPN should be turned off.  
7. For iPhone; Ensure to guide customer to turn off Private Relay  
8. MVA app should be updated Version.  
9. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
10. For 5G & Fixed Numbers any OTP will be triggered to Notification Number (Ensure to Confirm if the Notification Number is Correct)

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Issue: VW - Updated Voucher/DOB Not Reflecting in App (end date not Updated)  
MSISDN:  
Email ID (If Logged in with Email ID):  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
Device name and model:  
Android or iOS Version:  
VF APP Version:  
(Mandatory)Exact Error Message:  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
(Mandatory)Which Offer Customer is unable to see:  
(Mandatory) Error Screenshot:  
Last time worked it properly(Date):  
Alternate contact number :  
Preferred Time for Callback (MANDATORY):  
Comments:

---

## Row 385: Vodafone World | Opted in for another benefit but is not reflecting on App (Unsubscribed on current benefit and subscribed to new benefit)

### Ticket Type

Vodafone World

### General notes

N/A

### Issue

Opted in for another benefit but is not reflecting on App (Unsubscribed on current benefit and subscribed to new benefit)

### Sub-Issue

N/A

### Notes

System Validation:  
1. MSISDN is Active  
2. SIM State is not Barred  
3. Installed Assets are Synced Properly in ODS Assets  
4. VF World line item is active in Installed Assets  
5. Voucher line item is active in Installed Assets  
6.VF Billing should have been selected for DOB Billing  
  
Probing/Troubleshooting Steps:  
1. Logged in with Correct MSISDN  
2. Which Feature or Service is not working  
3. Which Journey customer followed  
4. On Which Exact Page or Step customer is getting Error  
5. What’s the Error Customer is Receiving  
6. Customer should be connected to Mobile data.  
7. Date time should be selected automatic (Local Timing)  
8. VPN should be turned off.  
9. MVA app should be updated Version.  
10. Once the OTP is generated, customer need to wait for 10 Mins.  
11. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
12. Customer need to select the correct option (Postpaid/Fixed)  
13. For Fixed Line connection login into fixed connection

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Issue: VW - Selected Benefits not added in Open UI  
MSISDN:  
Primary MSISDN:  
Email ID (If Logged in with Email ID):  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
Device name and model:  
Android or iOS Version:  
VF APP Version:  
(Mandatory)Exact Error Message:  
(Mandatory)Which VF World Benefits is not Showing in System:  
(Mandatory) Latest Timestamp When customer Opeted the VF World:  
(Mandatory) Screenshot of the Voucher Opted in MVA:  
Last time worked it properly(Date):  
Alternate contact number :  
Preferred Time for Callback (MANDATORY):  
Comments:

---

## Row 386: Vodafone World | Benefit Selected on App but not reflected in Open UI (Order to add or change benefit not present)

### Ticket Type

Vodafone World

### General notes

N/A

### Issue

Benefit Selected on App but not reflected in Open UI (Order to add or change benefit not present)

### Sub-Issue

N/A

### Notes

System Validation:  
1. MSISDN is Active  
2. SIM State is not Barred  
3. Installed Assets are Synced Properly in ODS Assets  
4. Customer to be eligible for the specific service or feature  
5. VF World line item is active in Installed Assets  
6. Voucher line item is active in Installed Assets  
7. VF Billing should have been selected for DOB Billing  
  
Probing/Troubleshooting Steps:  
1. Is customer logged in with Correct MSISDN.  
2. On Which Exact Page or Step customer is checking the Vodafone World Benefits/Voucher for Vodafone World  
4. Customer should be connected to Mobile data.  
5. Date time should be selected automatic (Local Qatar Timing)  
6. VPN should be turned off.  
7. For iPhone; Ensure to guide customer to turn off Private Relay  
8. MVA app should be updated Version.  
9. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
10. For 5G & Fixed Numbers any OTP will be triggered to Notification Number (Ensure to Confirm if the Notification Number is Correct)

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Issue: VW - Old Voucher still shown in new Billing Cycle  
MSISDN:  
Email ID (If Logged in with Email ID):  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
Device name and model:  
Android or iOS Version:  
VF APP Version:  
(Mandatory)Exact Error Message:  
(Mandatory)On Which Exact Page or Step customer is seeing the Voucher:  
(Mandatory) Which Voucher Customer Changed:  
(Mandatory) Which New Voucher Customer Opted:  
(Mandatory) Error Screenshot:  
Last time worked it properly(Date):  
Alternate contact number :  
Preferred Time for Callback (MANDATORY):  
Comments:

---

## Row 387: Vodafone World | Unable to see Voucher or Error on Voucher View Screen

### Ticket Type

Vodafone World

### General notes

N/A

### Issue

Unable to see Voucher or Error on Voucher View Screen

### Sub-Issue

N/A

### Notes

System Validation:  
1. MSISDN is Active  
2. SIM State is not Barred  
3. Plan is eligible for VF World Benefits  
4. Installed Assets are Synced Properly in ODS Assets  
5. VF World line item is active in Installed Assets  
6. Voucher line item is active in Installed Assets  
7. VF Billing should have been selected for DOB Billing  
  
Probing/Troubleshooting Steps:  
1. Is customer logged in with Correct MSISDN.  
2. On Which Exact Page or Step customer is checking the Vodafone World Benefits/Voucher for Vodafone World  
4. Customer should be connected to Mobile data.  
5. Date time should be selected automatic (Local Qatar Timing)  
6. VPN should be turned off.  
7. For iPhone; Ensure to guide customer to turn off Private Relay  
8. MVA app should be updated Version.  
9. Clear cache and cookies from app information (For android : Click on App information \\ For IOS : Setting - General Setting -App -App information)  
10. For 5G & Fixed Numbers any OTP will be triggered to Notification Number (Ensure to Confirm if the Notification Number is Correct)

### Source

Customer

### TT Category

Complaints

### Area

Vodafone App

### Sub-Area

Others

### TT Template

Issue: VW- Unable to see Voucher or Voucher View Screen Error  
MSISDN:  
Email ID (If Logged in with Email ID):  
(Mandatory)Latest Date & Timestamp of recent Try (Within 2hrs):  
Device name and model:  
Android or iOS Version:  
VF APP Version:  
(Mandatory)Exact Error Message:  
(Mandatory)On Which Exact Page or Step customer is getting Error:  
(Mandatory)Which Offer Customer is unable to see or Accept:  
(Mandatory) Error Screenshot:  
Last time worked it properly(Date):  
Alternate contact number :  
Preferred Time for Callback (MANDATORY):  
Comments:

---

## Row 388: Voice/SMS/Data | Data | Can't Use Mobile Data

### Ticket Type

Voice/SMS/Data

### General notes

Check if there is any outage in the service or the area customer in   
Check first if there is a billing bar or admin bar ( Click here for more details)  
Ask the customer if they changed their settings for “Show My Caller ID”.  
If so, they need to ask the customer to Always Show Number or Network Default.     
For android :ask the customer to Always Show Number or Network Default

### Issue

Data

### Sub-Issue

Can't Use Mobile Data

### Notes

System Checks  
• Is there an outage (planned –unplanned)   
• Barring Check  
Check if the number is active in the system. If it is active, proceed with the steps below:  
• Check if the customer has any barring in the assets  
  If customer has any barring in the assets (Admin Bar, Collection Bar (OG Bar) or Suspension), advise them accordingly i.e. pay their Bill (Click here for more details)  
• Check the Network View for any barring  
  If the customer has any barring in the Network View, check for notes (public notes and activities) regarding the barring and advise the customer accordingly  
• Check the SIM State on Surepay View  
  If the status is Barred PREACTIVE or CEDBPREACTIVE, if so, advise the customer to make a recharge and make a chargeable event.  
   
•     Check if the customer has enough balance to use data.  
  
annot Use Mobile Data – Handset  
  
Note: If the customer is using a 5G CPE/4G Device and not a handset, please use the correct TT Guide for Home Internet.  
  
Ask the customer if he is using a new phone, make sure that the SIM is inserted properly and if the customer is using a dual SIM that they are using the correct SIM.  
  
Probing Questions  
  
         ·       Slow Data or Cannot Use Data at all?  
  
   o   Check if the customer is able to use data but the connection is slow.  
  
   o   If customer is not able to use data at all, please proceed with the next step  
  
        ·       On All applications or just one app?  
  
   o   Check if the customer is able to use data on all or just one app  
  
   o   If only on one app, ask the customer to check Cellular Data Options from the settings and ensure that the app is allowed to connect via mobile data; otherwise contact the app support.  
  
   o   If customer is not able to use data at all, please proceed with the next step  
  
        ·       Signal Presence or Strength  
  
   o   Ask the customer if there is a weak or strong signal presence on the handset.  
  
   o   Suggestion: If there is no signal or the signal, presence is weak, use the Network    Coverage Ticket Guide instead.  
  
        ·       Balance Check  
  
   o   Check if the customer has enough credits to use data, if not advise to recharge  
  
   o   Check if the recharge includes Data Credits, if not advise customer to recharge with appropriately  
  
        ·       Barring Check  
  
   o   Check for any barring or suspension on the assets (Click here for more details)  
  
   o   Status of the assets should show active (no suspension or barring), if they are not active check activity history and advise customer accordingly  
  
   o   Check for any networking barring in the Billing Profile  
  
        ·       Check if Voice Calls are working  
  
   o   Ask the customer if they can make voice calls  
  
  §  No- check if the account has been activated completely in the system – check if there are any Open or Failed orders. Raise ticket for any Failed Order  
  
  §  Yes – if customer is able to make voice calls move to the next step  
  
           ·       Location Details  
  
    o   Was the customer able to use data in this area before?  
  
    o   Is this happening in one location only or on all locations?  
  
    o   Is it happening indoors or outdoors?  
  
    o   Try to use data in another location.  
  
          ·       Phone Restart  
  
    o   Has the phone been restarted since the issue started happening? It may help restarting it.  
  
    o   Suggestion: Restart the Phone  
  
Troubleshooting Steps  
  
It is best to ask the customer if they have an alternate contact number you can call them before starting the troubleshooting steps as some of these steps requires the customer to disconnect from the call. If the customer has alternate contact number, call the customer on that number:  
  
        ·       Check Phone settings   
  
   o   Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
  
   o   Restart the device  
  
        ·       Check network settings  
  
   o   Reset your network settings. Go to Settings > General > Reset > Reset Network Settings. This will reset current saved settings, including Wi-Fi, Mobile Data and Bluetooth  
  
   o   Switch to a different network band. Go to Settings > Cellular > Cellular Data Options > Enable LTE and turn off Enable LTE, 4G (this option will depend on your carrier and device model)  
  
       ·       Check APN settings  
  
   o   For iPhone Users  
  
  §  Reset the network settings  
  
   o   For Android users  
  
  §  Go to Settings.  
  
  §  Select Connections or in other Handsets it can be as Wifi and Networks.  
  
  §  Select Mobile Networks option  
  
  §  Select Access Points Names option  
  
  §  Select VFQ Mobile Internet Option  
  
  §  Select the APN option it should show web.vodafone.com.qa (If blank – Please ask to add manual as web.vodafone.com.qa)  
  
        ·       Replicate the issue in another handset if available  
  
   o   Replication (try SIM card in another handset).  
  
   
  
   o   If customer is able to use Data using other devices, the issue is possibly due to a device error-check with the device manufacturer  
  
If customer is not able to use data after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Data

### Sub-Area

Mobile Internet

### TT Template

Issue: Cannot use Mobile Data (Handset)  
  
MSISDN:  
  
Plan:  
  
Current Balance:  
  
SPEND LIMIT (Postpaid):  
  
Are voice calls working (Yes/No):  
  
Is this happening on one app or all app?  
  
Apps customer is trying to access:  
  
Website customer is trying to access (Mandatory, please specify):  
  
Is there a barring on the account (Yes or No):  
  
What is the presence/ strength of signal?:  
  
Radio Access Type / network (4G, 5G):  
  
Date/Time the service last worked last (Mandatory):  
  
Handset Model being used by the Customer (Mandatory):  
  
Did the customer try a different Handset (Yes/No)?:  
  
Did the service work in a different Handset (Yes/No)?:  
  
Error message if any:  
  
Preferred Time for Callback (MANDATORY) :  
  
Location (Provide at least one Street Address & Landmark - Mandatory):  
  
Building Number:  
  
Zone Number:  
  
Street Number: Summary of Steps/Troubleshooting done:  
  
Comments (MANDATORY):

---

## Row 389: Voice/SMS/Data | Data | Cannot Use out of bundle (Data)

### Ticket Type

Voice/SMS/Data

### General notes

Check if there is any outage in the service or the area customer in   
Check first if there is a billing bar or admin bar ( Click here for more details)  
Ask the customer if they changed their settings for “Show My Caller ID”.  
If so, they need to ask the customer to Always Show Number or Network Default.     
For android :ask the customer to Always Show Number or Network Default

### Issue

Data

### Sub-Issue

Cannot Use out of bundle (Data)

### Notes

System Checks  
1. Check spend limit & credit limit.  
2. Check timestamp of the recent attempt.  
4. Check network view if there is any Barring or not  
3. Check the exact type of complaint.  
- If it is network related issue - please follow Network Coverage TT guide  
  
Probing  
1. Ask the service customer is unable to use out-of-bundle.  
2. Ask if all services work if customer uses in-bundle credits.  
3. Ask the error message customer gets when using the service.  
4. Ask customer to increase Bill Limit if not set sufficient for the usage.  
  
1. Please proceed with below troubleshooting steps given that all services (Voice/SMS/Data) work using in-bundle credits. Otherwise, please follow Usage Related Issues TT guide for troubleshooting steps for a specific service which does not work.  
2. Check installed assets for any active OG bars.  
3. Check spend limit of the customer by:  
- Clicking on Spend Limit line item in installed assets.  
- Highlight spend limit and under attributes, you will see the spend limit value.  
NOTE: If there is no spend limit line item in installed assets, it means that spend limit is open/unlimited.  
4. Then, cross-check the out-of-bundle usages customer has already consumed in unbilled usages and calculate if customer has still enough balance to use out-of bundle service.  
5. Cross-check credit limit as well if customer has still enough balance to use OOB by:  
- Checking the current outstanding balance of the customer and see if outstanding balance is less than the credit limit.  
6. And if so but unable to use OOB still, please raise a TT.

### Source

Customer

### TT Category

Complaints

### Area

Data

### Sub-Area

Mobile Internet

### TT Template

Issue: Cannot use Out-of-bundle (Data)  
MSISDN:  
Plan:  
GROUP ID/Account Number (if owner or not):  
SPEND LIMIT:  
CREDIT LIMIT:  
Add-Ons:  
Which service does not work (Voice/SMS/Data)?  
Do all services work using in-bundle credits (Yes/No)?  
Date/Time the service last worked:  
Date/Time of last attempt (fresh timestamp):  
Error message:  
Admin bar check:  
Is the customer having enough Balance to go on out-of-bundle (Yes/No)?:  
Is the customer’s remaining Credit Limit / Spend Limit is greater than the service cost (Yes/No)?:  
NOTE:  
Remaining Credit Limit = Account Credit Limit - Total Outstanding Balance  
Remaining Spend Limit = MSISDN Spent Limit - MSISDN Airtime Usage  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 390: Voice/SMS/Data | Call | Cannot Make Local Calls to All Numbers

### Ticket Type

Voice/SMS/Data

### General notes

Check if there is any outage in the service or the area customer in   
Check first if there is a billing bar or admin bar ( Click here for more details)  
Ask the customer if they changed their settings for “Show My Caller ID”.  
If so, they need to ask the customer to Always Show Number or Network Default.     
For android :ask the customer to Always Show Number or Network Default

### Issue

Call

### Sub-Issue

Cannot Make Local Calls to All Numbers

### Notes

System Checks  
   
Balance Check  
   o   Check if the customer has enough credits to make calls, if not advice to take addon  
   o   Check if Voice calls are included in the price plan, if not advice the customer to change the plan or buy add-ons allowing voice calls  
   o   Check if the customer has enough spend limit/credit limit to make out of bundle calls, if not advise the customer accordingly  
   
Barring Check  
    o   Check for any barring or suspension on the assets (Click here for more details)  
    o   Status of the assets should show active (no suspension or barring), if they are not active check activity history and advise customer accordingly  
    o   Check for any networking barring in the Billing Profile  
    o   Outgoing calls should not be barred, if there is a barring, raise a ticket  
  
Check-up Steps and Probing Questions  
  
SIM Card Check: Ask the customer if they are using a dual sim capable handset, check if the correct Vodafone SIM is inserted and being used on the device  
  
Probing  
  
·       Signal Presence or Strength  
  
      o   Ask the customer if there is a weak or strong signal presence on the handset.  
  
     o   Suggestion: If there is no signal or the signal, presence is weak, use the Network Ticket Guide instead.  
  
          ·       All numbers or just one number  
  
      o   Is it happening for local calls or international calls or for both? If it is for all numbers, please use the correct TT Guide for “Cannot make both Local and International Calls to any number”  
  
     o   If it is happening for all local calls, ask the customer for sample numbers and take note of the numbers  
  
        ·       Additional Probing Questions  
  
     o   Did it ever work before?  
  
     o   When was it working last?  
  
     o   Is it happening only on one location or on all location?  
  
     o   Are you getting any error message?   
  
Troubleshooting Steps  
  
Check device settings and handset compatibility to make sure device is not set to 3G ( 3G Sunset ) click here to view the steps , if the settings were set correctly and issue still persists then follow below TS.  
  
It is best to ask the customer if they have an alternate contact number you can call them before starting the troubleshooting steps as some of these steps requires the customer to disconnect from the call. If the customer has alternate contact number, call the customer on that number:  
  
        ·       Check if the number is dialed correctly  
  
     o   Advice the customer to dial the number manually not from phonebook  
  
       ·       Check Phone settings  
  
     o   Switch off Data from the handset and try to make calls (please ask customer to turn it back on afterwards)  
  
     o   Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
  
     o Turn Lockdown Mode off. Please guide customer to switch lockdown mode off as 4G doesn’t work when this is ON for security reasons. (Click here for details)  
  
     o   Restart the device  
  
       ·       Check network settings  
  
    o   Reset your network settings. Go to Settings > General > Reset > Reset Network Settings. This will reset current saved settings, including Wi-Fi, Mobile Data and Bluetooth  
  
    o   Switch to a different network band. Go to Settings > Cellular > Cellular Data Options > Enable LTE and turn off Enable LTE, 4G (this option will depend on your carrier and device model)  
  
    o   Try to make or receive calls in another location.  
  
        ·       Replicate the issue in another handset if available  
  
     o   Replication (try SIM card in another handset).  
  
     o   If customer is able to make calls using other devices, the issue is possibly due to a device error-check with the device manufacturer  
  
     o   If customer is not able to make calls after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Voice

### Sub-Area

Voice - Local

### TT Template

Issue: Can’t Make Local Calls  
  
MSISDN:  
  
SPEND LIMIT (For postpaid plans):  
  
Current Balance:  
  
Admin bar check:  
  
Mobile Type:  
  
Manufacturer and Model:  
  
Is the customer unable to call specific VFQ Number or all numbers?  
  
Is the customer has issue with (Ooredoo Numbers) : Please specify  
  
Exact Error message the customer hears when making calls:  
  
Latest Timestamp of the Call failed (MANDATORY):  
  
Sample Numbers (2 samples) MANDATORY:  
  
Preferred Time for Callback:  
  
Alternate Number:  
  
Comments (MANDATORY):

---

## Row 391: Voice/SMS/Data | Call | Cannot make International calls only

### Ticket Type

Voice/SMS/Data

### General notes

Check if there is any outage in the service or the area customer in   
Check first if there is a billing bar or admin bar ( Click here for more details)  
Ask the customer if they changed their settings for “Show My Caller ID”.  
If so, they need to ask the customer to Always Show Number or Network Default.     
For android :ask the customer to Always Show Number or Network Default

### Issue

Call

### Sub-Issue

Cannot make International calls only

### Notes

System Checks  
   
Balance Check  
   o   Check if the customer has enough credits to make calls, if not advice to take addon  
   o   Check if Voice calls are included in the price plan, if not advice the customer to change the plan or buy add-ons allowing voice calls  
   o   Check if the customer has enough spend limit/credit limit to make out of bundle calls, if not advise the customer accordingly  
   
Barring Check  
    o   Check for any barring or suspension on the assets (Click here for more details)  
    o   Status of the assets should show active (no suspension or barring), if they are not active check activity history and advise customer accordingly  
    o   Check for any networking barring in the Billing Profile  
    o   Outgoing calls should not be barred, if there is a barring, raise a ticket  
  
Check-up Steps and Probing Questions  
  
SIM Card Check: Ask the customer if they are using a dual sim capable handset, check if the correct Vodafone SIM is inserted and being used on the device  
  
Probing  
  
·       Signal Presence or Strength  
  
      o   Ask the customer if there is a weak or strong signal presence on the handset.  
  
     o   Suggestion: If there is no signal or the signal, presence is weak, use the Network Ticket Guide instead.  
  
          ·       All numbers or just one number  
  
      o   Is it happening for local calls or international calls or for both? If it is for all numbers, please use the correct TT Guide for “Cannot make both Local and International Calls to any number”  
  
     o   If it is happening for all local calls, ask the customer for sample numbers and take note of the numbers  
  
        ·       Additional Probing Questions  
  
     o   Did it ever work before?  
  
     o   When was it working last?  
  
     o   Is it happening only on one location or on all location?  
  
     o   Are you getting any error message?   
  
Troubleshooting Steps  
  
Check device settings and handset compatibility to make sure device is not set to 3G ( 3G Sunset ) click here to view the steps , if the settings were set correctly and issue still persists then follow below TS.  
  
It is best to ask the customer if they have an alternate contact number you can call them before starting the troubleshooting steps as some of these steps requires the customer to disconnect from the call. If the customer has alternate contact number, call the customer on that number:  
  
        ·       Check if the number is dialed correctly  
  
     o   Advice the customer to dial the number manually not from phonebook  
  
       ·       Check Phone settings  
  
     o   Switch off Data from the handset and try to make calls (please ask customer to turn it back on afterwards)  
  
     o   Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
  
     o Turn Lockdown Mode off. Please guide customer to switch lockdown mode off as 4G doesn’t work when this is ON for security reasons. (Click here for details)  
  
     o   Restart the device  
  
       ·       Check network settings  
  
    o   Reset your network settings. Go to Settings > General > Reset > Reset Network Settings. This will reset current saved settings, including Wi-Fi, Mobile Data and Bluetooth  
  
    o   Switch to a different network band. Go to Settings > Cellular > Cellular Data Options > Enable LTE and turn off Enable LTE, 4G (this option will depend on your carrier and device model)  
  
    o   Try to make or receive calls in another location.  
  
        ·       Replicate the issue in another handset if available  
  
     o   Replication (try SIM card in another handset).  
  
     o   If customer is able to make calls using other devices, the issue is possibly due to a device error-check with the device manufacturer  
  
     o   If customer is not able to make calls after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Voice

### Sub-Area

Voice - International

### TT Template

Issue: Can’t Make International Calls only   
  
MSISDN:  
  
SPEND LIMIT (For postpaid plans):  
  
Current Balance:  
  
Mobile Type:  
  
Manufacturer and Model:  
  
Admin bar check:  
  
Is the customer unable to call specific number or in General?  
  
Exact Error message the customer hears when making call:  
  
Destination Country Name MANDATORY:  
  
Destination Sample Numbers (2 samples) MANDATORY:  
  
Latest Timestamp of the Call failed (MANDATORY):  
  
Preferred Time for Callback:  
  
Alternate Number:  
  
Comments (MANDATORY):

---

## Row 392: Voice/SMS/Data | Call | International Calls- Voice Quality Issue

### Ticket Type

Voice/SMS/Data

### General notes

Check if there is any outage in the service or the area customer in   
Check first if there is a billing bar or admin bar ( Click here for more details)  
Ask the customer if they changed their settings for “Show My Caller ID”.  
If so, they need to ask the customer to Always Show Number or Network Default.     
For android :ask the customer to Always Show Number or Network Default

### Issue

Call

### Sub-Issue

International Calls- Voice Quality Issue

### Notes

System Checks  
   
Balance Check  
   o   Check if the customer has enough credits to make calls, if not advice to take addon  
   o   Check if Voice calls are included in the price plan, if not advice the customer to change the plan or buy add-ons allowing voice calls  
   o   Check if the customer has enough spend limit/credit limit to make out of bundle calls, if not advise the customer accordingly  
   
Barring Check  
    o   Check for any barring or suspension on the assets (Click here for more details)  
    o   Status of the assets should show active (no suspension or barring), if they are not active check activity history and advise customer accordingly  
    o   Check for any networking barring in the Billing Profile  
    o   Outgoing calls should not be barred, if there is a barring, raise a ticket  
  
Check-up Steps and Probing Questions  
  
SIM Card Check: Ask the customer if they are using a dual sim capable handset, check if the correct Vodafone SIM is inserted and being used on the device  
  
Probing  
  
·       Signal Presence or Strength  
  
      o   Ask the customer if there is a weak or strong signal presence on the handset.  
  
     o   Suggestion: If there is no signal or the signal, presence is weak, use the Network Ticket Guide instead.  
  
          ·       All numbers or just one number  
  
      o   Is it happening for local calls or international calls or for both? If it is for all numbers, please use the correct TT Guide for “Cannot make both Local and International Calls to any number”  
  
     o   If it is happening for all local calls, ask the customer for sample numbers and take note of the numbers  
  
        ·       Additional Probing Questions  
  
     o   Did it ever work before?  
  
     o   When was it working last?  
  
     o   Is it happening only on one location or on all location?  
  
     o   Are you getting any error message?   
  
Troubleshooting Steps  
  
Check device settings and handset compatibility to make sure device is not set to 3G ( 3G Sunset ) click here to view the steps , if the settings were set correctly and issue still persists then follow below TS.  
  
It is best to ask the customer if they have an alternate contact number you can call them before starting the troubleshooting steps as some of these steps requires the customer to disconnect from the call. If the customer has alternate contact number, call the customer on that number:  
  
        ·       Check if the number is dialed correctly  
  
     o   Advice the customer to dial the number manually not from phonebook  
  
       ·       Check Phone settings  
  
     o   Switch off Data from the handset and try to make calls (please ask customer to turn it back on afterwards)  
  
     o   Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
  
     o Turn Lockdown Mode off. Please guide customer to switch lockdown mode off as 4G doesn’t work when this is ON for security reasons. (Click here for details)  
  
     o   Restart the device  
  
       ·       Check network settings  
  
    o   Reset your network settings. Go to Settings > General > Reset > Reset Network Settings. This will reset current saved settings, including Wi-Fi, Mobile Data and Bluetooth  
  
    o   Switch to a different network band. Go to Settings > Cellular > Cellular Data Options > Enable LTE and turn off Enable LTE, 4G (this option will depend on your carrier and device model)  
  
    o   Try to make or receive calls in another location.  
  
        ·       Replicate the issue in another handset if available  
  
     o   Replication (try SIM card in another handset).  
  
     o   If customer is able to make calls using other devices, the issue is possibly due to a device error-check with the device manufacturer  
  
     o   If customer is not able to make calls after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Voice

### Sub-Area

Voice - Quality

### TT Template

Voice-4 International Calls-Voice Quality Issue  
  
MSISDN:  
B number (sample number that the customer tried to call and did not connect)(Mandatory):  
Exact Error message the customer hears when making calls:  
Is the customer facing the error in other locations? Yes or No:  
Is the customer facing issue with all international Numbers or Specific Number?:  
From how long customer is facing this Issue:  
Has the phone been restarted after the issue is encountered Yes or No:  
Handset Model:  
Handset Signal Presence/Strength (How many bars):  
Radio Access Type / network (4G):  
Date/Time the service last worked (Mandatory):  
Timestamp of the recent failed call attempt(Mandatory):  
Location/Zone of the Customer(Mandatory):  
B Party Country & City Name (Mandatory):  
B Party Operator name:  
Preferred Time for Callback (MANDATORY) :  
Alternate Contact Number:  
Summary of troubleshooting done:  
Comments (MANDATORY):

---

## Row 393: Voice/SMS/Data | Call | Cannot make local and International calls to any number

### Ticket Type

Voice/SMS/Data

### General notes

Check if there is any outage in the service or the area customer in   
Check first if there is a billing bar or admin bar ( Click here for more details)  
Ask the customer if they changed their settings for “Show My Caller ID”.  
If so, they need to ask the customer to Always Show Number or Network Default.     
For android :ask the customer to Always Show Number or Network Default

### Issue

Call

### Sub-Issue

Cannot make local and International calls to any number

### Notes

System Checks  
   
Balance Check  
   o   Check if the customer has enough credits to make calls, if not advice to take addon  
   o   Check if Voice calls are included in the price plan, if not advice the customer to change the plan or buy add-ons allowing voice calls  
   o   Check if the customer has enough spend limit/credit limit to make out of bundle calls, if not advise the customer accordingly  
   
Barring Check  
    o   Check for any barring or suspension on the assets (Click here for more details)  
    o   Status of the assets should show active (no suspension or barring), if they are not active check activity history and advise customer accordingly  
    o   Check for any networking barring in the Billing Profile  
    o   Outgoing calls should not be barred, if there is a barring, raise a ticket  
  
Check-up Steps and Probing Questions  
  
SIM Card Check: Ask the customer if they are using a dual sim capable handset, check if the correct Vodafone SIM is inserted and being used on the device  
  
Probing  
  
·       Signal Presence or Strength  
  
      o   Ask the customer if there is a weak or strong signal presence on the handset.  
  
     o   Suggestion: If there is no signal or the signal, presence is weak, use the Network Ticket Guide instead.  
  
          ·       All numbers or just one number  
  
      o   Is it happening for local calls or international calls or for both? If it is for all numbers, please use the correct TT Guide for “Cannot make both Local and International Calls to any number”  
  
     o   If it is happening for all local calls, ask the customer for sample numbers and take note of the numbers  
  
        ·       Additional Probing Questions  
  
     o   Did it ever work before?  
  
     o   When was it working last?  
  
     o   Is it happening only on one location or on all location?  
  
     o   Are you getting any error message?   
  
Troubleshooting Steps  
  
Check device settings and handset compatibility to make sure device is not set to 3G ( 3G Sunset ) click here to view the steps , if the settings were set correctly and issue still persists then follow below TS.  
  
It is best to ask the customer if they have an alternate contact number you can call them before starting the troubleshooting steps as some of these steps requires the customer to disconnect from the call. If the customer has alternate contact number, call the customer on that number:  
  
        ·       Check if the number is dialed correctly  
  
     o   Advice the customer to dial the number manually not from phonebook  
  
       ·       Check Phone settings  
  
     o   Switch off Data from the handset and try to make calls (please ask customer to turn it back on afterwards)  
  
     o   Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
  
     o Turn Lockdown Mode off. Please guide customer to switch lockdown mode off as 4G doesn’t work when this is ON for security reasons. (Click here for details)  
  
     o   Restart the device  
  
       ·       Check network settings  
  
    o   Reset your network settings. Go to Settings > General > Reset > Reset Network Settings. This will reset current saved settings, including Wi-Fi, Mobile Data and Bluetooth  
  
    o   Switch to a different network band. Go to Settings > Cellular > Cellular Data Options > Enable LTE and turn off Enable LTE, 4G (this option will depend on your carrier and device model)  
  
    o   Try to make or receive calls in another location.  
  
        ·       Replicate the issue in another handset if available  
  
     o   Replication (try SIM card in another handset).  
  
     o   If customer is able to make calls using other devices, the issue is possibly due to a device error-check with the device manufacturer  
  
     o   If customer is not able to make calls after moving the SIM Card in another handset, please raise a ticket

### Source

Customer

### TT Category

Complaints

### Area

Voice

### Sub-Area

Voice - General

### TT Template

Voice-6 Cannot make Local and International Calls to any Number  
  
MSISDN:  
  
B number (sample number that the customer tried to call and did not connect):  
  
Destination Country:  
  
Does the customer have enough balance to make calls: Yes/No:  
  
Is the customer able to make local calls yes or no:  
  
Is the customer able to make international local calls (other destinations Yes or No):  
  
Exact Error message the customer hears when making calls:  
  
Is the customer facing the error in other locations? Yes or No:  
  
Has the phone been restarted after the issue is encountered Yes or No:  
  
Handset Model:  
  
Handset Signal Presence/Strength (How many bars):  
  
Radio Access Type / network (4G):  
  
Date/Time the service last worked last (Mandatory):  
  
Timestamp of the recent failed call attempt:  
  
Location Details (Mandatory)  
  
Building Number:  
  
Zone Number:  
  
Street Number:  
  
Preferred Time for Callback (MANDATORY) :  
  
Alternate Contact Number:  
  
Additional Information:  
  
Comments (MANDATORY):

---

## Row 394: Voice/SMS/Data | Data | Can't use mobile data

### Ticket Type

Voice/SMS/Data

### General notes

Check if there is any outage in the service or the area customer in   
Check first if there is a billing bar or admin bar ( Click here for more details)  
Ask the customer if they changed their settings for “Show My Caller ID”.  
If so, they need to ask the customer to Always Show Number or Network Default.     
For android :ask the customer to Always Show Number or Network Default

### Issue

Data

### Sub-Issue

Can't use mobile data

### Notes

Notes  
System Checks  
• Is there an outage (planned –unplanned)   
• Barring Check  
Check if the number is active in the system. If it is active, proceed with the steps below:  
• Check if the customer has any barring in the assets  
  If customer has any barring in the assets (Admin Bar, Collection Bar (OG Bar) or Suspension), advise them accordingly i.e. pay their Bill (Click here for more details)  
• Check the Network View for any barring  
  If the customer has any barring in the Network View, check for notes (public notes and activities) regarding the barring and advise the customer accordingly  
• Check the SIM State on Surepay View  
  If the status is Barred PREACTIVE or CEDBPREACTIVE, if so, advise the customer to make a recharge and make a chargeable event.  
   
•     Check if the customer has enough balance to use data.Notes  
Cannot Use Mobile Data – HandsetNotes  
Troubleshooting Steps  
  
It is best to ask the customer if they have an alternate contact number you can call them before starting the troubleshooting steps as some of these steps requires the customer to disconnect from the call. If the customer has alternate contact number, call the customer on that number:  
  
        ·       Check Phone settings   
  
   o   Turn Airplane Mode on and off. Go to Settings and turn on Airplane Mode, wait five seconds, then turn it off.  
  
   o   Restart the device  
  
        ·       Check network settings  
  
   o   Reset your network settings. Go to Settings > General > Reset > Reset Network Settings. This will reset current saved settings, including Wi-Fi, Mobile Data and Bluetooth  
  
   o   Switch to a different network band. Go to Settings > Cellular > Cellular Data Options > Enable LTE and turn off Enable LTE, 4G (this option will depend on your carrier and device model)  
  
       ·       Check APN settings  
  
   o   For iPhone Users  
  
  §  Reset the network settings  
  
   o   For Android users  
  
  §  Go to Settings.  
  
  §  Select Connections or in other Handsets it can be as Wifi and Networks.  
  
  §  Select Mobile Networks option  
  
  §  Select Access Points Names option  
  
  §  Select VFQ Mobile Internet Option  
  
  §  Select the APN option it should show web.vodafone.com.qa (If blank – Please ask to add manual as web.vodafone.com.qa)  
  
        ·       Replicate the issue in another handset if available  
  
   o   Replication (try SIM card in another handset).  
  
   
  
   o   If customer is able to use Data using other devices, the issue is possibly due to a device error-check with the device manufacturer  
  
If customer is not able to use data after moving the SIM Card in another handset, please raise a ticket  
  
Note: If the customer is using a 5G CPE/4G Device and not a handset, please use the correct TT Guide for Home Internet.  
  
Ask the customer if he is using a new phone, make sure that the SIM is inserted properly and if the customer is using a dual SIM that they are using the correct SIM.  
  
Probing Questions  
  
         ·       Slow Data or Cannot Use Data at all?  
  
   o   Check if the customer is able to use data but the connection is slow.  
  
   o   If customer is not able to use data at all, please proceed with the next step  
  
        ·       On All applications or just one app?  
  
   o   Check if the customer is able to use data on all or just one app  
  
   o   If only on one app, ask the customer to check Cellular Data Options from the settings and ensure that the app is allowed to connect via mobile data; otherwise contact the app support.  
  
   o   If customer is not able to use data at all, please proceed with the next step  
  
        ·       Signal Presence or Strength  
  
   o   Ask the customer if there is a weak or strong signal presence on the handset.  
  
   o   Suggestion: If there is no signal or the signal, presence is weak, use the Network    Coverage Ticket Guide instead.  
  
        ·       Balance Check  
  
   o   Check if the customer has enough credits to use data, if not advise to recharge  
  
   o   Check if the recharge includes Data Credits, if not advise customer to recharge with appropriately  
  
        ·       Barring Check  
  
   o   Check for any barring or suspension on the assets (Click here for more details)  
  
   o   Status of the assets should show active (no suspension or barring), if they are not active check activity history and advise customer accordingly  
  
   o   Check for any networking barring in the Billing Profile  
  
        ·       Check if Voice Calls are working  
  
   o   Ask the customer if they can make voice calls  
  
  §  No- check if the account has been activated completely in the system – check if there are any Open or Failed orders. Raise ticket for any Failed Order  
  
  §  Yes – if customer is able to make voice calls move to the next step  
  
           ·       Location Details  
  
    o   Was the customer able to use data in this area before?  
  
    o   Is this happening in one location only or on all locations?  
  
    o   Is it happening indoors or outdoors?  
  
    o   Try to use data in another location.  
  
          ·       Phone Restart  
  
    o   Has the phone been restarted since the issue started happening? It may help restarting it.  
  
    o   Suggestion: Restart the Phone

### Source

Customer

### TT Category

Complaints

### Area

Data

### Sub-Area

Mobile Internet

### TT Template

Issue: Cannot use Mobile Data (Handset)  
  
MSISDN:  
  
Plan:  
  
Current Balance:  
  
SPEND LIMIT (Postpaid):  
  
Are voice calls working (Yes/No):  
  
Is this happening on one app or all app?  
  
Apps customer is trying to access:  
  
Website customer is trying to access (Mandatory, please specify):  
  
Is there a barring on the account (Yes or No):  
  
What is the presence/ strength of signal?:  
  
Radio Access Type / network (4G, 5G):  
  
Date/Time the service last worked last (Mandatory):  
  
Handset Model being used by the Customer (Mandatory):  
  
Did the customer try a different Handset (Yes/No)?:  
  
Did the service work in a different Handset (Yes/No)?:  
  
Error message if any:  
  
Preferred Time for Callback (MANDATORY) :  
  
Location (Provide at least one Street Address & Landmark - Mandatory):  
  
Building Number:  
  
Zone Number:  
  
Street Number: Summary of Steps/Troubleshooting done:  
  
Comments (MANDATORY):

---

## Row 395: Voice/SMS/Data | Call | Cannot use out of bundle (Data)

### Ticket Type

Voice/SMS/Data

### General notes

Check if there is any outage in the service or the area customer in   
Check first if there is a billing bar or admin bar ( Click here for more details)  
Ask the customer if they changed their settings for “Show My Caller ID”.  
If so, they need to ask the customer to Always Show Number or Network Default.     
For android :ask the customer to Always Show Number or Network Default

### Issue

Call

### Sub-Issue

Cannot use out of bundle (Data)

### Notes

Notes  
System Checks  
1. Check spend limit & credit limit.  
2. Check timestamp of the recent attempt.  
4. Check network view if there is any Barring or not  
3. Check the exact type of complaint.  
- If it is network related issue - please follow Network Coverage TT guideNotes  
Probing  
1. Ask the service customer is unable to use out-of-bundle.  
2. Ask if all services work if customer uses in-bundle credits.  
3. Ask the error message customer gets when using the service.  
4. Ask customer to increase Bill Limit if not set sufficient for the usage.Notes  
1. Please proceed with below troubleshooting steps given that all services (Voice/SMS/Data) work using in-bundle credits. Otherwise, please follow Usage Related Issues TT guide for troubleshooting steps for a specific service which does not work.  
2. Check installed assets for any active OG bars.  
3. Check spend limit of the customer by:  
- Clicking on Spend Limit line item in installed assets.  
- Highlight spend limit and under attributes, you will see the spend limit value.  
NOTE: If there is no spend limit line item in installed assets, it means that spend limit is open/unlimited.  
4. Then, cross-check the out-of-bundle usages customer has already consumed in unbilled usages and calculate if customer has still enough balance to use out-of bundle service.  
5. Cross-check credit limit as well if customer has still enough balance to use OOB by:  
- Checking the current outstanding balance of the customer and see if outstanding balance is less than the credit limit.  
6. And if so but unable to use OOB still, please raise a TT.

### Source

Customer

### TT Category

Complaints

### Area

Data

### Sub-Area

Mobile Internet

### TT Template

Issue: Cannot use Out-of-bundle (Data)  
MSISDN:  
Plan:  
GROUP ID/Account Number (if owner or not):  
SPEND LIMIT:  
CREDIT LIMIT:  
Add-Ons:  
Which service does not work (Voice/SMS/Data)?  
Do all services work using in-bundle credits (Yes/No)?  
Date/Time the service last worked:  
Date/Time of last attempt (fresh timestamp):  
Error message:  
Admin bar check:  
Is the customer having enough Balance to go on out-of-bundle (Yes/No)?:  
Is the customer’s remaining Credit Limit / Spend Limit is greater than the service cost (Yes/No)?:  
NOTE:  
Remaining Credit Limit = Account Credit Limit - Total Outstanding Balance  
Remaining Spend Limit = MSISDN Spent Limit - MSISDN Airtime Usage  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 396: Voice/SMS/Data | SMS | Can't receive local SMS

### Ticket Type

Voice/SMS/Data

### General notes

Check if there is any outage in the service or the area customer in   
Check first if there is a billing bar or admin bar ( Click here for more details)  
Ask the customer if they changed their settings for “Show My Caller ID”.  
If so, they need to ask the customer to Always Show Number or Network Default.     
For android :ask the customer to Always Show Number or Network Default

### Issue

SMS

### Sub-Issue

Can't receive local SMS

### Notes

Notes  
Probing  
1. Is this your first time to receive an SMS using this particular handset?  
2. Has the customer received an SMS from the same number before?  
3. Is the customer experiencing other issues? (i.e. Calls, MMS, Data)  
4. Is the customer having trouble receiving SMS from other local and international numbers or just a specific number?  
5. Can the customer send an SMS to the same destination, where he can’t receive an SMS from?Notes  
Troubleshooting Steps  
1. Check if the customer is able to send himself a TXT.  
2. If the issue happening with international Texts only?  
3. Make sure the customer is trying by entering 00 once and the + sign once again.  
4. Advice the customer to try entering the number manually not to select it from the phonebook.  
5. Check MCN (+97477922222) and Message Center Number in use. Click here to view the steps.  
6. Manual reset.  
7. Check that “Reply via Same Centre” is selected to NO.  
8. Select network manually.  
9. Switch network mode to GSM.  
10. Hard Reset.  
11. Replication (try SIM card in another handset).

### Source

Customer

### TT Category

Complaints

### Area

SMS

### Sub-Area

SMS - Local

### TT Template

Issue: Can't receive Local SMS  
  
MSISDN:  
  
SPEND LIMIT (For postpaid plans):  
  
Current Balance:  
  
Mobile Type:  
  
Manufacturer and Model:  
  
SIM is not barred (Yes or No):  
  
Message Centre has been confirmed (Yes or No):  
  
Date/Time the service last worked:  
  
Is the customer unable to receive SMS to a Specific number or to all numbers?  
  
Error if Sending SMS failed:  
  
Latest Timestamp of the failed SMS (MANDATORY):  
  
Sample Numbers (2 samples) MANDATORY:  
  
Preferred Time for Callback:  
  
Alternate Number:  
  
Comments (MANDATORY):

---

## Row 397: Voice/SMS/Data | SMS | Can't receive Local & International SMS

### Ticket Type

Voice/SMS/Data

### General notes

Check if there is any outage in the service or the area customer in   
Check first if there is a billing bar or admin bar ( Click here for more details)  
Ask the customer if they changed their settings for “Show My Caller ID”.  
If so, they need to ask the customer to Always Show Number or Network Default.     
For android :ask the customer to Always Show Number or Network Default

### Issue

SMS

### Sub-Issue

Can't receive Local & International SMS

### Notes

Notes  
Probing  
1. Is this your first time to receive an SMS using this particular handset?  
2. Has the customer received an SMS from the same number before?  
3. Is the customer experiencing other issues? (i.e. Calls, MMS, Data)  
4. Is the customer having trouble receiving SMS from other local and international numbers or just a specific number?  
5. Can the customer send an SMS to the same destination, where he can’t receive an SMS from?Notes  
Troubleshooting Steps  
1. Check if the customer is able to send himself a TXT.  
2. If the issue happening with international Texts only?  
3. Make sure the customer is trying by entering 00 once and the + sign once again.  
4. Advice the customer to try entering the number manually not to select it from the phonebook.  
5. Check MCN (+97477922222) and Message Center Number in use. Click here to view the steps.  
6. Manual reset.  
7. Check that “Reply via Same Centre” is selected to NO.  
8. Select network manually.  
9. Switch network mode to GSM.  
10. Hard Reset.  
11. Replication (try SIM card in another handset).

### Source

Customer

### TT Category

Complaints

### Area

SMS

### Sub-Area

SMS

### TT Template

Issue: Can't receive Local & International SMS  
MSISDN:  
Plan:  
Account Number :  
SPEND LIMIT (for postpaid plans):  
Add-Ons:  
Current Balance:  
SIM Number:  
Mobile Type:  
Manufacturer and Model:  
2nd Phone model:  
Alternate Number:  
Date/Time the service last worked:  
Customer has Coverage (Yes or No):  
Radio Access Type / network (4G, 5G)  
Presence of signal / strength:  
SIM is not barred(Yes or No):  
Had the Phone turned Off and On (Yes or No):?  
Message Centre has been confirmed (+97477922222) (Yes or No):  
Is the customer always able to make a call before sending SMS to the affected number?:  
Is the customer unable to receive SMS from a Specific number, Specific network or in General?: (please specify)  
Date & Time of last SMS received- provide Originating and Destination number (Mandatory):  
Numbers, Network which SMS cannot be received from (Mandatory):  
Originating Country:  
Used another phone (Note: Make this the last step of troubleshooting):  
Was there any communicated outages (Yes/No)?:  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 398: Voice/SMS/Data | SMS | Can't receive International SMS

### Ticket Type

Voice/SMS/Data

### General notes

Check if there is any outage in the service or the area customer in   
Check first if there is a billing bar or admin bar ( Click here for more details)  
Ask the customer if they changed their settings for “Show My Caller ID”.  
If so, they need to ask the customer to Always Show Number or Network Default.     
For android :ask the customer to Always Show Number or Network Default

### Issue

SMS

### Sub-Issue

Can't receive International SMS

### Notes

Notes  
Probing  
1. Is this your first time to receive an SMS using this particular handset?  
2. Has the customer received an SMS from the same number before?  
3. Is the customer experiencing other issues? (i.e. Calls, MMS, Data)  
4. Is the customer having trouble receiving SMS from other local and international numbers or just a specific number?  
5. Can the customer send an SMS to the same destination, where he can’t receive an SMS from?Notes  
Troubleshooting Steps  
1. Check if the customer is able to send himself a TXT.  
2. If the issue happening with international Texts only?  
3. Make sure the customer is trying by entering 00 once and the + sign once again.  
4. Advice the customer to try entering the number manually not to select it from the phonebook.  
5. Check MCN (+97477922222) and Message Center Number in use. Click here to view the steps.  
6. Manual reset.  
7. Check that “Reply via Same Centre” is selected to NO.  
8. Select network manually.  
9. Switch network mode to GSM.  
10. Hard Reset.  
11. Replication (try SIM card in another handset).

### Source

Customer

### TT Category

Complaints

### Area

SMS

### Sub-Area

SMS - International

### TT Template

Issue: Can't receive International SMS  
  
MSISDN:  
  
SPEND LIMIT (For postpaid plans):  
  
Current Balance:  
  
Mobile Type:  
  
Manufacturer and Model:  
  
SIM is not barred (Yes or No):  
  
Is the customer unable to send SMS to a Specific International number or all numbers?  
  
Message Centre has been confirmed (Yes or No):  
  
Error if Sending SMS failed:  
  
Is the format used correctly with country code by the Sender?  
  
Was the customer able to receive SMS before?  
  
Origin Country Name (MANDATORY):  
  
Origin number - 2 samples (MANDATORY):  
  
Latest Timestamp of the failed SMS (MANDATORY):  
  
Preferred Time for Callback:  
  
Alternate Number:  
  
Comments (MANDATORY):

---

## Row 399: Voice/SMS/Data | SMS | Can't send local SMS

### Ticket Type

Voice/SMS/Data

### General notes

Check if there is any outage in the service or the area customer in   
Check first if there is a billing bar or admin bar ( Click here for more details)  
Ask the customer if they changed their settings for “Show My Caller ID”.  
If so, they need to ask the customer to Always Show Number or Network Default.     
For android :ask the customer to Always Show Number or Network Default

### Issue

SMS

### Sub-Issue

Can't send local SMS

### Notes

Notes  
System Checks  
  
Balance Check  
   o   Check if the customer has enough credits to make calls, if not advice to take addon  
   o   Check if Voice calls are included in the price plan, if not advice the customer to change the plan or buy add-ons allowing voice calls  
   o   Check if the customer has enough spend limit/credit limit to Send out of bundle SMS, if not advise the customer accordingly  
  
Barring Check  
    o   Check for any barring or suspension on the assets (Click here for more details)  
    o   Status of the assets should show active (no suspension or barring), if they are not active check activity history and advise customer accordingly  
    o   Check for any networking barring in the Billing Profile  
    o   Outgoing calls should not be barred, if there is a barring, raise a ticketNotes  
Troubleshooting Steps  
1. Check if the customer is able to send himself a TXT.  
2. If the issue happening with international Texts only?  
3. Make sure the customer is trying by entering 00 once and the + sign once again.  
4. Advice the customer to try entering the number manually not to select it from the phonebook.  
5. Check MCN (+97477922222) and Message Center Number in use. Click here to view the steps.  
6. Manual reset.  
7. Check that “Reply via Same Centre” is selected to NO.  
8. Select network manually.  
9. Switch network mode to GSM.  
10. Hard Reset.  
11. Replication (try SIM card in another handset).

### Source

Customer

### TT Category

Complaints

### Area

SMS

### Sub-Area

SMS - Local

### TT Template

Issue: Can't send Local SMS  
  
MSISDN:  
  
SPEND LIMIT (For postpaid plans):  
  
Current Balance:  
  
Mobile Type:  
  
Manufacturer and Model:  
  
Message Centre has been confirmed (Yes or No):  
  
SIM is not barred (Yes or No):  
  
Date/Time the service last worked:  
  
Is the customer unable to send SMS to a Specific number or to all numbers?  
  
Error if Sending SMS failed:  
  
Latest Timestamp of the failed SMS (MANDATORY):  
  
Sample Numbers which customer tried to send (2 samples) MANDATORY:  
  
Preferred Time for Callback:  
  
Alternate Number:  
  
Comments (MANDATORY):

---

## Row 400: Voice/SMS/Data | SMS | Can't send International SMS

### Ticket Type

Voice/SMS/Data

### General notes

Check if there is any outage in the service or the area customer in   
Check first if there is a billing bar or admin bar ( Click here for more details)  
Ask the customer if they changed their settings for “Show My Caller ID”.  
If so, they need to ask the customer to Always Show Number or Network Default.     
For android :ask the customer to Always Show Number or Network Default

### Issue

SMS

### Sub-Issue

Can't send International SMS

### Notes

Notes  
System Checks  
  
Balance Check  
   o   Check if the customer has enough credits to make calls, if not advice to take addon  
   o   Check if Voice calls are included in the price plan, if not advice the customer to change the plan or buy add-ons allowing voice calls  
   o   Check if the customer has enough spend limit/credit limit to Send out of bundle SMS, if not advise the customer accordingly  
  
Barring Check  
    o   Check for any barring or suspension on the assets (Click here for more details)  
    o   Status of the assets should show active (no suspension or barring), if they are not active check activity history and advise customer accordingly  
    o   Check for any networking barring in the Billing Profile  
    o   Outgoing calls should not be barred, if there is a barring, raise a ticketNotes  
Troubleshooting Steps  
1. Check if the customer is able to send himself a TXT.  
2. If the issue happening with international Texts only?  
3. Make sure the customer is trying by entering 00 once and the + sign once again.  
4. Advice the customer to try entering the number manually not to select it from the phonebook.  
5. Check MCN (+97477922222) and Message Center Number in use. Click here to view the steps.  
6. Manual reset.  
7. Check that “Reply via Same Centre” is selected to NO.  
8. Select network manually.  
9. Switch network mode to GSM.  
10. Hard Reset.  
11. Replication (try SIM card in another handset).

### Source

Customer

### TT Category

Complaints

### Area

SMS

### Sub-Area

SMS - International

### TT Template

Issue: Can't Send International SMS  
  
MSISDN:  
  
SPEND LIMIT (For postpaid plans):  
  
Current Balance:  
  
Mobile Type:  
  
Manufacturer and Model:  
  
SIM is not barred (Yes or No):  
  
Is the customer unable to send SMS to a Specific International number or all numbers? :  
  
Message Centre has been confirmed (Yes or No):  
  
Error if Sending SMS failed:  
  
Is the format used correctly with country code?  
  
Was the customer able to send SMS before?  
  
Destination Country Name MANDATORY:  
  
Destination number (2 samples) MANDATORY:  
  
Latest Timestamp of the failed SMS (MANDATORY):  
  
Preferred Time for Callback:  
  
Alternate Number:  
  
   
  
Comments (MANDATORY):

---

## Row 401: Voice/SMS/Data | SMS | Can't send Local and International SMS

### Ticket Type

Voice/SMS/Data

### General notes

Check if there is any outage in the service or the area customer in   
Check first if there is a billing bar or admin bar ( Click here for more details)  
Ask the customer if they changed their settings for “Show My Caller ID”.  
If so, they need to ask the customer to Always Show Number or Network Default.     
For android :ask the customer to Always Show Number or Network Default

### Issue

SMS

### Sub-Issue

Can't send Local and International SMS

### Notes

Notes  
System Checks  
  
Balance Check  
   o   Check if the customer has enough credits to make calls, if not advice to take addon  
   o   Check if Voice calls are included in the price plan, if not advice the customer to change the plan or buy add-ons allowing voice calls  
   o   Check if the customer has enough spend limit/credit limit to Send out of bundle SMS, if not advise the customer accordingly  
  
Barring Check  
    o   Check for any barring or suspension on the assets (Click here for more details)  
    o   Status of the assets should show active (no suspension or barring), if they are not active check activity history and advise customer accordingly  
    o   Check for any networking barring in the Billing Profile  
    o   Outgoing calls should not be barred, if there is a barring, raise a ticketNotes  
Troubleshooting Steps  
1. Check if the customer is able to send himself a TXT.  
2. If the issue happening with international Texts only?  
3. Make sure the customer is trying by entering 00 once and the + sign once again.  
4. Advice the customer to try entering the number manually not to select it from the phonebook.  
5. Check MCN (+97477922222) and Message Center Number in use. Click here to view the steps.  
6. Manual reset.  
7. Check that “Reply via Same Centre” is selected to NO.  
8. Select network manually.  
9. Switch network mode to GSM.  
10. Hard Reset.  
11. Replication (try SIM card in another handset).

### Source

Customer

### TT Category

Complaints

### Area

SMS

### Sub-Area

SMS

### TT Template

Issue: Can't send Local & International SMS  
MSISDN:  
Plan:  
Account Number:  
SPEND LIMIT (For postpaid plans):  
Add-Ons:  
Current Balance:  
SIM Number:  
Mobile Type:  
Manufacturer and Model:  
2nd Phone model:  
Alternate Number:  
Date/Time the service last worked:  
Customer has Coverage (Yes or No):  
Radio Access Type / network (4G, 5G)  
Presence of signal / strength  
SIM is not barred(Yes or No):  
Had the Phone turned Off and On (Yes or No):?  
Message Centre has been confirmed (+97477922222) (Yes or No):  
Error if Sending SMS failed:  
Is the customer always able to make a call before sending SMS to the affected number?:  
Is the customer unable to send SMS to a Specific number, Specific network or in General?: (please specify)  
Can the customer send local SMS?:  
Date & Time of last SMS sent - provide Originating and Destination number (Mandatory):  
What are MSISDN, Country and Network which SMS cannot be sent to (Mandatory):  
Used another phone (Note: Make this the last step of troubleshooting):  
Was their any communicated outages (Yes/No)?:  
Preferred Time for Callback (MANDATORY) :  
Comments (MANDATORY):

---

## Row 402: Voice/SMS/Data | SMS | Can't receive OTP SMS (Unrelated to Vodafone OTPs)

### Ticket Type

Voice/SMS/Data

### General notes

Check if there is any outage in the service or the area customer in   
Check first if there is a billing bar or admin bar ( Click here for more details)  
Ask the customer if they changed their settings for “Show My Caller ID”.  
If so, they need to ask the customer to Always Show Number or Network Default.     
For android :ask the customer to Always Show Number or Network Default

### Issue

SMS

### Sub-Issue

Can't receive OTP SMS (Unrelated to Vodafone OTPs)

### Notes

Notes  
Probing  
1.     Is this your first time to receive an OTP SMS using this particular handset?  
  
2.     Has the customer received an OTP SMS before?  
  
3.     Is the customer experiencing other issues? (i.e. Calls, MMS, Data)Notes  
If customer not able to receive OTP SMSs from banks/apps/services (unrelated to Vodafone OTPs), advise him to perform the following troubleshooting steps  
  
   
  
Troubleshooting Steps  
  
   
  
Signal Presence or Strength  
  
   
  
Check if there is a weak or strong signal presence on the handset. How many signal bars do you see?  
  
   
  
1.If the customer has 1-2 signal bars, then it’s a possible network issue, please use the Network Troubleshooting Guide  
  
   
  
2. If the customer has good signal strength, proceed in refreshing the network by doing the following: ·  
  
    ·        Airplane Mode: Turn airplane mode on and off to refresh the network  
  
    ·        Phone Restart: Restart the phone to reset network settings  
  
   
  
Check SMS Blocker/Spam  
  
   
  
    ·        Some phones have SMS blocking features or third-party apps that may block OTP messages. Check if the sender is blocked  
  
    ·        Unblock the sender  
  
   
  
Is this happening on all applications or just one app?  
  
   
  
One App Only  
  
   
  
Step 1: If this is happening on one app only; please ask the customer to uninstall and install the app  
  
   
  
Step 2: Clear cache and cookies from app information (For android: Click on App information \\ For IOS: Setting - General Setting -App -App information)  
  
   
  
Step 3. Ask the customer to make sure to enter the number correctly as mistyping the number can cause delivery failure  
  
   
  
Resend OTP: Try requesting the OTP again after a few minutes  
  
Typical Timeframe to Receive OTP:  30 seconds to 2 minutes and up to 10 minutes depending on the provider   
  
   
  
All Apps and SMSs (not receiving any SMS at all)  
  
   
  
1. If this is happening on all APPs and SMSs, please use the Cannot Receive SMS Troubleshooting Guide  
  
   
  
2. Ensure that the message center number is set correctly (+97477922222) and Message Center Number in use

### Source

Customer

### TT Category

Complaints

### Area

SMS

### Sub-Area

SMS - Local/SMS International

### TT Template

Issue: Cannot receive OTP SMS (Local or International)  
  
MSISDN:  
  
Plan:  
  
Mobile Type:  
  
Manufacturer and Model:  
  
OTP Sender/App Name:  
  
Is this happening on all Apps or one App only?  
  
Is this the first time using this app (Yes or No)?  
  
Is this a Local app or International App (Mandatory):  
  
Exact Date/Time customer requested for OTP (Mandatory):  
  
APP Originating Country name (If International):  
  
App Uninstall & Re-Install (Yes/No) (Mandatory) :  
  
Preferred Time for Callback (MANDATORY):  
  
Alternate Contact Number (If available)  
  
Comments (MANDATORY):

---

## Row 403: WIFI/MIFI/MBB/GigaHome 4G | No internet

### Ticket Type

WIFI/MIFI/MBB/GigaHome 4G

### General notes

N/A

### Issue

No internet

### Sub-Issue

N/A

### Notes

Notes  
Key point to remember:  
If you are creating a ticket related to Home Internet and 4G Related, always select the correct Area and Sub-Area.  
Make sure to Submit the ticket so that it will be routed to the right queue.  
1-1611832411524.pngNotes  
Probing:  
1. Verify when was the last time he was able to use mobile data.  
2. Verify if data services have been activated previously for the subscriber.  
3. Verify current balance if customer has enough balance to use mobile data.  
4. Verify any recent order customer has requested to modify his plan.  
5. Verify date/time when did this issue start to happen?  
6. Verify how frequent the problem is.  
7. Verify if this is happening with all of his numbers or friends' numbers.  
8. Verify the error message customer gets when trying to browse.  
9. Verify What type of complaint (Slow Data Performance/No Internet)?  
- If it is network related issue - pleae follow Network Coverage TT guide.  
10. Verify location of the customer when trying to use mobile data.  
11. Verify timestamp of the recent failed attempt.  
Troubleshooting Steps:  
1. Check RTB if the customer has enough balance to use mobile internet.  
3. Check any recent orders created to modify the customer plan prior to this issue.  
4. Check installed assets and orders for Admin Bar (Click here for more details)  
- If admin bar is active, remove it (after verification) by raising order through e-configurator.  
- Otherwise, proceed with the next steps.  
4. Check activities raised in regards to this issue (It might have been barred for security reason).  
6. Make sure that mobile data is turned on.  
7. Select network manually.  
8. Manual reset.  
9. Hard Reset.  
10. Replication (try SIM card in another handset).  
11. Please ensure to check the SIP settings (mandatory) - STEPS TO CHECK SIP SETTINGS [PASSWORD:12345678]  
12. Raise TT

### Source

Customer

### TT Category

Complaints

### Area

Home Internet 4G

### Sub-Area

Broadband - Internet Not Working.

### TT Template

MSISDN:  
Plan:  
Account Number:  
SPEND LIMIT (Postpaid):  
Add-Ons:  
Current Balance:  
Admin Bar Check:  
SIM Number:  
Handset Model being used by the Customer (Mandatory):  
(This will determine which APN the customer could possibly be using i.e WAP, WEB, BlackBerry)  
Does the customer have Internet Settings (Yes/No)?:  
Did the customer try a different Handset (Yes/No)?:  
Frequency of the problem:  
Date/Time the service last worked last (Mandatory):  
Timestamp (Mandatory):  
Browser type used: (i.e. Firefox, Internet explorer, Android , Opera, Safari, etc.)  
Website customer trying to access (Mandatory, please specify):  
Error message if any:  
What is the presence/ strength of signal?  
Network Mode (4G/3G)  
Did the customer turn off (if it was under dual 4G mode) and then tried again?  
Location (Provide at least one Street Address & Landmark - Mandatory):  
Alternate Contact number:  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):

---

## Row 404: WIFI/MIFI/MBB/GigaHome 4G | Calls

### Ticket Type

WIFI/MIFI/MBB/GigaHome 4G

### General notes

N/A

### Issue

Calls

### Sub-Issue

N/A

### Notes

Notes  
Probing:  
1. Verify current balance if customer has enough balance to make calls.  
2. Verify any recent order customer has requested to modify his plan  
3. Verify if customer is not able to make local, international calls or both.  
4. Verify date/time when did this issue start to happen?  
5. Verify how frequent the problem is.  
6. Verify if this is happening with all numbers or specific numbers only.  
7. Verify the error message customer gets when making calls.  
8. Verify What type of complaint (dropped call, number unreachable)?  
- If it is network related issue - please follow Network Coverage TT guide.  
9. Verify location of the customer when trying to make the call.  
10. Verify recipient details (Location, B-Number).  
11. Verify timestamp of the recent failed call attempt.  
   
  
Troubleshooting Steps:  
   
  
Local Calls  
1. Check RTB if the customer has enough balance to make local calls.  
2. Check any recent orders created to modify the customer plan prior to this issue.  
3. Check installed assets and orders for Admin Bar (Click here for more details)  
- If admin bar is active, remove it (after verification) by raising order through e-configurator.  
- Otherwise, proceed with the next steps.  
4. Guide the customer to cancel all network barrings on his phone settings. (NOTE: Steps vary what type of Handset customer is using)  
5. Check activities raised in regards to this issue (It might have been barred for security reason).  
6. Manual reset.  
7. Hard Reset.  
8. Replication (try SIM card in another handset).  
9. Deactivate CLIR (Calling Line Identification Restriction)  
10. Please ensure to check the SIP settings (mandatory) - STEPS TO CHECK SIP SETTINGS [PASSWORD:12345678]  
11. Raise TT.  
   
  
International Calls  
1. Check RTB if the customer has enough balance to make international calls.  
2. Make sure that the country customer is calling is included in the INTL minutes balance.  
3. Check any recent orders created to modify the customer plan prior to this issue.  
4. Check installed assets and orders for Admin Bar.  
- If admin bar is active, remove it (after verification) by raising order through e-configurator.  
- Otherwise, proceed with the next steps.  
5. Guide the customer to cancel all network barrings on his phone settings. (NOTE: Steps vary what type of Handset customer is using)  
6. Check activities raised in regards to this issue (It might have been barred for security reason).  
7. Check if the customer is using the correct country code.  
8. Advice the customer to try dialing by 00 once and the + sign once again.  
9. Advice the customer to dial the number manually not from phonebook.  
10. Select network manually.  
11. Switch network mode to GSM.  
12. Manual reset.  
13. Hard Reset.  
14. Replication (try SIM card in another handset).  
15. Deactivate CLIR (Calling Line Identification Restriction)  
16 Please ensure to check the SIP settings (mandatory) - STEPS TO CHECK SIP SETTINGS [PASSWORD:12345678]  
17. Raise TT.  
   
  
DEACTIVATING CLIR (Calling Line Identification Restriction)  
For Samsung (Android Ver 5.0 and above): Settings--Applications--Phone--More Settings--Show My Caller ID--Network Default  
For Samsung (Android Ver 5.0 and below): Settings—Call Settings—Additional Settings-- Show My Caller ID--Network Default  
For Other Android Phone:  Open Phone—Settings—Disable Caller ID by Google.  
For Iphones: dial *#31# and CLIR will automatically be deactivated.  
PLEASE NOTE:  
- Proactively check for any communicated temporary outage. If there is, advise the customer with the current ourage and please DO NOT raise TT.  
- As an extra mile you can check with the customer if he bought this handset from outside Qatar as it might be locked to another service provider and should be unlocked from there end.

### Source

Customer

### TT Category

Complaints

### Area

Voice Calling issue

### Sub-Area

N/A

### TT Template

Issue: Cannot Make Calls.  
MSISDN:  
Plan:  
Account Number:  
SPEND LIMIT (Postpaid):  
Add-Ons:  
Current Balance:  
Admin Bar Check:  
SIM Number:  
Mobile Type:  
Manufacturer:  
Model:  
2nd Phone Model:  
Handset Signal Presence/Strength:  
Radio Access Type / network (4G):  
Frequency of the problem:  
Alternate Contact Number:  
Date/Time the service last worked last (Mandatory):  
Timestamp (Mandatory):  
Exact Error message:  
Location of the customer:  
Recipient details (Location, B-Number):  
Was the CLIR deactivated (Yes/No)?:  
Alternate Contact number:  
Preferred Time for Callback (MANDATORY):  
Comments (MANDATORY):  
  
Mandatory Information:

---

## Row 405: WIFI/MIFI/MBB/GigaHome 4G | Slow Data Perfromance

### Ticket Type

WIFI/MIFI/MBB/GigaHome 4G

### General notes

N/A

### Issue

Slow Data Perfromance

### Sub-Issue

N/A

### Notes

Notes  
Probing:  
1. Verify current balance if customer has enough balance to make calls.  
2. Verify any recent order customer has requested to modify his plan  
3. Verify if customer is not able to make local, international calls or both.  
4. Verify date/time when did this issue start to happen?  
5. Verify how frequent the problem is.  
6. Verify if this is happening with all numbers or specific numbers only.  
7. Verify the error message customer gets when making calls.  
8. Verify What type of complaint (dropped call, number unreachable)?  
- If it is network related issue - please follow Network Coverage TT guide.  
9. Verify location of the customer when trying to make the call.  
10. Verify recipient details (Location, B-Number).  
11. Verify timestamp of the recent failed call attempt.  
   
  
Troubleshooting Steps:  
   
  
Local Calls  
1. Check RTB if the customer has enough balance to make local calls.  
2. Check any recent orders created to modify the customer plan prior to this issue.  
3. Check installed assets and orders for Admin Bar (Click here for more details)  
- If admin bar is active, remove it (after verification) by raising order through e-configurator.  
- Otherwise, proceed with the next steps.  
4. Guide the customer to cancel all network barrings on his phone settings. (NOTE: Steps vary what type of Handset customer is using)  
5. Check activities raised in regards to this issue (It might have been barred for security reason).  
6. Manual reset.  
7. Hard Reset.  
8. Replication (try SIM card in another handset).  
9. Deactivate CLIR (Calling Line Identification Restriction)  
10. Please ensure to check the SIP settings (mandatory) - STEPS TO CHECK SIP SETTINGS [PASSWORD:12345678]  
11. Raise TT.  
   
  
International Calls  
1. Check RTB if the customer has enough balance to make international calls.  
2. Make sure that the country customer is calling is included in the INTL minutes balance.  
3. Check any recent orders created to modify the customer plan prior to this issue.  
4. Check installed assets and orders for Admin Bar.  
- If admin bar is active, remove it (after verification) by raising order through e-configurator.  
- Otherwise, proceed with the next steps.  
5. Guide the customer to cancel all network barrings on his phone settings. (NOTE: Steps vary what type of Handset customer is using)  
6. Check activities raised in regards to this issue (It might have been barred for security reason).  
7. Check if the customer is using the correct country code.  
8. Advice the customer to try dialing by 00 once and the + sign once again.  
9. Advice the customer to dial the number manually not from phonebook.  
10. Select network manually.  
11. Switch network mode to GSM.  
12. Manual reset.  
13. Hard Reset.  
14. Replication (try SIM card in another handset).  
15. Deactivate CLIR (Calling Line Identification Restriction)  
16 Please ensure to check the SIP settings (mandatory) - STEPS TO CHECK SIP SETTINGS [PASSWORD:12345678]  
17. Raise TT.  
   
  
DEACTIVATING CLIR (Calling Line Identification Restriction)  
For Samsung (Android Ver 5.0 and above): Settings--Applications--Phone--More Settings--Show My Caller ID--Network Default  
For Samsung (Android Ver 5.0 and below): Settings—Call Settings—Additional Settings-- Show My Caller ID--Network Default  
For Other Android Phone:  Open Phone—Settings—Disable Caller ID by Google.  
For Iphones: dial *#31# and CLIR will automatically be deactivated.  
PLEASE NOTE:  
- Proactively check for any communicated temporary outage. If there is, advise the customer with the current ourage and please DO NOT raise TT.  
- As an extra mile you can check with the customer if he bought this handset from outside Qatar as it might be locked to another service provider and should be unlocked from there end.

### Source

Customer

### TT Category

Complaints

### Area

Home Internet 4G

### Sub-Area

Broadband - Speed Issues

### TT Template

MSISDN:  
Plan/Product Name:  
Handset/Device Model:  
Speed Test Results:  
Upload Speed:  
Download Speed:  
Is the VPN Disabled (Yes or No):  
Current Balance:  
Speed throttling product is on RTB (Yes or No):  
Plan Name being used for Data as per Airtime Usage:  
Apps (applications experiencing the slowness):  
Date & Time (Latest Timestamp) issue started-Mandatory:  
Radio Access Type / network (4G):  
Problem is Indoors or Outdoors?  
Location Details (Mandatory)  
Location Name/Address/Landmark:  
Building Number:  
Zone Number:  
Street Number:  
Is this a HOME or WORK location? (Mandatory):  
Handset/Device Model:  
Alternate Number:  
Preferred Time for Callback (MANDATORY):  
Summary of Steps/Troubleshooting done:  
Comments (MANDATORY):

---

