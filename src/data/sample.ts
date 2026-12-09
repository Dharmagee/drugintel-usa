import type {
  ApprovalRecord,
  DrugRecord,
  NdcProduct,
  RecallRecord,
  ShortageRecord,
} from "@/lib/types";

export type SampleDrug = DrugRecord & {
  summary: string;
  shortages: ShortageRecord[];
  recalls: RecallRecord[];
  ndcProducts: NdcProduct[];
  approvals: ApprovalRecord[];
};

export const SAMPLE_DRUGS: SampleDrug[] = [
  {
    id: "sample-atorvastatin",
    setId: "sample-atorvastatin",
    brandNames: ["Lipitor"],
    genericNames: ["atorvastatin calcium"],
    substanceNames: ["ATORVASTATIN CALCIUM"],
    manufacturerNames: ["Viatris Specialty LLC"],
    productNdcs: ["0071-0155"],
    routes: ["ORAL"],
    dosageForms: ["TABLET"],
    applicationNumbers: ["NDA020702"],
    productType: "HUMAN PRESCRIPTION DRUG",
    indications:
      "LIPITOR is indicated as an adjunct to diet to reduce elevated total cholesterol, LDL-C, apo B, and triglyceride levels and to increase HDL-C in adult patients with primary hyperlipidemia. It is also indicated to reduce the risk of myocardial infarction, stroke, and revascularization procedures in patients with multiple risk factors for coronary heart disease.",
    warnings:
      "Rare cases of rhabdomyolysis with acute renal failure secondary to myoglobinuria have been reported with Lipitor and other drugs in this class. Liver enzyme tests should be performed before initiating therapy and as clinically indicated.",
    boxedWarning: undefined,
    dosageAndAdministration:
      "The recommended starting dose of Lipitor is 10 or 20 mg once daily. Patients who require a large reduction in LDL-C may be started at 40 mg once daily. The dosage range is 10 to 80 mg once daily.",
    adverseReactions:
      "The most commonly reported adverse reactions were nasopharyngitis, arthralgia, diarrhea, pain in extremity, and urinary tract infection.",
    contraindications:
      "Active liver disease, which may include unexplained persistent elevations in hepatic transaminase levels. Hypersensitivity to any component of this medication. Pregnancy. Lactation.",
    drugInteractions:
      "Strong CYP3A4 inhibitors increase atorvastatin exposure. Avoid cyclosporine, gemfibrozil, and tipranavir plus ritonavir. Limit dose with clarithromycin, itraconazole, and certain HIV protease inhibitors.",
    description:
      "Lipitor (atorvastatin calcium) is a synthetic lipid-lowering agent. Atorvastatin is an inhibitor of HMG-CoA reductase.",
    summary:
      "Atorvastatin (Lipitor) is a statin used with diet to lower LDL cholesterol and reduce the chance of heart attack and stroke in people with risk factors. It is taken by mouth once daily. Muscle pain and liver enzyme changes are important label warnings; it should not be used in active liver disease, pregnancy, or lactation. This sample summary is not medical advice.",
    shortages: [],
    recalls: [],
    ndcProducts: [
      {
        ndc: "0071-0155-23",
        proprietaryName: "Lipitor",
        genericName: "atorvastatin calcium",
        dosageForm: "TABLET",
        route: "ORAL",
        labelerName: "Viatris Specialty LLC",
      },
    ],
    approvals: [
      {
        applicationNumber: "NDA020702",
        sponsorName: "Viatris Specialty LLC",
        brandName: "LIPITOR",
        activeIngredients: "ATORVASTATIN CALCIUM",
      },
    ],
  },
  {
    id: "sample-metformin",
    setId: "sample-metformin",
    brandNames: ["Glucophage"],
    genericNames: ["metformin hydrochloride"],
    substanceNames: ["METFORMIN HYDROCHLORIDE"],
    manufacturerNames: ["Bristol-Myers Squibb"],
    productNdcs: ["0087-6060"],
    routes: ["ORAL"],
    dosageForms: ["TABLET"],
    applicationNumbers: ["NDA020357"],
    productType: "HUMAN PRESCRIPTION DRUG",
    indications:
      "GLUCOPHAGE is indicated as an adjunct to diet and exercise to improve glycemic control in adults and pediatric patients 10 years of age and older with type 2 diabetes mellitus.",
    warnings:
      "Lactic acidosis is a rare but serious complication. Risk increases with renal impairment, hypoxic states, excessive alcohol intake, and hepatic impairment. Temporarily discontinue before iodinated contrast imaging procedures in patients with reduced kidney function.",
    boxedWarning:
      "WARNING: LACTIC ACIDOSIS. Postmarketing cases of metformin-associated lactic acidosis have resulted in death, hypothermia, hypotension, and resistant bradyarrhythmias.",
    dosageAndAdministration:
      "The recommended starting dose of Glucophage is 500 mg orally twice daily or 850 mg once daily, given with meals. Increase in 500 mg weekly increments as tolerated. Maximum daily dose is 2550 mg in adults.",
    adverseReactions:
      "The most common adverse reactions are diarrhea, nausea, vomiting, flatulence, asthenia, indigestion, abdominal discomfort, and headache.",
    contraindications:
      "Severe renal impairment (eGFR below 30 mL/min/1.73 m2). Known hypersensitivity to metformin. Acute or chronic metabolic acidosis, including diabetic ketoacidosis.",
    drugInteractions:
      "Carbonic anhydrase inhibitors may increase risk of lactic acidosis. Cationic drugs eliminated by renal tubular secretion may increase metformin concentration. Alcohol can potentiate the effect of metformin on lactate metabolism.",
    description:
      "Metformin hydrochloride is an oral antihyperglycemic drug used in the management of type 2 diabetes. It decreases hepatic glucose production and intestinal absorption of glucose.",
    summary:
      "Metformin (Glucophage) is a first-line oral medicine for type 2 diabetes, used with diet and exercise to improve blood sugar. The FDA label carries a boxed warning for lactic acidosis, a rare but serious risk, especially with poor kidney function. Common effects include stomach upset. This sample summary is not medical advice.",
    shortages: [],
    recalls: [],
    ndcProducts: [
      {
        ndc: "0087-6060-05",
        proprietaryName: "Glucophage",
        genericName: "metformin hydrochloride",
        dosageForm: "TABLET",
        route: "ORAL",
        labelerName: "Bristol-Myers Squibb Company",
      },
    ],
    approvals: [
      {
        applicationNumber: "NDA020357",
        sponsorName: "Bristol-Myers Squibb",
        brandName: "GLUCOPHAGE",
        activeIngredients: "METFORMIN HYDROCHLORIDE",
      },
    ],
  },
  {
    id: "sample-lisinopril",
    setId: "sample-lisinopril",
    brandNames: ["Prinivil", "Zestril"],
    genericNames: ["lisinopril"],
    substanceNames: ["LISINOPRIL"],
    manufacturerNames: ["Merck Sharp & Dohme", "AstraZeneca"],
    productNdcs: ["0006-0019"],
    routes: ["ORAL"],
    dosageForms: ["TABLET"],
    applicationNumbers: ["NDA019558"],
    productType: "HUMAN PRESCRIPTION DRUG",
    indications:
      "Lisinopril is indicated for the treatment of hypertension in adult and pediatric patients 6 years of age and older, as adjunctive therapy in the management of heart failure, and for the treatment of acute myocardial infarction.",
    warnings:
      "Angioedema of the face, extremities, lips, tongue, glottis, and larynx has been reported. Monitor renal function and potassium. Symptomatic hypotension may occur, especially in volume-depleted patients.",
    boxedWarning:
      "WARNING: FETAL TOXICITY. When pregnancy is detected, discontinue lisinopril as soon as possible. Drugs that act directly on the renin-angiotensin system can cause injury and death to the developing fetus.",
    dosageAndAdministration:
      "Hypertension: usual starting dose 10 mg once daily. Heart failure: start 5 mg once daily. Acute MI: 5 mg within 24 hours of onset, then 5 mg after 24 hours, 10 mg after 48 hours, and 10 mg daily thereafter.",
    adverseReactions:
      "Common adverse reactions include dizziness, hypotension, cough, hyperkalemia, and increased serum creatinine.",
    contraindications:
      "History of angioedema related to previous ACE inhibitor treatment. Hereditary or idiopathic angioedema. Co-administration with aliskiren in patients with diabetes.",
    drugInteractions:
      "Dual blockade of the renin-angiotensin system increases risk of hypotension, hyperkalemia, and renal impairment. Potassium-sparing diuretics and potassium supplements increase hyperkalemia risk. NSAIDs may attenuate antihypertensive effect.",
    description:
      "Lisinopril is an oral long-acting angiotensin converting enzyme inhibitor.",
    summary:
      "Lisinopril (Prinivil, Zestril) is an ACE inhibitor used for high blood pressure, heart failure, and after a heart attack. The label has a boxed warning about fetal toxicity, so it should be stopped if pregnancy is detected. A dry cough and angioedema are well-known labeled risks. This sample summary is not medical advice.",
    shortages: [],
    recalls: [],
    ndcProducts: [
      {
        ndc: "0006-0019-54",
        proprietaryName: "Prinivil",
        genericName: "lisinopril",
        dosageForm: "TABLET",
        route: "ORAL",
        labelerName: "Merck Sharp & Dohme LLC",
      },
    ],
    approvals: [
      {
        applicationNumber: "NDA019558",
        sponsorName: "Merck Sharp & Dohme",
        brandName: "PRINIVIL",
        activeIngredients: "LISINOPRIL",
      },
    ],
  },
  {
    id: "sample-amoxicillin",
    setId: "sample-amoxicillin",
    brandNames: ["Amoxil"],
    genericNames: ["amoxicillin"],
    substanceNames: ["AMOXICILLIN"],
    manufacturerNames: ["Dr. Reddy's Laboratories"],
    productNdcs: ["0093-3109"],
    routes: ["ORAL"],
    dosageForms: ["CAPSULE"],
    applicationNumbers: ["ANDA064076"],
    productType: "HUMAN PRESCRIPTION DRUG",
    indications:
      "Amoxicillin is indicated for the treatment of infections due to susceptible isolates of designated bacteria, including ear, nose, and throat infections, genitourinary tract infections, skin infections, and lower respiratory tract infections.",
    warnings:
      "Serious and occasionally fatal hypersensitivity reactions have been reported in patients on penicillin therapy. Clostridium difficile-associated diarrhea has been reported with nearly all antibacterial agents, including amoxicillin.",
    dosageAndAdministration:
      "Adults and pediatric patients over 40 kg: 500 mg every 12 hours or 250 mg every 8 hours for mild/moderate infections. For more severe infections, 875 mg every 12 hours or 500 mg every 8 hours.",
    adverseReactions:
      "The most commonly reported adverse reactions are diarrhea, nausea, vomiting, and rash.",
    contraindications:
      "Known serious hypersensitivity to amoxicillin or other beta-lactams, such as penicillins and cephalosporins.",
    drugInteractions:
      "Probenecid decreases the renal tubular secretion of amoxicillin. Concurrent use with oral anticoagulants may result in abnormal prolongation of prothrombin time.",
    description:
      "Amoxicillin is a semisynthetic antibiotic, an analog of ampicillin, with a broad spectrum of bactericidal activity against many gram-positive and gram-negative microorganisms.",
    summary:
      "Amoxicillin (Amoxil) is a penicillin-class antibiotic used for many common bacterial infections of the ear, sinus, chest, urinary tract, and skin. It should not be used in people with serious penicillin allergy. Diarrhea and rash are common labeled effects. This sample summary is not medical advice.",
    shortages: [],
    recalls: [],
    ndcProducts: [
      {
        ndc: "0093-3109-01",
        proprietaryName: "Amoxicillin",
        genericName: "amoxicillin",
        dosageForm: "CAPSULE",
        route: "ORAL",
        labelerName: "Dr. Reddy's Laboratories Inc.",
      },
    ],
    approvals: [
      {
        applicationNumber: "ANDA064076",
        sponsorName: "Dr. Reddy's Laboratories",
        brandName: "AMOXICILLIN",
        activeIngredients: "AMOXICILLIN",
      },
    ],
  },
  {
    id: "sample-semaglutide",
    setId: "sample-semaglutide",
    brandNames: ["Ozempic"],
    genericNames: ["semaglutide"],
    substanceNames: ["SEMAGLUTIDE"],
    manufacturerNames: ["Novo Nordisk"],
    productNdcs: ["0169-4132"],
    routes: ["SUBCUTANEOUS"],
    dosageForms: ["INJECTION"],
    applicationNumbers: ["NDA209637"],
    productType: "HUMAN PRESCRIPTION DRUG",
    indications:
      "OZEMPIC is indicated as an adjunct to diet and exercise to improve glycemic control in adults with type 2 diabetes mellitus, and to reduce the risk of major adverse cardiovascular events in adults with type 2 diabetes mellitus and established cardiovascular disease.",
    warnings:
      "Acute pancreatitis has been reported. Do not use in patients with a personal or family history of MTC or in patients with Multiple Endocrine Neoplasia syndrome type 2. Hypoglycemia can occur when used with insulin or insulin secretagogues.",
    boxedWarning:
      "WARNING: RISK OF THYROID C-CELL TUMORS. In rodents, semaglutide causes thyroid C-cell tumors. It is unknown whether OZEMPIC causes thyroid C-cell tumors, including medullary thyroid carcinoma (MTC), in humans.",
    dosageAndAdministration:
      "Start at 0.25 mg injected subcutaneously once weekly for 4 weeks, then increase to 0.5 mg once weekly. If additional glycemic control is needed, increase to 1 mg once weekly after at least 4 weeks, then to 2 mg once weekly if needed.",
    adverseReactions:
      "The most common adverse reactions, reported in 5% or more of patients, are nausea, vomiting, diarrhea, abdominal pain, and constipation.",
    contraindications:
      "Personal or family history of medullary thyroid carcinoma or in patients with Multiple Endocrine Neoplasia syndrome type 2. Known hypersensitivity to semaglutide or any of the product components.",
    drugInteractions:
      "Semaglutide delays gastric emptying and may impact absorption of concomitantly administered oral medications. Use caution with oral medications that have a narrow therapeutic index.",
    description:
      "Ozempic (semaglutide) is a glucagon-like peptide-1 (GLP-1) receptor agonist injection for type 2 diabetes.",
    summary:
      "Semaglutide (Ozempic) is a once-weekly GLP-1 injection for type 2 diabetes and cardiovascular risk reduction in eligible adults. The label has a boxed warning about thyroid C-cell tumors seen in rodents. Nausea and other stomach effects are common. This sample summary is not medical advice.",
    shortages: [
      {
        id: "sample-shortage-ozempic",
        genericName: "semaglutide",
        brandName: "Ozempic",
        status: "Resolved / historically constrained",
        shortageReason: "Demand increase for the drug (sample status).",
        relatedInfo: "Check the current FDA Drug Shortages database for live status.",
        updateDate: "2024-09-15",
      },
    ],
    recalls: [],
    ndcProducts: [
      {
        ndc: "0169-4132-12",
        proprietaryName: "Ozempic",
        genericName: "semaglutide",
        dosageForm: "INJECTION",
        route: "SUBCUTANEOUS",
        labelerName: "Novo Nordisk Inc.",
      },
    ],
    approvals: [
      {
        applicationNumber: "NDA209637",
        sponsorName: "Novo Nordisk Inc.",
        brandName: "OZEMPIC",
        activeIngredients: "SEMAGLUTIDE",
      },
    ],
  },
  {
    id: "sample-amphetamine",
    setId: "sample-amphetamine",
    brandNames: ["Adderall"],
    genericNames: [
      "amphetamine aspartate, amphetamine sulfate, dextroamphetamine saccharate, dextroamphetamine sulfate",
    ],
    substanceNames: ["AMPHETAMINE", "DEXTROAMPHETAMINE"],
    manufacturerNames: ["Teva Pharmaceuticals"],
    productNdcs: ["0555-0762"],
    routes: ["ORAL"],
    dosageForms: ["TABLET"],
    applicationNumbers: ["ANDA011909"],
    productType: "HUMAN PRESCRIPTION DRUG",
    indications:
      "ADDERALL is indicated for the treatment of attention deficit hyperactivity disorder (ADHD) and narcolepsy.",
    warnings:
      "Sudden death has been reported in association with CNS stimulant treatment at usual doses in children and adolescents with structural cardiac abnormalities or other serious heart problems. Assess for cardiac disease before initiating. Monitor blood pressure and heart rate. Psychiatric adverse reactions may occur.",
    boxedWarning:
      "WARNING: ABUSE, MISUSE, AND ADDICTION. ADDERALL has a high potential for abuse and misuse, which can lead to the development of a substance use disorder, including addiction. Misuse and abuse of CNS stimulants can result in overdose and death.",
    dosageAndAdministration:
      "ADHD (adults): usual starting dose 5 mg once or twice daily. May increase in increments of 5 mg at weekly intervals. Narcolepsy: usual dose 5 to 60 mg per day in divided doses.",
    adverseReactions:
      "Common adverse reactions include dry mouth, loss of appetite, insomnia, headache, abdominal pain, weight loss, and increased heart rate.",
    contraindications:
      "Known hypersensitivity to amphetamine products. Use with MAOIs, or within 14 days of stopping MAOIs. Advanced arteriosclerosis, symptomatic cardiovascular disease, moderate to severe hypertension, hyperthyroidism, glaucoma, agitated states, history of drug abuse.",
    drugInteractions:
      "MAOIs can cause a hypertensive crisis. Acidifying agents lower blood levels; alkalinizing agents increase blood levels. Tricyclic antidepressants may enhance effects of amphetamine.",
    description:
      "Adderall is a CNS stimulant combination of amphetamine salts.",
    summary:
      "Adderall is a stimulant combination used for ADHD and narcolepsy. The label has a boxed warning for abuse, misuse, and addiction. It can raise blood pressure and heart rate and should not be combined with MAOIs. This sample record also includes a shortage example. This sample summary is not medical advice.",
    shortages: [
      {
        id: "sample-shortage-adderall",
        genericName: "amphetamine salt combo",
        brandName: "Adderall",
        status: "Currently in Shortage",
        shortageReason: "Demand increase for the drug; manufacturing delay (sample).",
        relatedInfo:
          "Multiple strengths of amphetamine mixed salts have appeared on the FDA shortage list. Confirm live status on FDA Drug Shortages.",
        updateDate: "2025-03-01",
      },
    ],
    recalls: [],
    ndcProducts: [
      {
        ndc: "0555-0762-02",
        proprietaryName: "Adderall",
        genericName: "amphetamine aspartate / amphetamine sulfate / dextroamphetamine saccharate / dextroamphetamine sulfate",
        dosageForm: "TABLET",
        route: "ORAL",
        labelerName: "Teva Pharmaceuticals USA, Inc.",
      },
    ],
    approvals: [
      {
        applicationNumber: "ANDA011909",
        sponsorName: "Teva Pharmaceuticals",
        brandName: "ADDERALL",
        activeIngredients: "AMPHETAMINE SALTS",
      },
    ],
  },
  {
    id: "sample-acetaminophen",
    setId: "sample-acetaminophen",
    brandNames: ["Tylenol"],
    genericNames: ["acetaminophen"],
    substanceNames: ["ACETAMINOPHEN"],
    manufacturerNames: ["Johnson & Johnson Consumer"],
    productNdcs: ["50580-449"],
    routes: ["ORAL"],
    dosageForms: ["TABLET"],
    applicationNumbers: [],
    productType: "HUMAN OTC DRUG",
    indications:
      "Temporarily relieves minor aches and pains due to headache, muscular aches, backache, minor pain of arthritis, toothache, the common cold, and temporarily reduces fever.",
    warnings:
      "Liver warning: this product contains acetaminophen. Severe liver damage may occur if you take more than 4,000 mg of acetaminophen in 24 hours, with other drugs containing acetaminophen, or with 3 or more alcoholic drinks every day while using this product. Allergy alert: acetaminophen may cause severe skin reactions.",
    boxedWarning: undefined,
    dosageAndAdministration:
      "Adults and children 12 years and over: take 2 caplets every 6 hours while symptoms last. Do not take more than 6 caplets in 24 hours unless directed by a doctor.",
    adverseReactions:
      "Stop use and ask a doctor if pain gets worse or lasts more than 10 days, fever gets worse or lasts more than 3 days, or redness or swelling is present. Overdose can cause liver failure.",
    contraindications: "Do not use if you are allergic to acetaminophen.",
    drugInteractions:
      "Ask a doctor or pharmacist before use if you are taking the blood thinning drug warfarin. Avoid other acetaminophen-containing products.",
    description:
      "Acetaminophen is an analgesic and antipyretic available in many OTC and prescription products.",
    summary:
      "Acetaminophen (Tylenol) is an OTC pain reliever and fever reducer. Taking more than the labeled daily maximum, combining with other acetaminophen products, or using it with heavy alcohol use can cause severe liver damage. This sample record includes an example recall. This sample summary is not medical advice.",
    shortages: [],
    recalls: [
      {
        id: "sample-recall-acetaminophen",
        recallNumber: "D-SAMPLE-2024-001",
        status: "Ongoing",
        classification: "Class II",
        productDescription:
          "Acetaminophen 500 mg tablets, 100-count bottle (sample enforcement record).",
        reasonForRecall:
          "CGMP deviations / failed impurities specification (illustrative sample, not a live FDA event).",
        recallingFirm: "Example Pharmaceuticals Inc.",
        reportDate: "2024-06-15",
      },
    ],
    ndcProducts: [
      {
        ndc: "50580-449-10",
        proprietaryName: "Tylenol Extra Strength",
        genericName: "acetaminophen",
        dosageForm: "TABLET",
        route: "ORAL",
        labelerName: "Johnson & Johnson Consumer Inc.",
      },
    ],
    approvals: [],
  },
  {
    id: "sample-alprazolam",
    setId: "sample-alprazolam",
    brandNames: ["Xanax"],
    genericNames: ["alprazolam"],
    substanceNames: ["ALPRAZOLAM"],
    manufacturerNames: ["Pfizer"],
    productNdcs: ["0009-0029"],
    routes: ["ORAL"],
    dosageForms: ["TABLET"],
    applicationNumbers: ["NDA018276"],
    productType: "HUMAN PRESCRIPTION DRUG",
    indications:
      "XANAX is indicated for the acute treatment of generalized anxiety disorder and panic disorder with or without agoraphobia.",
    warnings:
      "Risks from concomitant use with opioids: profound sedation, respiratory depression, coma, and death. Dependence and withdrawal reactions can occur. Abuse, misuse, and addiction are risks of benzodiazepines.",
    boxedWarning:
      "WARNING: RISKS FROM CONCOMITANT USE WITH OPIOIDS; ABUSE, MISUSE, AND ADDICTION; and DEPENDENCE AND WITHDRAWAL REACTIONS.",
    dosageAndAdministration:
      "Generalized anxiety disorder: starting dose 0.25 mg to 0.5 mg three times daily. Panic disorder: starting dose 0.5 mg three times daily. Titrate at intervals of 3 to 4 days in increments of no more than 1 mg per day.",
    adverseReactions:
      "The most common adverse reactions include drowsiness, light-headedness, depression, headache, confusion, insomnia, dry mouth, constipation, and diarrhea.",
    contraindications:
      "Known hypersensitivity to alprazolam or other benzodiazepines. Concomitant use with strong CYP3A inhibitors such as ketoconazole and itraconazole. Acute narrow angle glaucoma.",
    drugInteractions:
      "Opioids increase risk of respiratory depression. CYP3A inhibitors increase alprazolam concentrations. CYP3A inducers decrease concentrations.",
    description: "Xanax (alprazolam) is a benzodiazepine.",
    summary:
      "Alprazolam (Xanax) is a benzodiazepine used for generalized anxiety disorder and panic disorder. The label warns about use with opioids, abuse and addiction, and withdrawal if stopped suddenly. Drowsiness is common. This sample summary is not medical advice.",
    shortages: [],
    recalls: [],
    ndcProducts: [
      {
        ndc: "0009-0029-01",
        proprietaryName: "Xanax",
        genericName: "alprazolam",
        dosageForm: "TABLET",
        route: "ORAL",
        labelerName: "Pharmacia & Upjohn Company LLC",
      },
    ],
    approvals: [
      {
        applicationNumber: "NDA018276",
        sponsorName: "Pfizer",
        brandName: "XANAX",
        activeIngredients: "ALPRAZOLAM",
      },
    ],
  },
  {
    id: "sample-adalimumab",
    setId: "sample-adalimumab",
    brandNames: ["Humira"],
    genericNames: ["adalimumab"],
    substanceNames: ["ADALIMUMAB"],
    manufacturerNames: ["AbbVie"],
    productNdcs: ["0074-0554"],
    routes: ["SUBCUTANEOUS"],
    dosageForms: ["INJECTION"],
    applicationNumbers: ["BLA125057"],
    productType: "HUMAN PRESCRIPTION DRUG",
    indications:
      "HUMIRA is a tumor necrosis factor (TNF) blocker indicated for rheumatoid arthritis, juvenile idiopathic arthritis, psoriatic arthritis, ankylosing spondylitis, Crohn’s disease, ulcerative colitis, plaque psoriasis, hidradenitis suppurativa, and uveitis, as described in the full prescribing information.",
    warnings:
      "Serious infections leading to hospitalization or death, including tuberculosis, bacterial sepsis, invasive fungal infections, and infections due to other opportunistic pathogens, have been observed. Lymphoma and other malignancies have been reported in children and adolescent patients treated with TNF blockers.",
    boxedWarning:
      "WARNING: SERIOUS INFECTIONS and MALIGNANCY. Increased risk of serious infections leading to hospitalization or death, including TB. Lymphoma and other malignancies, some fatal, have been reported in children and adolescent patients treated with TNF blockers.",
    dosageAndAdministration:
      "Rheumatoid arthritis, psoriatic arthritis, ankylosing spondylitis: 40 mg every other week. Crohn’s disease and ulcerative colitis adult induction and maintenance dosing are described in the full label.",
    adverseReactions:
      "The most common adverse reactions (incidence >10%) are infections (e.g. upper respiratory, sinusitis), injection site reactions, headache, and rash.",
    contraindications: "None listed as absolute in the sample excerpt; see full FDA label for details.",
    drugInteractions:
      "Avoid use with other biological DMARDs such as anakinra or abatacept because of increased risk of serious infections. Live vaccines should not be given concurrently.",
    description:
      "Humira (adalimumab) is a recombinant human IgG1 monoclonal antibody specific for human tumor necrosis factor (TNF).",
    summary:
      "Adalimumab (Humira) is a TNF-blocker injection used for several autoimmune conditions. The label has boxed warnings for serious infections, including tuberculosis, and for malignancy. Injection-site reactions and common infections are frequent labeled effects. This sample summary is not medical advice.",
    shortages: [],
    recalls: [],
    ndcProducts: [
      {
        ndc: "0074-0554-02",
        proprietaryName: "Humira",
        genericName: "adalimumab",
        dosageForm: "INJECTION",
        route: "SUBCUTANEOUS",
        labelerName: "AbbVie Inc.",
      },
    ],
    approvals: [
      {
        applicationNumber: "BLA125057",
        sponsorName: "AbbVie Inc.",
        brandName: "HUMIRA",
        activeIngredients: "ADALIMUMAB",
      },
    ],
  },
  {
    id: "sample-pembrolizumab",
    setId: "sample-pembrolizumab",
    brandNames: ["Keytruda"],
    genericNames: ["pembrolizumab"],
    substanceNames: ["PEMBROLIZUMAB"],
    manufacturerNames: ["Merck Sharp & Dohme"],
    productNdcs: ["0006-3026"],
    routes: ["INTRAVENOUS"],
    dosageForms: ["INJECTION"],
    applicationNumbers: ["BLA125514"],
    productType: "HUMAN PRESCRIPTION DRUG",
    indications:
      "KEYTRUDA is a programmed death receptor-1 (PD-1) blocking antibody indicated for multiple malignancies, including melanoma, non-small cell lung cancer, head and neck squamous cell carcinoma, urothelial cancer, and MSI-H or dMMR solid tumors, as specified in the full prescribing information.",
    warnings:
      "Immune-mediated adverse reactions, which may be severe or fatal, can occur in any organ system. Monitor for pneumonitis, colitis, hepatitis, endocrinopathies, nephritis, and severe skin reactions. Infusion-related reactions can occur.",
    boxedWarning: undefined,
    dosageAndAdministration:
      "The recommended adult dose is 200 mg every 3 weeks or 400 mg every 6 weeks as an intravenous infusion over 30 minutes, until disease progression or unacceptable toxicity, or as specified for each indication.",
    adverseReactions:
      "The most common adverse reactions include fatigue, musculoskeletal pain, decreased appetite, pruritus, diarrhea, nausea, rash, pyrexia, cough, dyspnea, and constipation.",
    contraindications: "None listed as absolute in the sample excerpt; see full FDA label.",
    drugInteractions:
      "No formal pharmacokinetic drug interaction studies have been conducted. Systemic corticosteroids or immunosuppressants may diminish the pharmacodynamic activity of pembrolizumab if used before starting therapy.",
    description:
      "Keytruda (pembrolizumab) is a humanized monoclonal antibody that binds to the PD-1 receptor and blocks its interaction with PD-L1 and PD-L2.",
    summary:
      "Pembrolizumab (Keytruda) is a PD-1 blocking antibody used for many cancers. The label emphasizes immune-mediated reactions that can affect almost any organ and may be severe. It is given as an intravenous infusion. This sample summary is not medical advice.",
    shortages: [],
    recalls: [],
    ndcProducts: [
      {
        ndc: "0006-3026-02",
        proprietaryName: "Keytruda",
        genericName: "pembrolizumab",
        dosageForm: "INJECTION",
        route: "INTRAVENOUS",
        labelerName: "Merck Sharp & Dohme LLC",
      },
    ],
    approvals: [
      {
        applicationNumber: "BLA125514",
        sponsorName: "Merck Sharp & Dohme",
        brandName: "KEYTRUDA",
        activeIngredients: "PEMBROLIZUMAB",
      },
    ],
  },
];

export const SAMPLE_NOTICE =
  "Showing labeled sample data. Live openFDA, Typesense, or Supabase results were unavailable or not configured.";
