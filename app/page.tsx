"use client";

import { useEffect, useMemo, useState } from "react";

type Boundary = "private" | "proof" | "public";
type DataItem = { id: string; name: string; boundary: Boundary; sensitive: boolean };
type SeedItem = readonly [string, Boundary, boolean];

const examples = {
  credential: {
    label: "Education credential",
    workflow: "A graduate proves they hold a valid degree without publishing their marks, student ID, or certificate.",
    items: [
      ["Student identity", "private", true], ["Certificate file", "private", true],
      ["Degree is valid", "proof", false], ["Minimum graduation year met", "proof", false],
      ["Verification rules", "public", false], ["Proof status", "public", false],
    ],
  },
  ngo: {
    label: "NGO eligibility",
    workflow: "A beneficiary proves they qualify for assistance without exposing their medical, financial, or identity records.",
    items: [
      ["Identity record", "private", true], ["Income evidence", "private", true],
      ["Eligibility threshold met", "proof", false], ["Program region matched", "proof", false],
      ["Eligibility policy", "public", false], ["Anonymous approval status", "public", false],
    ],
  },
  compliance: {
    label: "Workplace compliance",
    workflow: "A contractor proves they passed a required background check without revealing the underlying report.",
    items: [
      ["Background report", "private", true], ["Government identifier", "private", true],
      ["Check passed", "proof", false], ["Report is not expired", "proof", false],
      ["Accepted check standard", "public", false], ["Verification timestamp", "public", false],
    ],
  },
} as const;

const boundaryCopy: Record<Boundary, { short: string; description: string }> = {
  private: { short: "Keep private", description: "Raw inputs stay off the public ledger." },
  proof: { short: "Disclose by proof", description: "Reveal only a minimum claim or outcome." },
  public: { short: "Make verifiable", description: "Publish rules and non-sensitive state." },
};

function makeItems(seed: readonly SeedItem[] = examples.credential.items): DataItem[] {
  return seed.map(([name, boundary, sensitive], index) => ({ id: `${Date.now()}-${index}`, name, boundary, sensitive }));
}

export default function Home() {
  const [step, setStep] = useState(1);
  const [workflow, setWorkflow] = useState("");
  const [items, setItems] = useState<DataItem[]>(makeItems());
  const [newItem, setNewItem] = useState("");
  const [copied, setCopied] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem("rpb-draft-v1");
        if (saved) {
          const draft = JSON.parse(saved);
          if (typeof draft.workflow === "string") setWorkflow(draft.workflow);
          if (Array.isArray(draft.items) && draft.items.length) setItems(draft.items);
          if ([1, 2, 3].includes(draft.step)) setStep(draft.step);
        }
      } catch { /* A broken local draft should never block the tool. */ }
      finally { setHydrated(true); }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("rpb-draft-v1", JSON.stringify({ workflow, items, step }));
  }, [hydrated, workflow, items, step]);

  const grouped = useMemo(() => ({
    private: items.filter((item) => item.boundary === "private"),
    proof: items.filter((item) => item.boundary === "proof"),
    public: items.filter((item) => item.boundary === "public"),
  }), [items]);

  const checks = useMemo(() => {
    const warnings: string[] = [];
    const exposed = items.filter((item) => item.sensitive && item.boundary === "public");
    if (exposed.length) warnings.push(`${exposed.length} sensitive field${exposed.length > 1 ? "s are" : " is"} marked public.`);
    if (!grouped.proof.length) warnings.push("No selectively disclosed claim has been defined.");
    if (!grouped.private.length) warnings.push("No private source data has been identified.");
    if (!grouped.public.length) warnings.push("Add at least one public rule or verification outcome.");
    return warnings;
  }, [grouped, items]);

  const markdown = useMemo(() => {
    const list = (boundary: Boundary) => grouped[boundary].length
      ? grouped[boundary].map((item) => `- ${item.name}${item.sensitive ? " *(sensitive)*" : ""}`).join("\n")
      : "- None defined";
    return `# Rational Privacy Blueprint\n\n## Intended proof\n${workflow || "Not defined"}\n\n## Keep private\n${list("private")}\n\n## Disclose by proof\n${list("proof")}\n\n## Make verifiable\n${list("public")}\n\n## Design checks\n${checks.length ? checks.map((check) => `- ⚠ ${check}`).join("\n") : "- ✓ No obvious boundary conflicts detected."}\n\n## Implementation questions\n- Who attests that the private input is valid?\n- Can the proof be replayed, linked, or correlated?\n- When should a credential or proof expire?\n- What does a user explicitly consent to disclose?\n- What must be auditable without exposing personal data?\n\n---\nCreated with Rational Privacy Blueprint, an independent educational tool. Review the design with privacy, legal, and security specialists before implementation.`;
  }, [checks, grouped, workflow]);

  function chooseExample(key: keyof typeof examples) {
    const example = examples[key];
    setWorkflow(example.workflow);
    setItems(makeItems(example.items));
  }

  function changeBoundary(id: string, boundary: Boundary) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, boundary } : item));
  }

  function addItem() {
    const name = newItem.trim();
    if (!name) return;
    setItems((current) => [...current, { id: crypto.randomUUID(), name, boundary: "private", sensitive: true }]);
    setNewItem("");
  }

  function downloadBlueprint() {
    const blob = new Blob([markdown], { type: "text/markdown" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "rational-privacy-blueprint.md";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 0);
  }

  async function copyBlueprint() {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const fallback = document.createElement("textarea");
      fallback.value = markdown;
      fallback.style.position = "fixed";
      fallback.style.opacity = "0";
      document.body.appendChild(fallback);
      fallback.select();
      document.execCommand("copy");
      fallback.remove();
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  function reset() {
    setStep(1); setWorkflow(""); setItems(makeItems()); setCopied(false);
    localStorage.removeItem("rpb-draft-v1");
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Rational Privacy Blueprint home"><span className="brandMark">RP</span><span>Rational Privacy Blueprint</span></a>
        <nav aria-label="Main navigation"><a href="#how">How it works</a><a href="#sources">Sources</a><a href="https://github.com/Arun5768/rational-privacy-blueprint" target="_blank" rel="noreferrer">GitHub ↗</a></nav>
      </header>

      <section className="hero" id="top">
        <div className="eyebrow">PRIVACY DESIGN, BEFORE THE CODE</div>
        <h1>Decide what the chain<br />should <em>never</em> learn.</h1>
        <p className="lead">Turn a real workflow into a reviewable data map: what stays private, what becomes public, and what can be selectively disclosed.</p>
        <div className="heroMeta"><span><i /> Works entirely in your browser</span><span>Exports Markdown</span><span>No account required</span></div>
      </section>

      <section className="toolShell" aria-label="Privacy blueprint builder">
        <div className="progress" aria-label={`Step ${step} of 3`}>
          {["Define", "Classify", "Review"].map((label, index) => <div key={label} className={step >= index + 1 ? "active" : ""}><b>0{index + 1}</b><span>{label}</span></div>)}
        </div>

        {step === 1 && <div className="stepGrid">
          <article className="builderCard">
            <div className="stepLabel">01 / DEFINE THE INTENDED PROOF</div>
            <h2>What should a user be able to prove?</h2>
            <p>Describe the outcome first. Do not decide which personal data to expose yet.</p>
            <label htmlFor="workflow">Your use case</label>
            <textarea id="workflow" value={workflow} onChange={(event) => setWorkflow(event.target.value)} placeholder="Example: A volunteer proves they completed safety training without publishing their identity or certificate." rows={5} />
            <div className="examples" aria-label="Example workflows">
              {(Object.keys(examples) as Array<keyof typeof examples>).map((key) => <button key={key} onClick={() => chooseExample(key)}>{examples[key].label}</button>)}
            </div>
            <button className="primary" disabled={workflow.trim().length < 20} onClick={() => setStep(2)}>Map the data boundary <span>→</span></button>
          </article>
          <aside className="previewCard">
            <div className="previewHead"><span>BLUEPRINT PREVIEW</span><b>{workflow.trim().length >= 20 ? "READY" : "WAITING"}</b></div>
            <p className="previewUseCase">{workflow.trim() || "Your intended proof will become the first line of the blueprint."}</p>
            {(Object.keys(boundaryCopy) as Boundary[]).map((key) => <div className={`boundary ${key}`} key={key}><span className="boundaryIcon">{key === "private" ? "P" : key === "proof" ? "D" : "V"}</span><div><b>{boundaryCopy[key].short}</b><small>{boundaryCopy[key].description}</small></div></div>)}
            <p className="footnote">No personal data is uploaded. Your draft stays on this device.</p>
          </aside>
        </div>}

        {step === 2 && <div className="classifyPanel">
          <div className="panelIntro"><div><div className="stepLabel">02 / CLASSIFY THE DATA</div><h2>Draw a deliberate boundary.</h2><p>For each field, choose the smallest disclosure that still makes the workflow useful.</p></div><button className="textButton" onClick={() => setStep(1)}>← Edit use case</button></div>
          <div className="classificationKey">
            {(Object.keys(boundaryCopy) as Boundary[]).map((key) => <div key={key} className={key}><b>{boundaryCopy[key].short}</b><span>{boundaryCopy[key].description}</span></div>)}
          </div>
          <div className="dataTable" role="table" aria-label="Data boundary classifications">
            <div className="dataHeader" role="row"><span>Data or claim</span><span>Boundary</span><span>Risk</span><span /></div>
            {items.map((item) => <div className="dataRow" role="row" key={item.id}>
              <div><b>{item.name}</b></div>
              <div className="boundaryButtons">{(["private", "proof", "public"] as Boundary[]).map((key) => <button key={key} aria-label={`Classify ${item.name} as ${boundaryCopy[key].short}`} className={item.boundary === key ? `selected ${key}` : ""} onClick={() => changeBoundary(item.id, key)}>{key === "private" ? "Private" : key === "proof" ? "Proof" : "Public"}</button>)}</div>
              <label className="sensitiveToggle"><input type="checkbox" checked={item.sensitive} onChange={(event) => setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, sensitive: event.target.checked } : entry))} /><span>{item.sensitive ? "Sensitive" : "Standard"}</span></label>
              <button className="remove" aria-label={`Remove ${item.name}`} onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}>×</button>
            </div>)}
          </div>
          <div className="addRow"><input value={newItem} onChange={(event) => setNewItem(event.target.value)} onKeyDown={(event) => event.key === "Enter" && addItem()} placeholder="Add another data field or claim" /><button onClick={addItem}>Add field</button></div>
          <div className="panelActions"><span>{items.length} fields mapped · {checks.length ? `${checks.length} check${checks.length > 1 ? "s" : ""} to review` : "boundaries look balanced"}</span><button className="primary compact" disabled={!items.length} onClick={() => setStep(3)}>Generate blueprint <span>→</span></button></div>
        </div>}

        {step === 3 && <div className="reviewPanel">
          <div className="reviewTop"><div><div className="stepLabel">03 / REVIEW THE BLUEPRINT</div><h2>Make the privacy promise testable.</h2></div><div className="reviewActions"><button onClick={() => setStep(2)}>← Revise</button><button onClick={copyBlueprint}>{copied ? "Copied ✓" : "Copy Markdown"}</button><button className="download" onClick={downloadBlueprint}>Download .md</button></div></div>
          <div className="proofStatement"><span>INTENDED PROOF</span><p>{workflow}</p></div>
          <div className="blueprintColumns">
            {(Object.keys(grouped) as Boundary[]).map((key) => <section className={`blueprintColumn ${key}`} key={key}><header><b>{boundaryCopy[key].short}</b><span>{grouped[key].length}</span></header>{grouped[key].length ? grouped[key].map((item) => <div key={item.id}>{item.name}{item.sensitive && <i>Sensitive</i>}</div>) : <p>No fields assigned</p>}</section>)}
          </div>
          <section className={checks.length ? "checks warning" : "checks clear"}><div><span>{checks.length ? "!" : "✓"}</span><div><b>{checks.length ? "Review before implementation" : "No obvious boundary conflicts"}</b><small>Automated checks support a design review; they are not a security or legal audit.</small></div></div>{checks.length > 0 && <ul>{checks.map((check) => <li key={check}>{check}</li>)}</ul>}</section>
          <section className="questions"><h3>Questions your implementation must answer</h3><div><span>01</span><p>Who attests that the private input is valid?</p><span>02</span><p>Can the proof be replayed, linked, or correlated?</p><span>03</span><p>When should a credential or proof expire?</p><span>04</span><p>What does the user explicitly consent to disclose?</p></div></section>
          <button className="reset" onClick={reset}>Start a new blueprint</button>
        </div>}
      </section>

      <section className="how" id="how">
        <div><div className="eyebrow">WHY THIS EXISTS</div><h2>Privacy is a product decision before it is a protocol decision.</h2></div>
        <div className="howCopy"><p>Teams often begin with technology and only later ask which data should have been exposed. This tool reverses that order.</p><ol><li><b>Define the fact</b><span>Start with what a verifier genuinely needs to know.</span></li><li><b>Minimize disclosure</b><span>Separate private evidence from the claim it supports.</span></li><li><b>Review the promise</b><span>Export a concrete specification for product, legal, and engineering review.</span></li></ol></div>
      </section>

      <section className="sources" id="sources">
        <div><div className="eyebrow">LEARN FROM THE SOURCE</div><h2>Continue with Midnight.</h2><p>This independent educational tool is informed by Midnight’s public documentation. It does not deploy a contract or guarantee that a design is suitable for Midnight.</p></div>
        <div className="sourceLinks"><a href="https://docs.midnight.network/" target="_blank" rel="noreferrer"><b>Developer documentation</b><span>Selective disclosure, ZK concepts, Compact, and tutorials ↗</span></a><a href="https://docs.midnight.network/develop/tutorial/" target="_blank" rel="noreferrer"><b>Build tutorials</b><span>Move from privacy design to a working example ↗</span></a><a href="https://midnight.network/nightforce" target="_blank" rel="noreferrer"><b>Nightforce</b><span>Join Midnight’s volunteer community program ↗</span></a></div>
      </section>

      <footer><span>Rational Privacy Blueprint</span><p>Independent, open source, and educational. Not affiliated with or endorsed by the Midnight Foundation.</p><a href="#top">Back to top ↑</a></footer>
    </main>
  );
}
