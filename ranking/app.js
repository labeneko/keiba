const outcomes = ["first", "second", "third", "other"];
const outcomeLabels = { first: "1着", second: "2着", third: "3着", other: "着外" };
const differenceId = "difference";
const northernId = "northern-shadai";
const nonNorthernId = "non-northern-shadai";
const northernLabel = "ノーザン・社台系";
const nonNorthernLabel = "非ノーザン・社台系";
const emptyResults = { rides: 0, first: 0, second: 0, third: 0, other: 0 };
const jockeyPlacings = ["first", "second", "third"];
const trainerPlacings = [...jockeyPlacings, "fourth", "fifth"];
const subjects = {
  jockeys: { name: "騎手", entity: "騎手", volume: "騎乗", unit: "人", placings: jockeyPlacings },
  trainers: { name: "調教師", entity: "厩舎", volume: "出走", unit: "厩舎", placings: trainerPlacings },
};
const numberFormat = new Intl.NumberFormat("ja-JP");
const rateFormat = new Intl.NumberFormat("ja-JP", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const pointFormat = new Intl.NumberFormat("ja-JP", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
});
const names = new Intl.Collator("ja");

const searchInput = document.querySelector("#search");
const minimumInput = document.querySelector("#minimum");
const maximumInput = document.querySelector("#maximum");
const rideRangeError = document.querySelector("#ride-range-error");
const metricInput = document.querySelector("#metric");
const orderInput = document.querySelector("#order");
const differenceMetricInput = document.querySelector("#difference-metric");
const differenceOrderInput = document.querySelector("#difference-order");
const statusText = document.querySelector("#table-status");
const tableScroll = document.querySelector(".table-scroll");
const differenceScrollHint = document.querySelector("#difference-scroll-hint");
const rankingTable = document.querySelector("#ranking-table");
const rankings = document.querySelector("#rankings");
const downloadButton = document.querySelector("#download");
const cohortTabs = document.querySelector("#cohort-tabs");
const rankingPanel = document.querySelector("#ranking");
const horseGroupInput = document.querySelector("#horse-group");
const horseGroupField = document.querySelector("#horse-group-field");
const cohortSelector = document.querySelector("#cohort-selector");
const subjectSelector = document.querySelector("#subject-selector");
const jockeySubjectButton = document.querySelector("#subject-jockeys");
const trainerSubjectButton = document.querySelector("#subject-trainers");
const cohortViewButton = document.querySelector("#view-cohorts");
const leadingViewButton = document.querySelector("#view-leading");
const leadingControl = document.querySelector("#leading");
const comparisonDialog = document.querySelector("#jockey-dialog");
const comparisonTableRows = document.querySelector("#jockey-comparison-rows");

let data;
let activeView = "cohorts";
let activeCohort;
let activeKind = "jockeys";
let leadingKind = "jockeys";
let activeGroup;
let activeResults;
let pairedRows = null;
const searchByKind = { jockeys: "", trainers: "" };
let displayed = [];
let comparisonOpener;

function formatDate(date) {
  return date.replaceAll("-", "/");
}

function normalizeName(name) {
  return name.normalize("NFKC").toLocaleLowerCase("ja").replaceAll(/\s+/g, "");
}

function setText(id, value) {
  document.getElementById(id).textContent = value;
}

function methodItem(text) {
  const li = document.createElement("li");
  li.textContent = text;
  return li;
}

function showMetadata() {
  const { meta } = data;
  setText("period", formatDate(meta.start) + " 〜 " + formatDate(meta.end) + "（52週）");
  setText(
    "coverage",
    "JRAの平地競走 " + numberFormat.format(meta.races) + " レースをもとに、" +
      numberFormat.format(meta.trainers) + " 厩舎の順位を集計しています。",
  );

  const detail = document.querySelector("#method-items");
  const methods = [
    ...meta.method,
    "割合は小数第1位まで表示しています。名前で絞り込んでも順位は保持されます。",
  ];
  detail.replaceChildren(...methods.map(methodItem));

  const sources = document.querySelector("#sources");
  for (const { label, url } of meta.sources) {
    const sourceUrl = new URL(url);
    if (!["https:", "http:"].includes(sourceUrl.protocol)) continue;
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = sourceUrl.href;
    link.textContent = label;
    item.append(link);
    sources.append(item);
  }
  document.querySelector("#sources-section").hidden = !sources.children.length;
}

function comparePlacings(a, b, fields) {
  for (const field of fields) {
    const difference = b[field] - a[field];
    if (difference) return difference;
  }
  return 0;
}

function getCompare(metric, direction, placings) {
  const sign = direction === "asc" ? 1 : -1;
  if (metric === "first") {
    const tieBreakers = placings.slice(1);
    return (a, b) => sign * (a.first - b.first) || comparePlacings(a, b, tieBreakers);
  }

  if (metric.endsWith("Rate")) {
    const outcome = metric.slice(0, -4);
    return (a, b) => sign * (a[outcome] * b.rides - b[outcome] * a.rides);
  }
  return (a, b) => sign * (a[metric] - b[metric]);
}

function rankBy(rows, compare, tieBreak = (a, b) => names.compare(a.name, b.name)) {
  const sorted = [...rows].sort((a, b) => compare(a, b) || tieBreak(a, b));
  let rank = 0;
  return sorted.map((row, index) => {
    if (index === 0 || compare(sorted[index - 1], row)) rank = index + 1;
    return { ...row, rank };
  });
}

function rankRows(rows, metric, direction, placings = jockeyPlacings) {
  return rankBy(rows, getCompare(metric, direction, placings),
    (a, b) => comparePlacings(a, b, placings) || names.compare(a.name, b.name));
}

function affiliationGroups(segments) {
  const northern = segments.find((segment) => segment.id === northernId);
  const nonNorthern = segments.find((segment) => segment.id === nonNorthernId);
  return northern && nonNorthern ? { northern, nonNorthern } : null;
}

function pairAffiliationRows({ northern, nonNorthern }) {
  const nonNorthernByName = new Map(nonNorthern.rows.map((row) => [row.name, row]));
  const pairs = [];
  for (const north of northern.rows) {
    const other = nonNorthernByName.get(north.name);
    if (!north.rides || !other?.rides) continue;
    const numerator = Object.fromEntries(outcomes.map((outcome) => [outcome,
      north[outcome] * other.rides - other[outcome] * north.rides]));
    pairs.push({ name: north.name, north, other, numerator, denominator: north.rides * other.rides });
  }
  return pairs;
}

function rankDifferences(rows, outcome, direction) {
  const sign = direction === "asc" ? 1 : -1;
  return rankBy(rows, (a, b) => sign * (a.numerator[outcome] * b.denominator - b.numerator[outcome] * a.denominator));
}

function differencePoints(row, outcome) {
  return 100 * row.numerator[outcome] / row.denominator;
}

function pairedValues(north, other) {
  const values = document.createElement("span");
  values.className = "paired-values";
  for (const [label, value] of [[northernLabel, north], [nonNorthernLabel, other]]) {
    const line = document.createElement("span");
    const prefix = document.createElement("span");
    prefix.className = "visually-hidden";
    prefix.textContent = label + " ";
    line.append(prefix, value);
    values.append(line);
  }
  return values;
}

function differenceCell(row, outcome, active) {
  const cell = document.createElement("td");
  cell.className = active ? "outcome selected-column" : "outcome";
  const difference = differencePoints(row, outcome);
  const value = document.createElement("span");
  value.className = "count";
  if (difference > 0) value.className += " difference-positive";
  if (difference < 0) value.className += " difference-negative";
  value.textContent = pointFormat.format(difference);
  cell.append(value, pairedValues(rateFormat.format(row.north[outcome] / row.north.rides),
    rateFormat.format(row.other[outcome] / row.other.rides)));
  return cell;
}

function resultCell(row, outcome, active) {
  const cell = document.createElement("td");
  cell.className = active ? "outcome selected-column" : "outcome";
  const count = document.createElement("span");
  count.className = "count";
  count.textContent = numberFormat.format(row[outcome]);
  const rate = document.createElement("span");
  rate.className = "rate";
  rate.textContent = row.rides ? rateFormat.format(row[outcome] / row.rides) : "—";
  if (!row.rides) rate.setAttribute("aria-label", "対象" + subjects[activeKind].volume + "なし");
  cell.append(count, rate);
  return cell;
}

function comparisonRow(label, group, name) {
  const record = group.rows.find((row) => row.name === name) ?? emptyResults;
  const row = document.createElement("tr");
  const groupName = document.createElement("th");
  groupName.scope = "row";
  groupName.className = "comparison-group";
  groupName.textContent = label;
  const rides = document.createElement("td");
  rides.className = "comparison-rides";
  rides.textContent = numberFormat.format(record.rides);
  row.append(groupName, rides, ...outcomes.map((outcome) => resultCell(record, outcome, false)));
  return row;
}

function openComparison(name, opener) {
  const scope = activeView === "cohorts" ? "厩舎順位 " + activeGroup.label : "全体リーディング";
  const { volume } = subjects[activeKind];
  setText("jockey-detail-name", name + "の" + volume + "成績");
  setText("jockey-detail-scope", scope + " ／ 馬の区分別");
  setText("comparison-volume-label", volume + "数");
  setText("comparison-caption", "馬の区分別の成績。着順の上段は回数、下段は各区分の" + volume + "数に占める割合です。");
  comparisonTableRows.replaceChildren(
    comparisonRow("全体", activeGroup, name),
    ...(activeGroup.segments ?? []).map((segment) => comparisonRow(segment.label, segment, name)),
  );
  comparisonOpener = opener;
  comparisonDialog.showModal();
}

function rankingRow(row, activeColumn, comparison) {
  const tr = document.createElement("tr");
  const rank = document.createElement("td");
  rank.className = "rank";
  const rankNumber = document.createElement("span");
  rankNumber.className = row.rank < 4 ? "rank-number top-rank" : "rank-number";
  rankNumber.textContent = row.rank;
  rank.append(rankNumber);

  const name = document.createElement("th");
  name.scope = "row";
  name.className = "jockey";
  const button = document.createElement("button");
  button.className = "jockey-detail-link";
  button.type = "button";
  button.textContent = row.name;
  button.setAttribute("aria-label", row.name + "の馬の区分別成績を表示");
  button.setAttribute("aria-haspopup", "dialog");
  button.addEventListener("click", () => openComparison(row.name, button));
  name.append(button);

  const rides = document.createElement("td");
  if (comparison) {
    rides.className = "paired-count";
    rides.append(pairedValues(numberFormat.format(row.north.rides), numberFormat.format(row.other.rides)));
  } else {
    rides.className = activeColumn === "rides" ? "total-rides selected-column" : "total-rides";
    rides.textContent = numberFormat.format(row.rides);
  }

  tr.append(rank, name, rides);
  const addResult = comparison ? differenceCell : resultCell;
  for (const outcome of outcomes) tr.append(addResult(row, outcome, activeColumn === outcome));
  return tr;
}

function readRideLimit(input, fallback) {
  if (input.validity.badInput) return NaN;
  if (input.value === "") return fallback;
  const value = input.valueAsNumber;
  return Number.isSafeInteger(value) && value >= 1 ? value : NaN;
}

function getRideRange() {
  const minimum = readRideLimit(minimumInput, 1);
  const maximum = readRideLimit(maximumInput, Infinity);
  const invalidMinimum = Number.isNaN(minimum);
  const invalidMaximum = Number.isNaN(maximum);
  const reversed = minimum > maximum;
  const valid = !invalidMinimum && !invalidMaximum && !reversed;
  minimumInput.setAttribute("aria-invalid", String(invalidMinimum || reversed));
  maximumInput.setAttribute("aria-invalid", String(invalidMaximum || reversed));
  rideRangeError.textContent = "";
  rideRangeError.hidden = valid;
  if (!valid) {
    rideRangeError.textContent = reversed ? "最大は最小以上にしてください。" : "1以上の整数を入力してください。";
  }
  return { minimum, maximum, valid };
}

function render() {
  const { minimum, maximum, valid } = getRideRange();
  statusText.hidden = !valid;
  if (!valid) {
    displayed = [];
    tableScroll.hidden = true;
    differenceScrollHint.hidden = true;
    downloadButton.disabled = true;
    return;
  }
  const comparison = pairedRows !== null;
  const metric = (comparison ? differenceMetricInput : metricInput).value;
  const direction = (comparison ? differenceOrderInput : orderInput).value;
  const query = normalizeName(searchInput.value);
  const subject = subjects[activeKind];
  const sourceRows = pairedRows ?? activeResults.rows;
  const inRange = (row) => row.rides >= minimum && row.rides <= maximum;
  const eligible = comparison ? sourceRows.filter((row) => inRange(row.north) && inRange(row.other)) : sourceRows.filter(inRange);
  const ranked = comparison ? rankDifferences(eligible, metric, direction) : rankRows(eligible, metric, direction, subject.placings);
  displayed = ranked.filter((row) => normalizeName(row.name).includes(query));

  const activeColumn = metric.replace(/Rate$/, "");
  for (const heading of document.querySelectorAll("[data-column]")) {
    if (heading.dataset.column === activeColumn) {
      heading.setAttribute("aria-sort", direction === "asc" ? "ascending" : "descending");
    } else {
      heading.removeAttribute("aria-sort");
    }
  }
  const scope = activeView === "leading" ? "全体" : activeGroup.label;
  const selectedLabel = comparison ? "区分差" : activeResults === activeGroup ? "" : activeResults.label;
  const rangeLabel = selectedLabel ? scope + "・" + selectedLabel : scope;
  statusText.textContent = displayed.length
    ? rangeLabel + "の" + subject.entity + "を " + numberFormat.format(displayed.length) + " " + subject.unit +
      "表示（全 " + numberFormat.format(sourceRows.length) + " " + subject.unit + "）"
    : rangeLabel + "で条件に一致する" + subject.entity + "がありません。";
  rankings.replaceChildren(...displayed.map((row) => rankingRow(row, activeColumn, comparison)));
  tableScroll.hidden = !displayed.length;
  differenceScrollHint.hidden = !comparison || !displayed.length;
  downloadButton.disabled = !displayed.length;
}

function showRankingMode(comparison) {
  const { name, entity, volume } = subjects[activeKind];
  const leadingTitle = activeKind === "trainers" ? "厩舎リーディング" : "騎手リーディング";
  const ordinaryTitle = activeView === "leading" ? leadingTitle : "騎手別成績";
  const detailHelp = name + "名から馬の区分別成績を比較できます。";
  setText("ranking-title", comparison ? entity + "の区分差ランキング" : ordinaryTitle);
  setText("ranking-description", comparison
    ? northernLabel + "の率から" + nonNorthernLabel + "の率を引いた差をポイントで表示します。" + detailHelp
    : "各着順の回数と、対象" + volume + "に占める割合を表示します。" + detailHelp);
  const rule = document.querySelector("#difference-rule");
  rule.textContent = "両区分で" + volume + "が1回以上ある" + entity + "を対象とし、最小・最大は区分ごとに適用します。" +
    volume + "数と差の下にある率は、" + northernLabel + "、" + nonNorthernLabel + "の順です。順位は丸める前の差で決めます。";
  rule.hidden = !comparison;
  document.querySelector("#trainer-rank-rule").hidden = comparison || activeKind !== "trainers";
  document.querySelector("#cohort-summary").hidden = comparison;
  metricInput.hidden = comparison;
  orderInput.hidden = comparison;
  differenceMetricInput.hidden = !comparison;
  differenceOrderInput.hidden = !comparison;
  document.querySelector("#metric-label").htmlFor = comparison ? "difference-metric" : "metric";
  document.querySelector("#order-label").htmlFor = comparison ? "difference-order" : "order";
  const rangePrefix = comparison ? "各区分の" : "対象";
  setText("range-label", rangePrefix + volume + "数");
  setText("minimum-label", rangePrefix + "最小" + volume + "数（省略可）");
  setText("maximum-label", rangePrefix + "最大" + volume + "数（省略可）");
  setText("ranking-caption", comparison
    ? "着順率差はポイント表示。" + volume + "数と差の下の率は、" + northernLabel + "、" + nonNorthernLabel + "の順です。"
    : "各着順は上段が回数、下段が割合です。");
  for (const outcome of outcomes) setText("table-" + outcome + "-label", outcomeLabels[outcome] + (comparison ? "率差" : ""));
  rankingTable.className = comparison ? "difference-table" : "";
  document.querySelector(".controls").className = comparison ? "controls difference-controls" : "controls";
  tableScroll.setAttribute("aria-label", name + (comparison ? "の区分差ランキング" : "の成績一覧"));
}

function updateResults() {
  const segments = activeGroup.segments ?? [];
  const selected = horseGroupInput.value;
  const affiliations = selected === differenceId ? affiliationGroups(segments) : null;
  pairedRows = affiliations ? pairAffiliationRows(affiliations) : null;
  activeResults = segments.find((segment) => segment.id === selected) ?? activeGroup;
  setText("total-jockeys", numberFormat.format(activeResults.jockeys));
  setText("total-trainers", numberFormat.format(activeResults.qualifyingTrainers));
  setText("total-rides", numberFormat.format(activeResults.rides));
  showRankingMode(pairedRows !== null);
  render();
}

function showHorseGroupOptions(segments) {
  const selected = horseGroupInput.value;
  const choices = [{ id: "all", label: "すべて" }, ...segments];
  if (affiliationGroups(segments)) choices.push({ id: differenceId, label: "区分差ランキング" });
  const options = choices.map(({ id, label }) => {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = label;
    return option;
  });
  horseGroupInput.replaceChildren(...options);
  horseGroupInput.value = choices.some((choice) => choice.id === selected) ? selected : "all";
  horseGroupField.hidden = !segments.length;
}

function activateGroup(group, kind) {
  if (kind !== activeKind) {
    searchByKind[activeKind] = searchInput.value;
    searchInput.value = searchByKind[kind];
    activeKind = kind;
  }
  activeGroup = group;
  const { name, volume } = subjects[kind];
  setText("search-label", name + "名");
  searchInput.placeholder = name + "名で検索";
  setText("metric-volume-label", volume + "数");
  setText("table-volume-label", volume + "数");
  setText("summary-volume-label", "対象" + volume);
  setText("table-name-label", name);
  showHorseGroupOptions(group.segments ?? []);
  updateResults();
}

function selectCohort(group, focus = false) {
  activeCohort = group;
  for (const tab of cohortTabs.children) {
    const selected = tab.id === "cohort-tab-" + group.id;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    if (selected && focus) tab.focus();
  }
  rankingPanel.setAttribute("role", "tabpanel");
  rankingPanel.setAttribute("aria-labelledby", "cohort-tab-" + group.id);
  activateGroup(group, "jockeys");
}

function selectLeadingSubject(kind) {
  leadingKind = kind;
  jockeySubjectButton.setAttribute("aria-pressed", String(kind === "jockeys"));
  trainerSubjectButton.setAttribute("aria-pressed", String(kind === "trainers"));
  rankingPanel.setAttribute("role", "region");
  rankingPanel.setAttribute("aria-labelledby", "ranking-title");
  activateGroup(data.leading[kind], kind);
}

function showView(view) {
  activeView = view;
  const isLeading = view === "leading";
  cohortViewButton.setAttribute("aria-pressed", String(!isLeading));
  leadingViewButton.setAttribute("aria-pressed", String(isLeading));
  cohortSelector.hidden = isLeading;
  subjectSelector.hidden = !isLeading;
  if (isLeading) selectLeadingSubject(leadingKind);
  else selectCohort(activeCohort);
}

function followLeadingLink() {
  const hash = window.location.hash;
  if (hash !== "#leading" && hash !== "#difference") return false;
  if (hash === "#difference") horseGroupInput.value = differenceId;
  showView("leading");
  leadingControl.scrollIntoView();
  return true;
}

function showCohorts() {
  for (const group of data.groups) {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = "cohort-tab-" + group.id;
    tab.textContent = group.label;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", "ranking");
    tab.addEventListener("click", () => selectCohort(group));
    cohortTabs.append(tab);
  }
  cohortTabs.addEventListener("keydown", (event) => {
    const groups = data.groups;
    const current = groups.indexOf(activeCohort);
    let next;
    if (event.key === "ArrowRight") next = (current + 1) % groups.length;
    if (event.key === "ArrowLeft") next = (current + groups.length - 1) % groups.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = groups.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    selectCohort(groups[next], true);
  });
  rankingPanel.tabIndex = 0;
  horseGroupInput.addEventListener("change", updateResults);
  activeCohort = data.groups.find((group) => group.id === "101-150") ?? data.groups[0];
  document.querySelector("#cohorts").hidden = false;

  if (data.leading) {
    leadingControl.hidden = false;
    document.querySelector("#leading-link").hidden = false;
    jockeySubjectButton.addEventListener("click", () => selectLeadingSubject("jockeys"));
    trainerSubjectButton.addEventListener("click", () => selectLeadingSubject("trainers"));
    cohortViewButton.addEventListener("click", () => {
      if (["#leading", "#difference"].includes(window.location.hash)) {
        window.history.replaceState(null, "", "#ranking");
      }
      showView("cohorts");
    });
    leadingViewButton.addEventListener("click", () => {
      window.history.replaceState(null, "", "#leading");
      showView("leading");
    });
    window.addEventListener("hashchange", followLeadingLink);
    if (followLeadingLink()) return;
  }
  showView("cohorts");
}

function escapeCsv(value) {
  return '"' + String(value).replaceAll('"', '""') + '"';
}

function ordinaryCsv() {
  const { name, volume } = subjects[activeKind];
  const header = ["順位", name, "対象" + volume + "数", "1着数", "1着率", "2着数", "2着率", "3着数", "3着率", "着外数", "着外率"];
  const isTrainer = activeKind === "trainers";
  if (isTrainer) header.push("4着数（着外の内数）", "5着数（着外の内数）");
  const rows = displayed.map((row) => [
    row.rank,
    row.name,
    row.rides,
    ...outcomes.flatMap((outcome) => [row[outcome], rateFormat.format(row[outcome] / row.rides)]),
    ...(isTrainer ? [row.fourth, row.fifth] : []),
  ]);
  return [header, ...rows];
}

function differenceCsv() {
  const { name, volume } = subjects[activeKind];
  const header = ["順位", name, northernLabel + " " + volume + "数", nonNorthernLabel + " " + volume + "数"];
  for (const outcome of outcomes) {
    const label = outcomeLabels[outcome];
    header.push(label + "率差（ポイント）", northernLabel + " " + label + "数", northernLabel + " " + label + "率",
      nonNorthernLabel + " " + label + "数", nonNorthernLabel + " " + label + "率");
  }
  const rows = displayed.map((row) => [
    row.rank,
    row.name,
    row.north.rides,
    row.other.rides,
    ...outcomes.flatMap((outcome) => [
      differencePoints(row, outcome),
      row.north[outcome],
      rateFormat.format(row.north[outcome] / row.north.rides),
      row.other[outcome],
      rateFormat.format(row.other[outcome] / row.other.rides),
    ]),
  ]);
  return [header, ...rows];
}

function saveCsv() {
  const comparison = pairedRows !== null;
  const rows = comparison ? differenceCsv() : ordinaryCsv();
  const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n");
  const blob = new Blob(["\ufeff", csv, "\r\n"], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  const variant = comparison ? "-affiliation-difference" : activeResults === activeGroup ? "" : "-" + activeResults.id;
  const outputGroup = activeGroup.id + variant;
  const fileSubject = activeKind === "trainers" ? "trainer" : "jockey";
  link.download = "jra-" + fileSubject + "-ranking-" + outputGroup + "-" + data.meta.end + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function initialize() {
  try {
    const response = await fetch("./data.json");
    if (!response.ok) throw new Error("ランキングデータの取得に失敗しました。");
    data = await response.json();
    showMetadata();
    showCohorts();
    document.querySelector(".controls").hidden = false;
    for (const input of [searchInput, minimumInput, maximumInput]) input.addEventListener("input", render);
    for (const select of [metricInput, orderInput, differenceMetricInput, differenceOrderInput]) select.addEventListener("change", render);
    downloadButton.addEventListener("click", saveCsv);
    comparisonDialog.addEventListener("close", () => {
      comparisonOpener?.focus({ preventScroll: true });
      comparisonOpener = undefined;
    });
  } catch (error) {
    statusText.textContent = "ランキングデータを読み込めませんでした。ページを再読み込みしてください。";
    console.error(error);
  }
}

initialize();
