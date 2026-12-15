# References

| Field | Value |
|---|---|
| Document ID | SAANS-APP-001 |
| Version | 1.1 |
| Status | Live |
| Owner | Project lead |
| Audience | Reviewers, evaluators |

## Verification status

Every external source used anywhere in this repository appears once, here. The status column distinguishes sources that have been opened in this repository from those cited from prior knowledge. A source marked **not opened** must be opened and checked before it appears in any external artefact. This is a working rule, not a formality: a citation nobody has opened is a rumour with a page number.

## Clinical protocols

| ID | Source | What it supports | Status |
|---|---|---|---|
| REF-01 | World Health Organization. Integrated Management of Childhood Illness chart booklet. Fast breathing thresholds of 50 per minute from 2 to 12 months and 40 per minute from 12 to 59 months | Protocol thresholds in [protocol alignment](../03-clinical/PROTOCOL_ALIGNMENT.md) | Confirmed, widely published |
| REF-02 | National Tuberculosis Elimination Programme. Presumptive criteria | Recorded for provenance only. The protocol mapping was removed from this repository in version 1.2, so no current claim depends on this source | Not opened, and not needed for any current claim |
| REF-03 | Cretikos M, et al. Respiratory rate: the neglected vital sign. Medical Journal of Australia, 2008 | The claim that respiratory rate is under-recorded in routine practice | Confirmed, well known |
| REF-04 | Bohadana A, Izbicki G, Kraman S. Fundamentals of lung auscultation. New England Journal of Medicine, 2014 | The claim that auscultation is a trained skill with limited inter-observer reliability | Confirmed, well known |

## Datasets and benchmarks

| ID | Source | What it supports | Status |
|---|---|---|---|
| REF-05 | Rocha B, et al. An open access database for the evaluation of respiratory sound classification algorithms. Physiological Measurement, 2019. The ICBHI 2017 corpus | Primary supervision dataset. Size, annotations and split are recorded in [datasets](../05-validation/DATASETS.md) | Confirmed by search |
| REF-06 | Sharma N, et al. Coswara: a database of breathing, cough and voice sounds for COVID-19 diagnosis. Indian Institute of Science | Auxiliary corpus, Indian domain | Confirmed by search |
| REF-07 | Orlandic L, et al. The COUGHVID crowdsourcing dataset. Scientific Data, 2021 | Auxiliary corpus and negative control | Confirmed by search |

## Method and prior art

| ID | Source | What it supports | Status |
|---|---|---|---|
| REF-08 | Larson E, et al. SpiroSmart: using a microphone to measure lung function on a mobile phone. UbiComp 2012. Mean error 5.1 percent against a clinical spirometer across 52 subjects | Prior art for phone-microphone respiratory measurement, and the calibration caveat | Confirmed by search |
| REF-09 | Geifman Y, El-Yaniv R. Selective classification for deep neural networks. NeurIPS 2017 | The formal basis for abstention as a design choice | Confirmed, well known |
| REF-10 | Bland J, Altman D. Statistical methods for assessing agreement between two methods of clinical measurement. The Lancet, 1986 | The agreement method used in the validation protocol | Confirmed, well known |

## Burden and context

| ID | Source | What it supports | Status |
|---|---|---|---|
| REF-11 | World Health Organization Global Tuberculosis Report | Provenance only. The India incidence figure it supplied was removed from the charter and the market case in version 1.2, because the adult population was not the impact case | Confirmed by search, not used in any claim |
| REF-12 | India State-Level Disease Burden Initiative. Chronic respiratory disease estimates for India | The approximately 100 million COPD and asthma figure | Not opened. Figure treated as reported, not verified |
| REF-13 | National Health Mission. Rural Health Statistics. Community health worker cadre size | The approximately one million community health workers figure | Not opened |

## Law and event terms

| ID | Source | What it supports | Status |
|---|---|---|---|
| REF-14 | Digital Personal Data Protection Act 2023, India | Data protection mapping in [data and privacy](../04-engineering/DATA_AND_PRIVACY.md) | Confirmed, well known |
| REF-15 | iQOO Builders Cup, India Edition. Terms and conditions and event site | Event format, dates, scoring rubric, device and media terms | Confirmed, read in this repository |
| REF-16 | Reskilll. iQOO Hackathon 2026 city battle and grand finale results | Prior art analysis and the statement that no published winner used the microphone as a clinical instrument | Confirmed, read in this repository |

## Added at version 1.1

| ID | Source | What it supports | Status |
|---|---|---|---|
| REF-17 | UNICEF. Pneumonia topic page, unicef.org/topics/pneumonia | Global childhood pneumonia burden in the [market case](../02-product/MARKET_AND_BUSINESS_CASE.md), where the figures are recorded | Confirmed by search; page returned HTTP 403 to direct fetch, figures taken from the indexed page text |
| REF-18 | Malaria Consortium. Counting breaths: an assessment of automated respiratory rate timers, 2019. UNICEF ARIDA studies in Ethiopia and Nepal: expert video panel as reference standard; frontline workers preferred the automated aids to standard practice and reported higher credibility; further studies needed in younger children | Demand evidence for automated breath counting, the paediatric reference standard design, and the competitor category of dedicated counting devices | Confirmed, opened and read in this repository |
| REF-19 | UNICEF Innovation. ARIDA (Acute Respiratory Infection Diagnostic Aid), unicef.org/innovation/arida | Existence of the ARIDA programme and its target product profile | Confirmed by search |
| REF-20 | Salcit Technologies. Swaasa platform, salcit.in; and clinical validation report, Frontiers in Medicine, 2026 | Named Indian competitor: cloud-linked AI cough analysis with published clinical studies | Confirmed by search |
| REF-21 | Google. Google Fit heart rate and respiratory rate with the phone camera, announced February 2021 | Named competitor: consumer camera-based respiratory rate on Android, wellness use | Confirmed by search |
| REF-22 | Cinotti E, et al. Accuracy of the instantaneous breathing and heart rates estimated by smartphone inertial units. Sensors, 2025, 25, 1094 | Prior art that smartphone inertial sensors on the body can measure breathing rate | Confirmed by search; abstract only |
| REF-23 | The Hindu. From ASHA to AI: who pays the price of India's digital health push?, 2026 | Secondary source for the community health worker count recorded in the [market case](../02-product/MARKET_AND_BUSINESS_CASE.md) | Confirmed by search; secondary source |
| REF-24 | Bal Raksha Bharat. Childhood pneumonia and its associated factors in India, 2022 | India share of global childhood pneumonia deaths, recorded in the [market case](../02-product/MARKET_AND_BUSINESS_CASE.md) | Confirmed by search; secondary report, primary data source not yet opened |

## Added at version 1.2

| ID | Source | What it supports | Status |
|---|---|---|---|
| REF-25 | Wilson EB. Probable inference, the law of succession, and statistical inference. Journal of the American Statistical Association, 1927 | The Wilson score interval used for coverage in [the agreement analysis](../../reference/bland_altman.mjs) | Confirmed, well known |

## How sources are used

- A claim in prose carries a label: [V] verified here, [R] reported externally, [A] assumption, [T] target.
- A number in the market or burden documents is tagged with its reference ID where it is load bearing.
- No figure is restated in more than one document. The owner holds the number; everything else links.

## Open citation debt

| Item | Blocks | Owner |
|---|---|---|
| REF-12 opened and the COPD figure confirmed or corrected | Any external use of the 100 million figure | Project lead |
| REF-13 opened and the worker count confirmed | Any external use of the one million figure. REF-23 is an interim secondary source | Project lead |
| REF-24 primary source opened | Any external use of the 11 percent India share | Project lead |
