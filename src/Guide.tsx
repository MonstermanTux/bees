import { useState, type ReactNode } from 'react';
import {
  ALCOHOL_STEPS,
  CO2_STEPS,
  LINKS,
  SOAPY_STEPS,
  STICKY_STEPS,
  SUGAR_STEPS,
} from './guide';
import { guideTreatments, type TreatmentProduct } from './treatments';

const JUMPS = [
  { href: '#guide-procedures', label: 'Procedures' },
  { href: '#guide-treatments', label: 'Treatments' },
  { href: '#guide-thresholds', label: 'Thresholds' },
] as const;

export function GuideView() {
  return (
    <section className="guide">
      <h2>Pimpama SE QLD Varroa Field Guide</h2>
      <p className="muted">Facts checked 27 Dec 2026. Flow Super is treated as a honey super for these rules.</p>

      <article className="card guide-hero">
        <h3>Flow Hive first</h3>
        <ul className="guide-tldr">
          <li>Monitor with Flow Hive CO₂ (non-lethal) and a 3–5 day sticky mat / bottom tray check.</li>
          <li>Confirm mite load with a Biosecurity QLD 300-bee wash: sugar shake, soapy water, or alcohol.</li>
          <li>Treat supers-on with Formic Pro (PER95344v2), Aluen CAP (PER95790), or Api-Bioxal in a broodless window.</li>
          <li>1 Mar–30 Nov: 5+ mites/300 = treat. Summer: 9+ = treat. Report via Bee 123 within 24 h.</li>
        </ul>
        <nav className="guide-jumps" aria-label="Guide sections">
          {JUMPS.map((jump) => (
            <a key={jump.href} className="guide-jump" href={jump.href}>
              {jump.label}
            </a>
          ))}
        </nav>
      </article>

      <h3 className="guide-section" id="guide-procedures">
        Procedures / monitoring
      </h3>
      <p className="muted guide-section-note">Flow Hive picks first, then Biosecurity QLD 300-bee methods.</p>

      <GuideCard
        id="proc-co2"
        kicker="Flow Hive · non-lethal"
        title="Flow Hive CO₂ Monitoring"
        badges={
          <>
            <span className="badge warn">Not a QLD 300-bee method</span>
            <span className="badge">Geoff / Flow Hive preferred</span>
          </>
        }
        tldr={[
          'Non-lethal Flow Hive 2 × ½-cup lunchbox check — bees wake in about 10 minutes.',
          'Not on Biosecurity QLD’s approved 300-bee list; do not use it as an NVMMP count.',
          'USDA-ARS 29 Aug 2026: EasyCheck CO₂ injector 16.0% recovery vs 40.4% lab tank.',
          'Confirm any treatment decision with sugar shake or alcohol wash.',
        ]}
      >
        <p>Flow Hive 2 × ½-cup lunchbox method (video 18 Jun 2025).</p>
        <ol className="steps">
          {CO2_STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <div className="callout">
          USDA-ARS (Journal of Apicultural Research, 29 Aug 2026): EasyCheck CO₂ injector average efficacy
          16.0%, lab CO₂ tank 40.4%; under 10% at low infestations. CO₂ is not an NVMMP 300-bee method.
          Confirm treatment decisions with sugar shake or alcohol wash.
        </div>
        <p>
          CO₂ is not on Biosecurity QLD’s approved 300-bee methods (alcohol wash, sugar shake, soapy water
          wash). Sticky mats and drone uncapping show presence only.
        </p>
        <a href={LINKS.co2Video} target="_blank" rel="noreferrer">
          Flow Hive CO₂ video
        </a>
        {' · '}
        <a href={LINKS.usdaCo2} target="_blank" rel="noreferrer">
          USDA-ARS CO₂ study
        </a>
      </GuideCard>

      <GuideCard
        id="proc-sticky"
        kicker="Flow Hive · presence only"
        title="Flow Hive Sticky Mat / Bottom Tray Check"
        badges={<span className="badge warn">Presence only · not infestation %</span>}
        tldr={[
          'Leave a sticky mat 3–5 days under a mesh screen, then check.',
          'QLD: presence or absence only — not used for mite threshold levels.',
          'A 24–72 h tray check can show presence or knockdown, not mites per 300 bees.',
          'Watch the Flow Hive tray during treatment; Formic Pro can drop thousands of mites.',
        ]}
      >
        <p>
          QLD (15 May 2026): sticky mats show presence or absence only, not used to determine mite threshold
          levels. Leave 3–5 days with a mesh screen over the mat, then check. Not a quick check. Accuracy
          depends on brood.
        </p>
        <p>
          Flow Hive: mite drop is not a reliable load measure. Watch the tray during treatment. The day after
          two Formic Pro pads, a high mite load can drop thousands of mites into the tray; mites from capped
          brood drop a few days later as brood emerges.
        </p>
        <div className="callout">
          A short tray check (for example 24–72 h) can show presence or knockdown, but it does not give mites
          per 300 bees, so it cannot be compared with the 5+ / 9+ thresholds.
        </div>
        <p>Leave sticky mat 3–5 days with a mesh screen, then check presence or absence only.</p>
        <p>
          Biosecurity QLD (15 May 2026): sticky mats are effective because 20% of mites naturally fall from
          newly emerged adults. They will not detect mites in capped brood. If left longer than 3–5 days, hive
          debris can hide mites. Mesh holes 5 mm. Corflute + vegetable oil mats can be washed and reused.
        </p>
        <ol className="steps">
          {STICKY_STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <a href={LINKS.qldCheck} target="_blank" rel="noreferrer">
          Biosecurity QLD check page
        </a>
      </GuideCard>

      <h3 className="guide-section" id="guide-qld-washes">
        Biosecurity QLD approved 300-bee methods
      </h3>

      <GuideCard
        id="proc-sugar"
        kicker="Approved · non-lethal sample"
        title="Sugar Shake"
        badges={
          <>
            <span className="badge ok">NVMMP 300-bee</span>
            <span className="badge">QLD approved</span>
          </>
        }
        tldr={[
          'Approved non-lethal 300-bee (~½ cup) wash for mite load.',
          'Less efficient than alcohol wash; icing sugar can kill some sampled bees over following days.',
          'Do not do it during honey flows.',
          'Use NVMMP thresholds: 5+ treat (Mar–Nov) or 9+ treat (summer).',
        ]}
      >
        <p>
          Biosecurity Queensland, last updated 15 May 2026. Sugar shake is less efficient than alcohol wash;
          icing sugar can kill some sampled bees over following days. Do not do it during honey flows.
        </p>
        <p>
          Sugar shaking was once thought not to kill the bees sampled; icing sugar can block spiracles and
          suffocate some bees over a few days. It takes longer than other methods and will not detect mites in
          capped brood.
        </p>
        <ol className="steps">
          {SUGAR_STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p>
          QLD also: remove suspect mites with a cotton bud, photograph them, freeze the sample, and complete
          Bee 123.
        </p>
        <p>
          NVMMP per 300 bees / ½ cup: 1 Mar–30 Nov 1–4 plan, 5+ treat. Summer 1–8 plan, 9+ treat.
        </p>
        <a href={LINKS.qldCheck} target="_blank" rel="noreferrer">
          Biosecurity QLD check page
        </a>
        {' · '}
        <a href={LINKS.nvmmpMonitoring} target="_blank" rel="noreferrer">
          NVMMP monitoring
        </a>
      </GuideCard>

      <GuideCard
        id="proc-soapy"
        kicker="Approved · lethal sample"
        title="Soapy Water Wash"
        badges={
          <>
            <span className="badge ok">NVMMP 300-bee</span>
            <span className="badge">QLD listed</span>
          </>
        }
        tldr={[
          'Biosecurity QLD listed 300-bee wash; NVMMP counts soapy water as a threshold method.',
          'Kills the sampled bees — keep the queen out of the jar.',
          '150 mL soapy water; shake 15 seconds; repeat the wash twice more.',
          'Will not detect mites in capped brood.',
        ]}
      >
        <p>
          Biosecurity Queensland, last updated 15 May 2026. A soapy water wash is an effective method of
          detecting mites. It will not detect varroa in capped brood cells. This test kills the bees sampled,
          so first find and exclude the queen.
        </p>
        <p>
          Use a low-suds dishwashing liquid, laundry liquid, or windscreen-wiper fluid. Filter paper or cloth
          makes mites easier to see. If you do not filter, allow extra time for mites to sink. If the sample
          has no mites, soapy water can be reused.
        </p>
        <p>
          NVMMP lists alcohol wash, soapy water wash, and sugar shake as standard 300-bee sampling methods.
          The QLD check page names alcohol wash and sugar shake when determining mites per 300 bees.
        </p>
        <ol className="steps">
          {SOAPY_STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <a href={LINKS.qldCheck} target="_blank" rel="noreferrer">
          Biosecurity QLD check page
        </a>
        {' · '}
        <a href={LINKS.nvmmpMonitoring} target="_blank" rel="noreferrer">
          NVMMP monitoring
        </a>
      </GuideCard>

      <GuideCard
        id="proc-alcohol"
        kicker="Approved · QLD recommended"
        title="Alcohol Wash"
        badges={
          <>
            <span className="badge ok">NVMMP 300-bee</span>
            <span className="badge">QLD recommended</span>
          </>
        }
        tldr={[
          'QLD recommended method for mites per 300 bees; NVMMP best practice.',
          'Kills the sampled bees — keep the queen out; keep alcohol away from the smoker.',
          '½ cup (~125 mL) methylated spirits or >70% ethanol; shake 15 seconds; wash 3 times.',
          'Confirm CO₂ or sticky-mat findings with this wash or a sugar shake before treating.',
        ]}
      >
        <p>
          Biosecurity Queensland, last updated 15 May 2026. Alcohol wash is the recommended method. It is
          effective for detecting mites and will not detect varroa in capped brood. This test kills the bees
          sampled, so first find and exclude the queen. Alcohol is a fire hazard — keep it away from the
          smoker.
        </p>
        <p>
          Use a shake jar with a mesh or drilled-hole lid, or a jar with an internal basket. If the sample has
          no mites, alcohol can be reused. NVMMP: alcohol wash is considered best practice for varroa
          monitoring in Australia.
        </p>
        <ol className="steps">
          {ALCOHOL_STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p>
          Internal-basket variant: after the 15-second shake, remove the basket and check the alcohol at the
          bottom of the jar, then strain and repeat twice more.
        </p>
        <a href={LINKS.qldCheck} target="_blank" rel="noreferrer">
          Biosecurity QLD check page
        </a>
        {' · '}
        <a href={LINKS.nvmmpMonitoring} target="_blank" rel="noreferrer">
          NVMMP monitoring
        </a>
      </GuideCard>

      <GuideCard
        id="guide-thresholds"
        kicker="NVMMP"
        title="NVMMP Thresholds"
        badges={<span className="badge warn">300-bee count only</span>}
        tldr={[
          'Count mites per 300 bees / ½ cup from alcohol wash, soapy water wash, or sugar shake.',
          '1 Mar–30 Nov: 1–4 plan; 5+ treat.',
          '1 Dec–28/29 Feb: 1–8 plan; 9+ treat.',
          'CO₂ and sticky mats are not NVMMP counts and cannot be scored against these bands.',
        ]}
      >
        <p>
          <strong>1 Mar–30 Nov:</strong> 1–4 mites/300 bees = plan; 5+ = treat.
          <br />
          <strong>1 Dec–28/29 Feb:</strong> 1–8 mites/300 bees = plan; 9+ = treat.
        </p>
        <p>
          NVMMP: use a standard 300-bee sample so mite loads can be compared over time. Thresholds are based
          on overseas information and may be updated for Australian conditions.
        </p>
        <p>
          Monitor monthly (every 3–6 weeks) with a 300-bee wash, plus pre- and post-treatment checks. SE QLD
          hives brood almost year-round, so monitor closely even in winter.
        </p>
        <a href={LINKS.nvmmpMonitoring} target="_blank" rel="noreferrer">
          NVMMP monitoring
        </a>
      </GuideCard>

      <GuideCard
        id="guide-bee123"
        kicker="QLD notifiable"
        title="Bee 123 (24 h notification)"
        badges={<span className="badge treat">Report within 24 h</span>}
        tldr={[
          'Varroa destructor is category 2 restricted matter in QLD and still notifiable.',
          'Report detections within 24 h via Bee 123.',
          'QLD also asks beekeepers to lodge hive checks on Bee 123, even if no mites are found.',
          'If the form is unavailable, email varroa@dpi.qld.gov.au.',
        ]}
      >
        <p>
          Varroa destructor is category 2 restricted matter in QLD and still notifiable. Report detections
          within 24 h via Bee 123.
        </p>
        <p>
          Biosecurity QLD: report all hive checks using the Bee 123 form, even if you do not find mites.
          Photograph suspect mites and attach the photo. Keep samples frozen in a sealed bag.
        </p>
        <a href={LINKS.qldVarroa} target="_blank" rel="noreferrer">
          Biosecurity Queensland varroa mite
        </a>
        {' · '}
        <a href={LINKS.qldCheck} target="_blank" rel="noreferrer">
          Biosecurity QLD — check your hives
        </a>
      </GuideCard>

      <h3 className="guide-section" id="guide-treatments">
        Treatments
      </h3>
      <p className="muted guide-section-note">
        Flow Hive / Flow Frame supers-on compatible picks first. Honey-super badges stay on every card.
      </p>

      {guideTreatments().map((product) => (
        <TreatmentCard key={product.id} product={product} />
      ))}

      <GuideCard
        id="treat-heat"
        kicker="Caution"
        title="Heat treating / hyperthermia"
        badges={<span className="badge warn">Not recommended for one backyard Flow Hive</span>}
        tldr={[
          'Recognised mechanical control: 40–42 °C for 1.5–3 h.',
          'About $6,000 capital cost.',
          'Not recommended for a single backyard Flow Hive.',
        ]}
      >
        <p className="muted">
          Hyperthermia (40–42 °C for 1.5–3 h) is a recognised mechanical control, but about $6,000 capital cost
          and not recommended for a single backyard Flow Hive.
        </p>
        <a href={LINKS.nvmmpHyper} target="_blank" rel="noreferrer">
          NVMMP hyperthermia
        </a>
      </GuideCard>

      <h3 className="guide-section" id="guide-reference">
        Reference
      </h3>

      <GuideCard
        id="guide-seasonal"
        title="Seasonal Plan (Pimpama SE QLD)"
        tldr={[
          'Monitor monthly with a 300-bee wash; report detections via Bee 123 within 24 h.',
          'Cooler months: Formic Pro PER95344v2, 2 strips / 7 days, supers may stay on.',
          'Warmer months: Aluen CAP PER95790, supers on, 0-day withholding after removal.',
          'Avoid synthetics first-line in SE QLD; Apistan permit expired — do not use.',
        ]}
      >
        <p>
          Monitor monthly (every 3–6 weeks) with a 300-bee (~½ cup) wash, plus pre- and post-treatment checks.
          Report detections within 24 h via Bee 123. SE QLD hives brood almost year-round, so monitor closely
          even in winter.
        </p>
        <p>
          <strong>1 Mar–30 Nov:</strong> 1–4 mites/300 bees = plan; 5+ = treat.
          <br />
          <strong>1 Dec–28/29 Feb:</strong> 1–8 mites/300 bees = plan; 9+ = treat.
        </p>
        <p>
          Restart: let a new nuc or caught swarm settle a few days, then run a baseline 300-bee wash. Before the
          Flow Super goes on (or while broodless in a swarm) is the cleanest window for a knockdown if needed.
        </p>
        <p>
          <strong>Cooler months (approx. Apr–Oct, daytime highs 10–29.5 °C):</strong> Formic Pro (PER95344v2), 2
          strips for 7 days. Supers may stay on; 2-week harvest withholding after treatment ends. Colony ≥ 6
          frames of bees; full-width open entrance; do not use with vented/screened bottom boards (close/seal
          bottom tray); check queen-right 1 month later.
        </p>
        <p>
          <strong>Warmer months (approx. Nov–Mar, daytime highs &gt; 29.5 °C):</strong> Aluen CAP (PER95790), 4
          strips for an 8–10 frame hive (2 for a 5–6 frame nuc) for 42 days. Supers on; 0-day withholding after
          removal. Broodless knockdown: Api-Bioxal (PER94609/PER96496), 0-day withholding, max 2 treatments/year
          (min 5 days apart). Third rotation, Flow Super OFF: Apiguard (Reg 65570 + PER94655), 6 weeks, up to
          40 °C.
        </p>
        <div className="callout danger">
          SE QLD synthetic resistance: Biosecurity QLD (1 Dec 2026) reports resistance to pyrethroids
          (Bayvarol/Apistan) and amitraz (Apivar/Apitraz) in South East Queensland. Avoid synthetics as
          first-line. Apistan permit is expired (AHBIC, 28 Oct 2026) — do not use.
        </div>
        <p className="muted">
          Hyperthermia (40–42 °C for 1.5–3 h) is a recognised mechanical control, but about $6,000 capital cost
          and not recommended for a single backyard Flow Hive.
        </p>
      </GuideCard>

      <GuideCard
        id="guide-apvma-table"
        title="APVMA Treatment & Flow Super Table"
        tldr={[
          'Sources: AHBIC table 28 Oct 2026 unless noted.',
          'Flow Frame plastic compatibility: unknown.',
          'Supers On / Off badges match each permit or label.',
          'Apistan and homemade oxalic + glycerin strips: DO NOT USE.',
        ]}
      >
        <p className="muted">Sources: AHBIC table 28 Oct 2026 unless noted. Flow Frame plastic compatibility: unknown.</p>
        <div className="stack">
          {guideTreatments().map((p) => (
            <div key={p.id} className={`callout ${p.doNotUse ? 'danger' : ''}`}>
              <div className="spread">
                <strong>{p.name}</strong>
                <span className={`badge ${p.supersOn ? 'on' : 'off'}`}>
                  Supers {p.supersOn ? 'On' : 'Off'}
                </span>
              </div>
              <p className="muted" style={{ margin: '6px 0' }}>
                {p.permit} · {p.active}
              </p>
              <p style={{ margin: '4px 0' }}>Withholding: {p.withholding}</p>
              <p style={{ margin: '4px 0' }}>Temp: {p.temp}</p>
              {p.doNotUse && <p style={{ margin: '6px 0 0' }}>DO NOT USE</p>}
            </div>
          ))}
        </div>
      </GuideCard>

      <GuideCard
        id="guide-formic-strips"
        title="Formic Pro 1-Strip vs 2-Strip & Tray"
        badges={<span className="badge treat">QLD permit: 2 strips / 7 days</span>}
        tldr={[
          'APVMA PER95344v2: only 2 strips for 7 days on the lower brood top bars.',
          'Flow Hive 1-strip (10+10 day) method is off-label in QLD (inferred).',
          'Bottom-tray / pest-management-tray placement is off-label in QLD (inferred).',
          'Honey super can stay on; wait 2 weeks after treatment before harvest.',
        ]}
      >
        <FormicPermitDetails />
      </GuideCard>

      <GuideCard
        id="guide-links"
        title="Verified Links & Reporting"
        tldr={[
          'Varroa is category 2 restricted matter in QLD and still notifiable.',
          'Report detections within 24 h via Bee 123.',
          'Use the Biosecurity QLD, AHBIC, NVMMP, and Flow Hive sources below.',
        ]}
      >
        <p>
          Varroa destructor is category 2 restricted matter in QLD and still notifiable. Report within 24 h via
          Bee 123.
        </p>
        <ul>
          <LinkItem href={LINKS.qldVarroa}>Biosecurity Queensland varroa mite</LinkItem>
          <LinkItem href={LINKS.qldCheck}>Biosecurity QLD — check your hives</LinkItem>
          <LinkItem href={LINKS.ahbicTable}>AHBIC Varroa Chemical Treatment Table (28 Oct 2026)</LinkItem>
          <LinkItem href={LINKS.nvmmpChemicals}>NVMMP chemical control options</LinkItem>
          <LinkItem href={LINKS.nvmmpMonitoring}>NVMMP monitoring</LinkItem>
          <LinkItem href={LINKS.nvmmpIpm}>NVMMP IPM</LinkItem>
          <LinkItem href={LINKS.nvmmpPlan}>NVMMP treatment plan</LinkItem>
          <LinkItem href={LINKS.nvmmpFormic}>NVMMP Formic Pro</LinkItem>
          <LinkItem href={LINKS.nvmmpAluen}>NVMMP Aluen CAP</LinkItem>
          <LinkItem href={LINKS.nvmmpBioxalSol}>NVMMP Api-Bioxal solution</LinkItem>
          <LinkItem href={LINKS.flowFormicProduct}>Flow Hive AU Formic Pro</LinkItem>
          <LinkItem href={LINKS.formicVideo}>How to apply Formic Pro (11 Mar 2026)</LinkItem>
          <LinkItem href={LINKS.formicQa}>Formic Pro / MAQS Q&A (5 Aug 2025)</LinkItem>
          <LinkItem href={LINKS.co2Video}>Using CO₂ to monitor (Jun 2025)</LinkItem>
          <LinkItem href={LINKS.monitoringMethods}>Monitoring methods (19 Dec 2025)</LinkItem>
          <LinkItem href={LINKS.flowOxalicStrips}>Oxalic drizzle and strip treatments</LinkItem>
        </ul>
      </GuideCard>
    </section>
  );
}

function TreatmentCard({ product }: { product: TreatmentProduct }) {
  const supersLabel =
    product.supersOn === true ? 'Supers On' : product.supersOn === false ? 'Supers Off' : 'Do not use';
  return (
    <GuideCard
      id={`treat-${product.id}`}
      kicker={product.doNotUse ? 'Do not use' : product.syntheticCaution ? 'Caution · synthetic' : 'Treatment'}
      title={product.name}
      danger={product.doNotUse}
      badges={
        <>
          <span className={`badge ${product.supersOn ? 'on' : 'off'}`}>{supersLabel}</span>
          <span className="badge">{product.permit}</span>
          {product.doNotUse && <span className="badge treat">DO NOT USE</span>}
        </>
      }
      tldr={treatmentTldr(product)}
    >
      <p className="muted">
        {product.permit} · {product.active} · {product.status}
      </p>
      <p>
        Flow Super:{' '}
        <span className={`badge ${product.supersOn ? 'on' : 'off'}`}>
          {product.supersOn ? 'Supers On OK' : 'Supers Off'}
        </span>
      </p>
      <p className="muted">{product.supersNote}</p>
      {product.warning && <div className="callout danger">{product.warning}</div>}
      {product.id === 'formic-pro' && (
        <div className="callout">
          QLD permit PER95344v2: only 2 strips for 7 days on the lower brood top bars. 1-strip 10+10 day and
          bottom-tray placement are not specified on the permit.
        </div>
      )}
      <p>Withholding: {product.withholding}</p>
      <p>Temp: {product.temp}</p>
      <p>{product.dose}</p>
      {product.doNotUse && <p>DO NOT USE</p>}
      {product.id === 'formic-pro' && <FormicPermitDetails />}
      {product.id === 'aluen-cap' && (
        <p>
          <a href={LINKS.nvmmpAluen} target="_blank" rel="noreferrer">
            NVMMP Aluen CAP
          </a>
        </p>
      )}
      {product.id === 'api-bioxal' && (
        <p>
          <a href={LINKS.nvmmpBioxalSol} target="_blank" rel="noreferrer">
            NVMMP Api-Bioxal solution
          </a>
          {' · '}
          <a href={LINKS.nvmmpBioxalPwd} target="_blank" rel="noreferrer">
            NVMMP Api-Bioxal powder
          </a>
        </p>
      )}
      {product.id === 'apiguard' && (
        <p>
          <a href={LINKS.nvmmpApiguard} target="_blank" rel="noreferrer">
            NVMMP Apiguard
          </a>
        </p>
      )}
      {product.id === 'bayvarol' && (
        <p>
          <a href={LINKS.nvmmpBayvarol} target="_blank" rel="noreferrer">
            NVMMP Bayvarol
          </a>
        </p>
      )}
      {product.id === 'apivar' && (
        <p>
          <a href={LINKS.nvmmpApivar} target="_blank" rel="noreferrer">
            NVMMP Apivar
          </a>
        </p>
      )}
      {product.id === 'apitraz' && (
        <p>
          <a href={LINKS.nvmmpApitraz} target="_blank" rel="noreferrer">
            NVMMP Apitraz
          </a>
          {' · '}
          <a href={LINKS.per95905} target="_blank" rel="noreferrer">
            PER95905
          </a>
        </p>
      )}
      {product.id === 'apistan' && (
        <p>
          <a href={LINKS.nvmmpApistan} target="_blank" rel="noreferrer">
            NVMMP Apistan
          </a>
        </p>
      )}
      {product.id === 'homemade-oa-glycerin' && (
        <p>
          <a href={LINKS.flowOxalicStrips} target="_blank" rel="noreferrer">
            Flow Hive AU — oxalic drizzle and strip treatments
          </a>
        </p>
      )}
    </GuideCard>
  );
}

function treatmentTldr(product: TreatmentProduct): string[] {
  switch (product.id) {
    case 'formic-pro':
      return [
        'APVMA PER95344v2: 2 strips / 7 days on lower brood top bars.',
        'Supers ON = Yes. 2-week harvest withholding after treatment ends.',
        'Daytime highs 10–29.5 °C. Close/seal the bottom board or tray.',
        'Flow Hive 1-strip (10+10 day) and bottom-tray placement are off-label in QLD (inferred).',
      ];
    case 'aluen-cap':
      return [
        'Oxalic acid dihydrate strips · APVMA PER95790.',
        'Supers ON = Yes. 0-day withholding after strip removal.',
        '4 strips for 42 days (8–10 frame hive); 2 strips for a 5–6 frame nuc.',
        'No upper temp limit listed — usable through SE QLD summer.',
      ];
    case 'api-bioxal':
      return [
        'Oxalic acid · APVMA PER94609 / PER96496.',
        'Supers ON = Yes. 0-day withholding.',
        'Broodless windows only — kills phoretic mites, not capped brood.',
        'Max 2 treatments/year, at least 5 days apart.',
      ];
    case 'bayvarol':
      return [
        'Flumethrin · Reg 94029 + PER95037. Supers ON = Yes, not for comb honey.',
        'Only for severe infestations threatening the colony.',
        'SE QLD: pyrethroid resistance detected — avoid as first-line.',
      ];
    case 'apiguard':
      return [
        'Thymol · Reg 65570 / PER94655. Supers OFF.',
        '6 weeks, works up to 40 °C. 0-day withholding; may taint taste.',
        'Remove all honey supers because thymol may taint honey.',
      ];
    case 'apivar':
      return [
        'Amitraz · label P88615 / PER95905. Supers OFF.',
        'PER95905: DO NOT use when honey supers are present.',
        'SE QLD: amitraz resistance detected — avoid as first-line.',
      ];
    case 'apitraz':
      return [
        'Amitraz · PER95905. Supers OFF while strips are in.',
        '2-week withholding after end of treatment.',
        'SE QLD: amitraz resistance detected — avoid as first-line.',
      ];
    case 'apistan':
      return [
        'Tau-fluvalinate. Permit expired (AHBIC, 28 Oct 2026).',
        'AHBIC: NO LEGAL PERMIT OR LABEL. DO NOT USE.',
        'Treat as not legal until confirmed.',
      ];
    case 'homemade-oa-glycerin':
      return [
        'Homemade oxalic acid + glycerin strips are not legal in Australia.',
        'DO NOT USE.',
        'Flow Hive AU / NSW DPI note, 29 Sep 2025.',
      ];
    default:
      return [
        `${product.permit} · ${product.active}`,
        product.supersOn ? 'Supers ON = Yes' : 'Supers OFF',
        `Withholding: ${product.withholding}`,
        product.dose,
      ];
  }
}

function FormicPermitDetails() {
  return (
    <>
      <div className="callout danger">
        Only 2 strips for 7 days on the top bars of the lower brood chamber is specified in APVMA PER95344v2
        for QLD. The 1-strip (10 + 10 day) method and putting strips in the bottom tray are not specified on
        that permit.
      </div>
      <p>
        <strong>Flow Hive videos (5 Aug 2025 Q&A and 11 Mar 2026 how-to):</strong> “two pads for 14 days” or
        “one pad for 10 days and then swap it for the other pad for another 10 days” as a gentler dose. One
        pad placed central. Small colonies often use one pad. Honey super can stay on; wait 2 weeks after
        treatment. Flow Hive’s 14-day wording does not match the Australian permit or the Flow Hive AU product
        page, which both say 7 days.
      </p>
      <p>
        <strong>Tray:</strong> Flow Hive said pads can go in the pest management tray and “it works just the
        same”, and also that this is off-label. PER95344v2 has no tray placement.
      </p>
      <p>
        Permit: 2 strips/hive, 7 days. Daytime high 10–29.5 °C. Do not harvest for 2 weeks from the end of
        treatment. Screen bottom boards closed. Minimum one month between applications. Manufacturer NZ/AU
        guide (Mar 2026): always use two strips.
      </p>
      <p>
        <a href={LINKS.per95344} target="_blank" rel="noreferrer">
          PER95344 Version 2 (Wayback copy, 4 Jun 2026)
        </a>
        {' · '}
        <a href={LINKS.formicQa} target="_blank" rel="noreferrer">
          Flow Hive Formic Pro Q&A
        </a>
        {' · '}
        <a href={LINKS.nodGuide} target="_blank" rel="noreferrer">
          NOD NZ/AU Formic Pro guide
        </a>
        {' · '}
        <a href={LINKS.nvmmpFormic} target="_blank" rel="noreferrer">
          NVMMP Formic Pro
        </a>
        {' · '}
        <a href={LINKS.flowFormicProduct} target="_blank" rel="noreferrer">
          Flow Hive AU Formic Pro
        </a>
      </p>
    </>
  );
}

function GuideCard({
  id,
  title,
  kicker,
  badges,
  tldr,
  danger,
  children,
}: {
  id: string;
  title: string;
  kicker?: string;
  badges?: ReactNode;
  tldr: string[];
  danger?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = `${id}-details`;

  function toggle() {
    setOpen((value) => !value);
  }

  return (
    <article className={`card guide-card${danger ? ' guide-card-danger' : ''}`} id={id}>
      <button
        type="button"
        className="guide-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        <span className="guide-toggle-copy">
          {kicker && <span className="guide-kicker">{kicker}</span>}
          <span className="guide-title">{title}</span>
        </span>
        <span className={`guide-chevron${open ? ' open' : ''}`} aria-hidden="true">
          ▾
        </span>
      </button>
      {badges && <div className="row guide-badges">{badges}</div>}
      <p className="guide-tldr-label">TL;DR</p>
      <ul className="guide-tldr">
        {tldr.slice(0, 5).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <button
        type="button"
        className="ghost guide-details-btn"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        {open ? 'Hide details' : 'Details'}
      </button>
      <div id={panelId} className="guide-details" hidden={!open}>
        {children}
      </div>
    </article>
  );
}

function LinkItem({ href, children }: { href: string; children: ReactNode }) {
  return (
    <li>
      <a href={href} target="_blank" rel="noreferrer">
        {children}
      </a>
    </li>
  );
}
