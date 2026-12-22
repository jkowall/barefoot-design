import { type ReactNode, useEffect, useState } from "react";
import {
  AppSwitcher, Avatar, AvatarButton, Button, Callout, ChartIcon, Checkbox, ConfirmDialog, DeleteIcon, DiveIcon, EmptyState, GaugeIcon, HistoryIcon, IconButton, InlineFlag, ListIcon, Menu, NavBar, NoteIcon,
  NumberField, NumberRow, PlusIcon, RunIcon, ScrubberIcon, SegmentedChoice, SelectField, SettingsIcon, Slider, StatusBadge, type StatusTone, TableIcon, TextField, TodayIcon, Toggle,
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
  readonly app: App; readonly name: string; readonly action: string; readonly field: ReactNode; readonly flag: ReactNode; readonly places: readonly (readonly [string, ReactNode])[];
}) {
  return (
    <article className="g-app" data-app={app} data-testid={`app-${app}`}>
      <header className="bf-stage"><div className="bf-stage__bar"><h3 className="bf-stage__title">{name}</h3><StatusBadge tone="active">Now</StatusBadge></div></header>
      <div className="g-app__panel">{field}{flag}<Button block size="large" variant="primary">{action}</Button><Button block>Back</Button></div>
      <NavBar active={places[0][0]} inline items={places.map(([label, icon]) => ({ key: label, label, icon, href: `#${label}` }))} label={`${name} places`} onNavigate={() => undefined} />
    </article>
  );
}

export function Gallery() {
  const [theme, setTheme] = useState<Theme>(query.get("theme") === "light-hc" ? "light-hc" : "dark");
  const [app, setApp] = useState<App>((query.get("app") as App | null) ?? "choptima");
  const [dialog, setDialog] = useState(false);
  const [menu, setMenu] = useState(false);
  const [apps, setApps] = useState(false);
  const [oxygen, setOxygen] = useState("18");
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
    { title: "Units", value: "Metric", icon: <GaugeIcon /> },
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
              <NumberField label="Pressure" onChange={() => undefined} unit="PSI" value="3000" />
            </NumberRow>
          )} flag={<InlineFlag tone="alert">This mix can&rsquo;t be made from the tank as it is.</InlineFlag>} name="Blender"
            places={[["Blend", <ScrubberIcon key="i" />], ["Top-off", <GaugeIcon key="i" />], ["Multi-gas", <TableIcon key="i" />], ["Utilities", <SettingsIcon key="i" />]]} />
          <AppSample action="Calculate plan" app="planner" field={(
            <NumberRow label="Dive">
              <NumberField label="Depth" onChange={() => undefined} unit="m" unitName="meters" value="60" />
              <NumberField label="Bottom time" onChange={() => undefined} unit="min" unitName="minutes" value="25" />
            </NumberRow>
          )} flag={<InlineFlag tone="caution">Gas density is above 5.2 g/L at 60 m.</InlineFlag>} name="Planner"
            places={[["Plan", <DiveIcon key="i" />], ["Tanks", <ScrubberIcon key="i" />], ["Tools", <ListIcon key="i" />]]} />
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
          <Callout title="Drain the tank first" tone="caution">It holds more helium than the new mix needs.</Callout>
          <Callout title="This blend can&rsquo;t be made" tone="alert">Oxygen pressure is 1.72 at 60 m, above your limit of 1.6.</Callout>
        </div>
      </Section>

      <Section title="Fields">
        <div className="g-grid">
          <NumberField flag={<InlineFlag tone="alert">Outside 8.0 to 13.0 mV.</InlineFlag>} label="Cell 3 in air" onChange={() => undefined} unit="mV" value="6.1" />
          <TextField hint="Shown on the printed plan." label="Plan name" maxLength={60} onChange={setNote} value={note} />
          <SelectField label="Top-off gas" onChange={setGas} options={[{ value: "air", label: "Air" }, { value: "ean32", label: "EAN32" }]} value={gas} />
          <SegmentedChoice label="Units" onChange={() => undefined} options={[{ value: "m", label: "Metric" }, { value: "i", label: "Imperial" }]} value="m" />
          <Toggle checked={boost} description="Used when the bank is low." label="Booster pump" onChange={setBoost} />
          <Checkbox checked={mixed} description="Left out of the plan when off." label="Travel gas" onChange={setMixed} />
          <Slider display={`${depth} m`} label="Try a depth" max={120} min={0} onChange={setDepth} value={depth} />
        </div>
      </Section>

      <Section title="Menu, dialog and empty state">
        <div className="g-row"><AvatarButton label="Open Sam Rivera's menu" name="Sam Rivera" onClick={() => setMenu(true)} /><AvatarButton attention label="Open the menu: sync needs you" onClick={() => setMenu(true)} /><Avatar large name="Sam Rivera" /><Button onClick={() => setMenu(true)}>Open the menu</Button><Button onClick={() => setApps(true)}>Open the apps</Button><Button onClick={() => setDialog(true)}>Open the dialog</Button></div>
        <div className="g-grid">
          <Menu head={<strong>Barefoot</strong>} items={menuItems} label="Sample menu">
            <AppSwitcher apps={FAMILY} />
          </Menu>
          <EmptyState action={<Button>Add a tank</Button>} icon={<ScrubberIcon />} title="No tanks yet">Tanks you save appear here.</EmptyState>
        </div>
      </Section>

      <Menu head={<strong>Barefoot</strong>} items={menuItems} label="Menu" onClose={() => setMenu(false)} open={menu} presentation="modal" />
      <Menu head={<strong>Barefoot apps</strong>} label="Barefoot apps" onClose={() => setApps(false)} open={apps} presentation="modal"><AppSwitcher apps={FAMILY} /></Menu>
      <ConfirmDialog body="The tank was analyzed again. The plan is worked out again with the new mix." confirmLabel="Update the plan" onCancel={() => setDialog(false)} onConfirm={() => setDialog(false)} open={dialog} title="Update the tank in this plan?" />
    </main>
  );
}
