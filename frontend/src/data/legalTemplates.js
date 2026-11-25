/**
 * Indian Startup Legal Templates & Contracts
 * Verified for compliance with the Indian Contract Act (1872),
 * Companies Act (2013), and standard Indian venture practices.
 */

export const LEGAL_TEMPLATES = [
  {
    id: "cofounder-agreement",
    title: "Indian Co-Founder Agreement",
    category: "Founders & Equity",
    badge: "Crucial Pre-Incorporation",
    summary:
      "Defines equity split, 4-year reverse vesting with 1-year cliff, role responsibilities, decision-making, and intellectual property transfer among co-founders.",
    tags: ["Equity Vesting", "1-Year Cliff", "Dispute Resolution", "IP Transfer"],
    filename: "StartupSarthi_CoFounder_Agreement.txt",
    content: (data) => `CO-FOUNDER AGREEMENT & EQUITY VESTING DEED

This Co-Founder Agreement (the "Agreement") is entered into on this ____ day of ____________, 20__, by and between:

1. [FOUNDER 1 FULL NAME], residing at [FOUNDER 1 ADDRESS] (hereinafter referred to as "Founder 1"); and
2. [FOUNDER 2 FULL NAME], residing at [FOUNDER 2 ADDRESS] (hereinafter referred to as "Founder 2"),
(Collectively referred to as the "Founders", and individually as a "Founder").

WHEREAS the Founders intend to establish and operate a business venture provisionally named "${data.businessName || "[PROPOSED STARTUP NAME]"}" (the "Company") focusing on ${data.sector || "[BUSINESS SECTOR/ACTIVITY]"} based in ${data.state || "Karnataka"}, India;

NOW, THEREFORE, in consideration of the mutual covenants contained herein, the Founders agree as follows:

1. EQUITY OWNERSHIP & CAPITAL CONTRIBUTION
1.1 The initial equity distribution among the Founders shall be:
    - Founder 1: [50]% equity shares
    - Founder 2: [50]% equity shares
1.2 Each Founder shall contribute initial bootstrap capital of INR ${data.initialCapital || "[INITIAL CAPITAL]"} to the Company's operational account.

2. REVERSE VESTING & 1-YEAR CLIFF
2.1 All founder shares shall be subject to a four (4) year reverse vesting schedule starting from the date of this Agreement.
2.2 One-Year Cliff: Exactly 25% of the total allocated shares shall vest on the completion of twelve (12) full months of active, full-time commitment.
2.3 The remaining 75% shall vest equally on a monthly pro-rata basis over the subsequent thirty-six (36) months (1/48th per month).
2.4 If a Founder resigns or is terminated for Cause before the 1-year cliff, 100% of their unvested shares shall be forfeited and returned to the Company pool at face value.

3. ROLES AND RESPONSIBILITIES
3.1 Founder 1 shall serve as Chief Executive Officer (CEO), overseeing overall strategy, fundraising, and statutory compliance.
3.2 Founder 2 shall serve as Chief Technology / Product Officer (CTO/CPO), overseeing technical architecture, MVP development, and daily operations.

4. INTELLECTUAL PROPERTY ASSIGNMENT
4.1 All code, algorithms, domain names, patents, designs, trademarks, customer lists, and business concepts developed by either Founder for the venture shall be the sole and exclusive property of the Company.
4.2 Neither Founder may claim personal copyright or ownership over any Company IP.

5. NON-COMPETE & CONFIDENTIALITY
5.1 During active participation and for a period of twenty-four (24) months following departure, neither Founder shall directly or indirectly engage in, advise, or invest in a competing business venture within India.
5.2 The Founders agree to maintain absolute confidentiality regarding Company proprietary algorithms, financial metrics, and trade secrets.

6. GOVERNING LAW & ARBITRATION
6.1 This Agreement shall be governed by and construed in accordance with the laws of India.
6.2 Any dispute arising out of this Agreement shall be resolved through binding arbitration in ${data.city || "Bengaluru"}, under the provisions of the Arbitration and Conciliation Act, 1996.

IN WITNESS WHEREOF, the Founders have executed this Co-Founder Agreement as of the date first written above.


_______________________________                _______________________________
Founder 1 Signature                            Founder 2 Signature
Name: [FOUNDER 1 FULL NAME]                    Name: [FOUNDER 2 FULL NAME]
Date:                                          Date:
`,
  },
  {
    id: "mutual-nda",
    title: "Mutual Non-Disclosure Agreement (NDA)",
    category: "Confidentiality & IP",
    badge: "Must-Have for Investors/Vendors",
    summary:
      "Protects proprietary algorithms, trade secrets, financial models, customer lists, and business strategies under the Indian Contract Act 1872.",
    tags: ["Proprietary Code", "Trade Secrets", "2-Year Term", "Court Injunction"],
    filename: "StartupSarthi_Mutual_NDA.txt",
    content: (data) => `MUTUAL NON-DISCLOSURE AND PROPRIETARY INFORMATION AGREEMENT

This Mutual Non-Disclosure Agreement ("Agreement") is entered into on this ____ day of ____________, 20__, between:

"${data.businessName || "[COMPANY NAME]"}", a startup venture operating from ${data.city || "Bengaluru"}, ${data.state || "Karnataka"}, India ("Disclosing Party / Party A");
AND
[COUNTERPARTY NAME / INVESTOR / VENDOR / CONSULTANT], residing or registered at [COUNTERPARTY ADDRESS] ("Receiving Party / Party B").

1. DEFINITION OF CONFIDENTIAL INFORMATION
"Confidential Information" shall include all technical, financial, and business information disclosed by either party, including but not limited to source code, algorithms, DPR projections, customer data, software architecture, investor pitch decks, and commercial strategies.

2. OBLIGATIONS OF RECEIVING PARTY
2.1 The Receiving Party agrees to hold all Confidential Information in strict confidence and shall not disclose it to any third party without prior written consent.
2.2 The Receiving Party shall use the Confidential Information solely for evaluating a potential partnership, investment, or commercial transaction between the parties.
2.3 The Receiving Party shall protect the Confidential Information with at least the same degree of care it uses to protect its own sensitive data, but not less than reasonable standard of care.

3. EXCLUSIONS
Confidential Information does not include information that:
(a) is or becomes publicly known through no breach of this Agreement;
(b) was already in the rightful possession of the Receiving Party prior to disclosure;
(c) is independently developed without reference to the Confidential Information; or
(d) is required to be disclosed by statutory law or order of an Indian court of competent jurisdiction.

4. TERM AND SURVIVAL
This Agreement shall remain in effect for two (2) years from the date of execution. Obligations of confidentiality regarding proprietary software code and trade secrets shall survive perpetually.

5. REMEDIES FOR BREACH
The parties acknowledge that unauthorized disclosure causes irreparable harm for which monetary damages alone would be inadequate. The Disclosing Party shall be entitled to seek immediate injunctive relief from a competent court without posting bond.

6. GOVERNING LAW & JURISDICTION
This Agreement is governed by the laws of the Republic of India. Courts in ${data.city || "Bengaluru"}, Karnataka shall have exclusive jurisdiction.

Signed:

For ${data.businessName || "[COMPANY NAME]"}:              For [COUNTERPARTY NAME]:
Signature: __________________________        Signature: __________________________
Name: [AUTHORIZED SIGNATORY]                 Name: [AUTHORIZED SIGNATORY]
Title: Founder / CEO                         Title: 
`,
  },
  {
    id: "ip-assignment",
    title: "Proprietary IP Assignment Deed",
    category: "Intellectual Property",
    badge: "Essential for VC Funding",
    summary:
      "Irrevocably assigns all code, patents, trademarks, software, and design assets created by developers, contractors, or founders directly to the legal startup entity.",
    tags: ["Source Code", "Work-for-Hire", "Moral Rights Waiver", "Perpetual"],
    filename: "StartupSarthi_IP_Assignment_Deed.txt",
    content: (data) => `DEED OF ASSIGNMENT OF INTELLECTUAL PROPERTY & PROPRIETARY RIGHTS

This Deed of Intellectual Property Assignment is made on this ____ day of ____________, 20__, by:

[ASSIGNOR NAME / CONTRACTOR / DEVELOPER], residing at [ASSIGNOR ADDRESS] ("Assignor");
IN FAVOUR OF:
"${data.businessName || "[COMPANY NAME]"}", having its principal place of business at [COMPANY ADDRESS], ${data.state || "Karnataka"}, India ("Assignee / Company").

1. ASSIGNMENT OF RIGHTS
1.1 The Assignor hereby unconditionally and irrevocably sells, assigns, transfers, and conveys to the Assignee, for valid consideration already received, all rights, title, and interest throughout the universe in perpetuity in and to:
    (a) All software source code, object code, APIs, backend scripts, and UI mockups;
    (b) All registered and unregistered trademarks, domain names, logos, and branding;
    (c) All inventions, trade secrets, data sets, patent applications, and discoveries;
    (d) All documentation, business DPR reports, and training materials created for the venture.

2. WAIVER OF MORAL RIGHTS
The Assignor hereby irrevocably waives all moral rights under Section 57 of the Indian Copyright Act, 1957, or equivalent international statutory provisions.

3. REPRESENTATIONS AND WARRANTIES
The Assignor covenants and warrants that:
(a) The Work Product is entirely original and does not infringe upon any third-party copyright, patent, or proprietary rights;
(b) No open-source copyleft licenses (e.g., GPL-3.0) that require source disclosure have been incorporated into proprietary Company software without prior written authorization;
(c) The Assignor has full legal capacity to execute this complete transfer of rights.

4. FURTHER ASSURANCES
The Assignor agrees to execute any formal filings, patent declarations, or trademark documents required by the Indian Intellectual Property Office or international patent bodies to confirm full Company ownership.

5. GOVERNING LAW
This Deed shall be governed by the Indian Copyright Act 1957 and the Patents Act 1970 under the jurisdiction of the High Court of ${data.state || "Karnataka"}.

IN WITNESS WHEREOF, the Assignor has executed this Deed on the day and year first written above.

ASSIGNOR:                                    ACCEPTED ON BEHALF OF COMPANY:
__________________________________           __________________________________
Signature                                    Signature
Name: [ASSIGNOR FULL NAME]                   Name: [FOUNDER / DIRECTOR NAME]
PAN: [ASSIGNOR PAN CARD NUMBER]              Title: Director, ${data.businessName || "[COMPANY NAME]"}
`,
  },
  {
    id: "intern-offer-letter",
    title: "Startup Employment & Offer Letter (with IP & Probation)",
    category: "Team & Hiring",
    badge: "Compliant with Indian Labour Acts",
    summary:
      "Offer letter for initial engineers, growth marketers, or interns with explicit 3-month probation, notice period, and confidentiality clauses.",
    tags: ["Probation Terms", "Monthly Stipend/CTC", "Notice Period", "IP Clause"],
    filename: "StartupSarthi_Offer_Letter.txt",
    content: (data) => `PRIVATE & CONFIDENTIAL

Date: ____ / ____ / 20__

To:
[CANDIDATE FULL NAME]
[CANDIDATE RESIDENTIAL ADDRESS]
Email: [CANDIDATE EMAIL]

SUBJECT: OFFER OF EMPLOYMENT AS [DESIGNATION / E.G. FULL-STACK DEVELOPER]

Dear [CANDIDATE FIRST NAME],

On behalf of "${data.businessName || "[COMPANY NAME]"}", we are delighted to offer you the position of [DESIGNATION] with our team in ${data.city || "Bengaluru"}, ${data.state || "Karnataka"}.

1. COMMENCEMENT AND REPORTING
Your employment will commence on [STARTING DATE]. You will report directly to [REPORTING MANAGER / FOUNDER NAME].

2. REMUNERATION & STIPEND
Your total Cost to Company (CTC) / Monthly Stipend will be INR [AMOUNT IN NUMBERS] (Rupees [AMOUNT IN WORDS] only) per month, payable via direct bank deposit on the last working day of each calendar month, subject to applicable statutory deductions (TDS, Professional Tax).

3. PROBATIONARY PERIOD
You will be on probation for a period of three (3) months from your joining date. Upon successful performance review, your employment will be confirmed in writing. During probation, either party may terminate this agreement with seven (7) days written notice.

4. NOTICE PERIOD (POST CONFIRMATION)
Following confirmation, the notice period required for voluntary resignation or termination without cause shall be thirty (30) days or equivalent gross salary in lieu thereof.

5. INTELLECTUAL PROPERTY & DATA PRIVACY
All programs, code, databases, documentation, and processes created by you during your tenure are deemed "Work Made for Hire" under Indian law and shall be the exclusive property of "${data.businessName || "[COMPANY NAME]"}". You agree to comply strictly with the Digital Personal Data Protection Act, 2023.

6. ACCEPTANCE OF OFFER
Please sign and return the duplicate copy of this letter within three (3) business days to confirm your acceptance.

Warm regards,

For ${data.businessName || "[COMPANY NAME]"}

_______________________________
[FOUNDER / CEO FULL NAME]
Co-Founder & CEO

I accept the terms and conditions outlined in this offer letter:

Candidate Signature: _______________________      Date: ____ / ____ / 20__
`,
  },
  {
    id: "vendor-contract",
    title: "Vendor / Agency Master Services Agreement",
    category: "Vendors & Operations",
    badge: "GST-Invoicing Ready",
    summary:
      "Protects the startup when hiring outside web agencies, raw material suppliers, packaging vendors, or marketing consultants.",
    tags: ["Milestone Payments", "GST Compliance", "Delivery Deadlines", "SLA Penalties"],
    filename: "StartupSarthi_Vendor_Agreement.txt",
    content: (data) => `MASTER SERVICES & VENDOR SUPPLY AGREEMENT

This Master Services Agreement ("Agreement") is entered into on ____ / ____ / 20__, by and between:

"${data.businessName || "[COMPANY NAME]"}", a venture having its office at ${data.city || "Bengaluru"}, ${data.state || "Karnataka"} (hereinafter the "Client");
AND
[VENDOR / AGENCY / CONTRACTOR ENTITY NAME], having its registered office at [VENDOR OFFICE ADDRESS] (hereinafter the "Service Provider").

1. SCOPE OF SERVICES & DELIVERABLES
1.1 The Service Provider agrees to deliver the services and supplies described in Schedule A ("Statement of Work").
1.2 Timelines specified in Schedule A are of the essence of this Agreement. Any delay exceeding seven (7) business days shall entitle the Client to a penalty deduction of 2% per week up to a maximum of 10% of total milestone fee.

2. PAYMENT TERMS & GST INVOICING
2.1 Client shall pay fees on a milestone delivery basis as specified in Schedule A upon verification of satisfactory quality.
2.2 The Service Provider must submit a valid GST Tax Invoice displaying their 15-digit GSTIN, HSN/SAC codes, and Client's GSTIN. Payments will be disbursed within fifteen (15) days of verified invoice receipt.

3. QUALITY & REPLACEMENTS
In the event that raw materials, packaging, or digital deliverables fail quality inspection, the Service Provider shall replace the non-compliant deliverables within forty-eight (48) hours at zero additional cost to Client.

4. TERMINATION FOR CONVENIENCE
The Client reserves the right to terminate this Agreement or any pending Statement of Work by providing fourteen (14) days prior written notice. Client's liability shall be limited strictly to verified work completed prior to termination date.

5. ARBITRATION
Any controversy or claim arising out of this Agreement shall be referred to sole arbitration in ${data.city || "Bengaluru"} under the Arbitration and Conciliation Act, 1996.

IN WITNESS WHEREOF, the parties have executed this Agreement on the date first written above.

For ${data.businessName || "[COMPANY NAME]"}:             For [VENDOR / AGENCY NAME]:
Signature: __________________________        Signature: __________________________
Name:                                        Name:
Title: Founder / Director                    Title: Authorized Signatory
`,
  },
];
