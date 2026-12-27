export const LINKS = {
  formicVideo: 'https://www.youtube.com/watch?v=G-a0FwFArX0',
  formicQa: 'https://www.youtube.com/watch?v=wWia6P9kXJk',
  treatmentOptions: 'https://www.youtube.com/watch?v=IbQ7cidilnU',
  crashOverview: 'https://www.youtube.com/watch?v=OCkvOTxjOLI',
  varroaAu2022: 'https://www.youtube.com/watch?v=eJhu-ZdixAU',
  co2Video: 'https://www.youtube.com/watch?v=Cv554svI58M',
  introVarroa: 'https://www.youtube.com/watch?v=PpilvxhQAdk',
  monitoringOverview: 'https://www.youtube.com/watch?v=E3MJA-9GkkE',
  monitoringMethods: 'https://www.youtube.com/watch?v=fpSGpHqQvrM',
  formicShort: 'https://www.youtube.com/watch?v=VBPiMVz-zUo',
  flowWhatToDo: 'https://www.honeyflow.com.au/blogs/beekeeping-basics/varroa-mites-what-do-i-do',
  flowPests: 'https://www.honeyflow.com.au/blogs/pests-and-diseases/varroa-mite',
  flowOxalicStrips:
    'https://www.honeyflow.com.au/blogs/pests-and-diseases/observations-on-oxalic-acid-drizzle-and-strip-treatments',
  flowFormicProduct: 'https://www.honeyflow.com.au/products/formic-pro',
  flowOxalicProduct: 'https://www.honeyflow.com.au/products/oxalic-acid',
  beekeeperTable:
    'https://cdn.shopify.com/s/files/1/1034/5137/files/TheBeekeeper.org_-_Varroa_treatment_table.pdf?v=1785408689',
  flowVarroaShb: 'https://www.honeyflow.com.au/pages/varroa-small-hive-beetle',
  flowVarroaShbDo: 'https://www.honeyflow.com.au/pages/varroa-shb-what-to-do',
  flowSupport: 'https://support.honeyflow.com/what-is-the-varroa-mite/',
  nvmmpChemicals: 'https://www.varroa.org.au/chemicals',
  ahbicTable: 'https://honeybee.org.au/wp-content/uploads/2026/10/AHBIC-Varroa-Chemical-Treatment-Table-28-10-2026.pdf',
  nvmmpFormic: 'https://www.varroa.org.au/formic-pro',
  nvmmpBioxalSol: 'https://www.varroa.org.au/api-bioxal-solution',
  nvmmpBioxalPwd: 'https://www.varroa.org.au/api-bioxal-powder',
  nvmmpAluen: 'https://www.varroa.org.au/aluen-cap',
  nvmmpApiguard: 'https://www.varroa.org.au/apiguard',
  nvmmpBayvarol: 'https://www.varroa.org.au/bayvarol',
  nvmmpApivar: 'https://www.varroa.org.au/apivar',
  nvmmpApitraz: 'https://www.varroa.org.au/apitraz',
  nvmmpApistan: 'https://www.varroa.org.au/apistan',
  per95905: 'https://www.varroa.org.au/s/PER95905.pdf',
  qldVarroa:
    'https://www.business.qld.gov.au/industries/farms-fishing-forestry/agriculture/biosecurity/animals/invasive/prohibited/varroa-mite',
  nvmmpMonitoring: 'https://www.varroa.org.au/monitoring',
  nvmmpIpm: 'https://www.varroa.org.au/ipm',
  nvmmpPlan: 'https://www.varroa.org.au/treatment-plan',
  nvmmpHyper: 'https://www.varroa.org.au/hyperthermia',
  per95344:
    'https://web.archive.org/web/20260604005049id_/https://permits.apvma.gov.au/PER95344.PDF',
  nodGuide: 'https://nodglobal.com/wp-content/uploads/2026/03/NZAU-FormicPro-Guide_2026_DIGITAL.pdf',
  qldCheck:
    'https://www.business.qld.gov.au/industries/farms-fishing-forestry/agriculture/animal/industries/bees/varroa-mite/check',
  usdaCo2: 'https://www.tandfonline.com/doi/full/10.1080/00218839.2026.2711491',
} as const;

export const CO2_STEPS = [
  'Take frames from the middle of the brood nest; check the queen is not on them. Shake bees into a wide, flat container (or the Flow Hive lid).',
  'Use two ½-cup scoops instead of one (Flow Hive’s change, to get closer to the alcohol wash).',
  'Put fly screen over the top, then the lid; hold the lid.',
  'Inject CO₂ (carbonator or CO₂ cylinder), normally about 10 seconds, until bees let go and fall. They must be fully anaesthetised.',
  'Turn it over and shake the bees back and forth on the fly screen “like you’re gold panning” for 30 seconds.',
  'Count the mites that fell through.',
  'Return the bees to the hive; they wake in about 10 minutes.',
  'Wipe the surface with alcohol before the next hive, because the mites are sleepy, not dead.',
];

export const SUGAR_STEPS = [
  'Partly fill a small bucket (500 mL–1 L, white or clear) with clean water.',
  'Put a heaped tablespoon of pure icing sugar into the shake jar through the mesh lid or a strainer.',
  'Add ½ cup of nurse bees (about 300) from the middle 3 frames of the brood box. Keep the queen out. Seal with the solid lid.',
  'Gently roll the jar about 2 minutes. Wait 2 minutes and roll again. Rest 1 minute.',
  'Swap to the mesh lid, turn the jar upside down over the water and shake vigorously for 1 minute.',
  'Add another heaped tablespoon of icing sugar and repeat the roll and shake steps.',
  'Mites float on the water. Stir to dissolve the sugar, then count.',
  'Release the bees back into the hive.',
];

export const STICKY_STEPS = [
  'Place the mesh screen on top of the sticky side of the sticky mat (skip if using mesh on corflute).',
  'Insert the mat or corflute on the mesh/solid bottom board of the hive.',
  'Leave it for 3–5 days.',
  'Remove the mat or corflute and check for mites.',
  'If mites are present, take a photo of the suspect mites.',
  'Place the mat/corflute in a sealable plastic bag or container and store it in the freezer.',
  'Complete the Bee 123 form and attach a photograph. If you cannot access the form, email varroa@dpi.qld.gov.au.',
];

export const ALCOHOL_STEPS = [
  'Remove the lid from the shake jar and add ½ cup (about 125 mL) of pure methylated spirits (preferably clear) or more than 70% ethanol.',
  'Open the hive and remove supers and the queen excluder to expose the brood box. Keep the queen out of the sample.',
  'Select 1 or 2 of the middle 3 frames of the brood cluster. Shake bees into a tub and collect ½ cup (about 300 bees) into the jar.',
  'Seal with the solid lid and shake vigorously for at least 15 seconds.',
  'Strain the alcohol through filter paper or cloth. Bees stay in the jar; mites remain on the filter.',
  'Check the filter for mites. Repeat the wash a further 2 times. Reuse the solution over 2–3 hives until it discolours too much.',
  'If suspect mites are present, photograph them, bag the filter, and freeze it. Complete Bee 123. Discard the dead bees away from the hive.',
];

export const SOAPY_STEPS = [
  'Prepare soapy water: 1 teaspoon of low-suds dishwashing liquid, laundry liquid, or windscreen-wiper fluid per litre of water.',
  'Add 150 mL of soapy water to a shake jar with a removable internal basket. Keep the queen out of the sample.',
  'Collect ½ cup of bees (about 300) from 1 or 2 of the middle 3 brood-cluster frames.',
  'Seal with the solid lid and shake or swirl vigorously for at least 15 seconds.',
  'Remove the internal basket, check the liquid, then strain through filter paper or cloth. Wait until bubbles disappear before counting mites.',
  'Repeat the wash a further 2 times. If the sample has no mites, soapy water can be reused on other hives.',
  'If suspect mites are present, photograph them, bag the filter, and freeze it. Complete Bee 123. Discard the dead bees away from the hive.',
];
