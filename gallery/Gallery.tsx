import { type ReactNode, useEffect, useState } from "react";
import {
  AppSwitcher, Avatar, AvatarButton, Button, Callout, ChartIcon, Checkbox, ChevronDownIcon, ChevronUpIcon, ConfirmDialog, DeleteIcon, DialogFrame, DiveIcon, EmptyState, GaugeIcon, HistoryIcon, IconButton, InlineFlag, ListIcon, Menu, NavBar, NoteIcon,
  NumberField, NumberRow, PlusIcon, RunIcon, ScrubberIcon, SegmentedChoice, SelectField, SettingsIcon, Slider, StatusBadge, type StatusTone, TableIcon, TankIcon, TextField, TodayIcon, Toggle,
} from "../src/index.js";

type Theme = "dark" | "light-hc";
type App = "choptima" | "blender" | "planner";

/** `?theme=light-hc` and `?app=blender` open the gallery in that state, for the tests. */
const query = new URLSearchParams(window.location.search);

/** Stands in for the badges, which stay with each app. */
const BADGE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#4a5a57"/></svg>')}`;

const FAMILY = [
  { name: "Barefoot Choptima", short: "Choptima", does: "Checklist", badge: BADGE, href: "#choptima" },
  { name: "Barefoot Blender", short: "Blender", does: "Gas blending", badge: BADGE, href: "#blender" },
  { name: "Barefoot Planner", short: "Planner", does: "Dive planning", badge: BADGE },
];

const TONES: readonly (readonly [StatusTone, string])[] = [
  ["pending", "Pending"], ["active", "Now"], ["confirmed", "Done, 9:41 AM"], ["caution", "Skipped"], ["alert", "Out of range"], ["info", "Not calculated yet"], ["neutral", "3 of 12"],
];

function Section({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return <section className="g-section"><h2>{title}</h2>{children}</section>;
}

function AppSample({ app, name, action, field, flag, places }: {
  readonly app: App; readonly name: string; readonly action: string; readonly field: ReactNode; readonly flag: ReactNode; readonly places: readonly (readonly [string, ReactNode, number?])[];
}) {
  return (
    <article className="g-app" data-app={app} data-testid={`app-${app}`}>
      <header className="bf-stage"><div className="bf-stage__bar"><h3 className="bf-stage__title">{name}</h3><StatusBadge tone="active">Now</StatusBadge></div></header>
      <div className="g-app__panel">{field}{flag}<Button block size="large" variant="primary">{action}</Button><Button block>Back</Button></div>
      <NavBar active={places[0][0]} inline items={places.map(([label, icon, count]) => ({ key: label, label, icon, count, countLabel: count === undefined ? undefined : `${count} saved`, href: app === "planner" ? undefined : `#${label}` }))} label={`${name} places`} onNavigate={() => undefined} />
    </article>
  );
}

export function Gallery() {
  const [theme, setTheme] = useState<Theme>(query.get("theme") === "light-hc" ? "light-hc" : "dark");
  const [app, setApp] = useState<App>((query.get("app") as App | null) ?? "choptima");
  const [dialog, setDialog] = useState(false);
  const [tankName, setTankName] = useState("Left bailout");
  const [tankNotes, setTankNotes] = useState("");
  const [menu, setMenu] = useState(false);
  const [apps, setApps] = useState(false);
  const [tank, setTank] = useState(false);
  const [units, setUnits] = useState(false);
  const [notice, setNotice] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [temperature, setTemperature] = useState("-4");
  const [email, setEmail] = useState("");
  const [oxygen, setOxygen] = useState("18");
  const [pressure, setPressure] = useState("3000");
  const [gas, setGas] = useState("air");
  const [mixed, setMixed] = useState(true);
  const [boost, setBoost] = useState(false);
  const [depth, setDepth] = useState(60);
  const [note, setNote] = useState("");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.app = app;
  }, [theme, app]);

  const menuItems = [
    { title: "Units", value: "Metric", icon: <GaugeIcon />, onChoose: () => { setMenu(false); setUnits(true); } },
    { title: "Sync", value: "Needs you", attention: true, icon: <HistoryIcon /> },
    { title: "Settings", href: "#settings", icon: <SettingsIcon /> },
    { title: "Guide", href: "https://example.com/guide", external: true, icon: <NoteIcon /> },
  ];

  return (
    <main className="g-page">
      <header className="g-top">
        <h1>Barefoot design</h1>
        <SegmentedChoice joined label="Theme" onChange={setTheme} options={[{ value: "dark", label: "Dark" }, { value: "light-hc", label: "Sunlight" }]} value={theme} />
        <SegmentedChoice joined label="App" onChange={setApp} options={[{ value: "choptima", label: "Choptima" }, { value: "blender", label: "Blender" }, { value: "planner", label: "Planner" }]} value={app} />
      </header>

      <Section title="The three apps">
        <div className="g-grid">
          <AppSample action="Complete step 12" app="choptima" field={<NumberField hint="Expected 8.0 to 13.0 mV" label="Cell 1 in air" onChange={() => undefined} unit="mV" unitName="millivolts" value="10.6" />}
            flag={<InlineFlag tone="caution">Cell 2 expires in 12 days.</InlineFlag>} name="Choptima"
            places={[["Today", <TodayIcon key="i" />], ["Run", <RunIcon key="i" />], ["Status", <ChartIcon key="i" />], ["History", <HistoryIcon key="i" />], ["Settings", <SettingsIcon key="i" />]]} />
          <AppSample action="Calculate" app="blender" field={(
            <NumberRow label="Target">
              <NumberField label="Oxygen" onChange={setOxygen} unit="%" unitName="percent" value={oxygen} />
              <NumberField label="Helium" onChange={() => undefined} unit="%" unitName="percent" value="45" />
              <NumberField label="Pressure" onChange={setPressure} unit="PSI" value={pressure} />
            </NumberRow>
          )} flag={<InlineFlag tone="alert">This mix can&rsquo;t be made from the tank as it is.</InlineFlag>} name="Blender"
            places={[["Blend", <ScrubberIcon key="i" />], ["Top-off", <GaugeIcon key="i" />], ["Multi-gas", <TableIcon key="i" />], ["Utilities", <SettingsIcon key="i" />]]} />
          <AppSample action="Calculate plan" app="planner" field={(
            <NumberRow label="Dive">
              <NumberField label="Depth" onChange={() => undefined} unit="m" unitName="meters" value="60" />
              <NumberField label="Bottom time" onChange={() => undefined} unit="min" unitName="minutes" value="25" />
            </NumberRow>
          )} flag={<InlineFlag tone="caution">Gas density is above 5.2 g/L at 60 m.</InlineFlag>} name="Planner"
            places={[["Plan", <DiveIcon key="i" />], ["Tanks", <ScrubberIcon key="i" />, 3], ["Tools", <ListIcon key="i" />]]} />
        </div>
      </Section>

      <Section title="Buttons">
        <div className="g-row">
          <Button variant="primary">Calculate</Button><Button>Back</Button><Button icon={<NoteIcon />} variant="quiet">Add a note</Button><Button icon={<DeleteIcon />} variant="destructive">Delete the plan</Button><Button disabled variant="primary">Calculate</Button><IconButton icon={<PlusIcon />} label="Add a gas" />
        </div>
      </Section>

      <Section title="States and warnings">
        <div className="g-row">{TONES.map(([tone, word]) => <StatusBadge key={tone} tone={tone}>{word}</StatusBadge>)}</div>
        <div className="g-grid">
          <Callout title="Analyze after the gas has mixed" tone="info">The analyzer&rsquo;s reading is the one that counts.</Callout>
          <Callout headingLevel={3} title="Drain the tank first" tone="caution">It holds more helium than the new mix needs.</Callout>
          <Callout title="This blend can&rsquo;t be made" tone="alert">Oxygen pressure is 1.72 at 60 m, above your limit of 1.6.</Callout>
          <Callout tone="caution">Real gas behavior isn&rsquo;t available for this mix, so ideal gas was used.</Callout>
        </div>
      </Section>

      <Section title="Fields">
        <div className="g-grid">
          <NumberRow label="Drain and fill">
            <NumberField label="Air" onChange={() => undefined} unit="free gas L" value="412" />
            <NumberField label="Helium to add" onChange={() => undefined} unit="free gas L" value="1036" />
            <NumberField hint="At the tank." label="Fill" onChange={() => undefined} placeholder="200" unit="bar" value="" />
          </NumberRow>
          <NumberField hint="Below zero is fine." label="Water temperature" onChange={setTemperature} signed unit="°C" unitName="degrees Celsius" value={temperature} />
          <NumberField label="Dives today" onChange={() => undefined} value="2" />
          <TextField autoComplete="email" label="Email" onChange={setEmail} placeholder="name@example.com" type="email" value={email} />
          <TextField label="Saved note" multiline onChange={() => undefined} readOnly rows={2} value="Analyzed twice, an hour apart." />
          <SelectField action={<IconButton icon={<PlusIcon />} label="Add a tank" />} label="Tank" labelHidden onChange={() => undefined} options={[{ value: "d12", label: "Double 12" }]} value="d12" />
          <NumberField flag={<InlineFlag tone="alert">Outside 8.0 to 13.0 mV.</InlineFlag>} label="Cell 3 in air" onChange={() => undefined} unit="mV" value="6.1" />
          <TextField hint="Shown on the printed plan." label="Plan name" maxLength={60} onChange={setNote} value={note} />
          <SelectField label="Top-off gas" onChange={setGas} options={[{ value: "air", label: "Air" }, { value: "ean32", label: "EAN32" }]} value={gas} />
          <SegmentedChoice label="Units" onChange={() => undefined} options={[{ value: "m", label: "Metric" }, { value: "i", label: "Imperial" }]} value="m" />
          <Toggle checked={boost} description="Used when the bank is low." label="Booster pump" onChange={setBoost} />
          <Checkbox checked={mixed} description="Left out of the plan when off." label="Travel gas" onChange={setMixed} />
          <Checkbox checked={false} description="Two of three are in the plan." label="All bailout tanks" onChange={() => undefined} partly />
          <SelectField error={<InlineFlag tone="alert">This tank is no longer saved.</InlineFlag>} label="Source" onChange={() => undefined} options={[{ value: "", label: "Choose a tank" }]} spokenLabel="Source for the bottom gas" value="" />
          <TextField label="Analyzed on" onChange={() => undefined} type="date" value="2026-12-22" />
          <SegmentedChoice hint="Shown on every depth." joined label="Depths in" labelShown onChange={() => undefined} options={[{ value: "m", label: "Meters" }, { value: "ft", label: "Feet" }]} value="m" />
          <Slider display={`${depth} m`} label="Try a depth" max={120} min={0} onChange={setDepth} value={depth} />
        </div>
      </Section>

      <Section title="Navigation on a wide screen, and shared icons">
        <NavBar active="Blend" items={[["Blend", <TankIcon key="i" />], ["Top-off", <GaugeIcon key="i" />], ["Utilities", <SettingsIcon key="i" />]].map(([label, icon]) => ({ key: label as string, label: label as string, icon, href: `#${label as string}` }))} label="Wide places" onNavigate={() => undefined} placement="top" />
        <div className="g-row"><Button icon={<ChevronDownIcon />} variant="quiet">Show the steps</Button><Button icon={<ChevronUpIcon />} variant="quiet">Hide the steps</Button></div>
      </Section>

      <Section title="Menu, dialog and empty state">
        <div className="g-row"><AvatarButton label="Open Sam Rivera's menu" name="Sam Rivera" onClick={() => setMenu(true)} /><AvatarButton attention label="Open the menu: sync needs you" onClick={() => setMenu(true)} /><Avatar large name="Sam Rivera" /><Button onClick={() => setMenu(true)}>Open the menu</Button><Button onClick={() => setApps(true)}>Open the apps</Button><Button onClick={() => setDialog(true)}>Open the dialog</Button><Button onClick={() => setTank(true)}>Edit a tank</Button><Button onClick={() => setNotice(true)}>Read the notice</Button></div>
        <div className="g-grid">
          <Menu head={<strong>Barefoot</strong>} items={menuItems} label="Sample menu">
            <AppSwitcher apps={FAMILY} />
          </Menu>
          <EmptyState action={<Button>Add a tank</Button>} icon={<ScrubberIcon />} title="No tanks yet">Tanks you save appear here.</EmptyState>
        </div>
      </Section>

      <DialogFrame focusSelector="[data-dialog-first]" mustAnswer open={notice} presentation="modal" titleId="notice">
        <div className="bf-dialog__panel">
          <header className="bf-dialog__header"><h2 className="bf-dialog__title" id="notice">Before you plan a dive</h2></header>
          <div className="bf-dialog__description">
            <p>A plan is a calculation, not a promise. Check it against your training and your own tables.</p>
            {["It does not know how you feel today, how cold the water is, or how hard you will work.", "Analyze every gas yourself, and mark the tank with what you read.", "Carry a second plan, for a longer or a deeper dive than the one you mean to do.", "Dive only the plan that your whole team has read and agreed to.", "If the dive changes under water, follow your training, not this screen.", "The numbers here come from a model of a body. Yours can differ, on any day, and no setting makes a dive free of risk."].map((line) => <p key={line}>{line}</p>)}
          </div>
          <footer className="bf-dialog__actions"><Button data-dialog-first="" onClick={() => setNotice(false)} variant="primary">I understand</Button></footer>
        </div>
      </DialogFrame>
      {units && (
        <DialogFrame focusSelector="[data-dialog-first]" onCancel={() => setUnits(false)} open presentation="modal" titleId="units">
          <div className="bf-dialog__panel">
            <header className="bf-dialog__header"><h2 className="bf-dialog__title" id="units">Units</h2></header>
            <footer className="bf-dialog__actions"><Button data-dialog-first="" onClick={() => setUnits(false)}>Close the units</Button></footer>
          </div>
        </DialogFrame>
      )}
      <Menu head={<strong>Barefoot</strong>} items={menuItems} label="Menu" onClose={() => setMenu(false)} open={menu} presentation="modal" />
      <Menu head={<strong>Barefoot apps</strong>} label="Barefoot apps" onClose={() => setApps(false)} open={apps} presentation="modal"><AppSwitcher apps={FAMILY} /></Menu>
      <ConfirmDialog body="The tank was analyzed again. The plan is worked out again with the new mix." confirmLabel="Update the plan" onCancel={() => setDialog(false)} onConfirm={() => setDialog(false)} open={dialog} title="Update the tank in this plan?" />
      <DialogFrame focusSelector="[data-dialog-first]" onCancel={() => setDiscard(true)} open={tank} presentation="modal" titleId="edit-tank">
        <div className="bf-dialog__panel">
          <header className="bf-dialog__header"><h2 className="bf-dialog__title" id="edit-tank">Edit a tank</h2></header>
          <TextField label="Name" onChange={setTankName} value={tankName} />
          <TextField label="Notes" multiline onChange={setTankNotes} rows={8} value={tankNotes} />
          <footer className="bf-dialog__actions"><Button data-dialog-first="" onClick={() => setDiscard(true)}>Discard the changes</Button><Button onClick={() => setTank(false)} variant="primary">Save the tank</Button></footer>
        </div>
        <ConfirmDialog body="The tank stays as it was saved." cancelLabel="Keep editing" confirmLabel="Discard the changes" confirmTone="irreversible" onCancel={() => setDiscard(false)} onConfirm={() => { setDiscard(false); setTank(false); }} open={discard} title="Discard the changes?" />
      </DialogFrame>
    </main>
  );
}
