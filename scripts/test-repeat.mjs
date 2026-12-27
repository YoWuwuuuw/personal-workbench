#!/usr/bin/env node
// node scripts/test-repeat.mjs [Chrome 或 Edge 路径]
// 临时页面以合成数据替换目录启动流程，独立浏览器配置不会读取用户已授权的目录。
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

async function testRepeat() {
  const check = (condition, name) => { if (!condition) throw new Error(name); };
  const find = selector => document.querySelector(selector);
  const click = selector => find(selector).click();
  const today = TODAY(), tomorrow = shift(today, 1);
  const task = (id, due, extra = {}) => ({
    id, title: id, due, prio: 2, pid: '', done: false, doneAt: null,
    rolls: 0, createdAt: Date.now(), ...extra
  });
  const daily = () => ({ kind: 'daily', end: '' });
  storage.write = () => {};

  const noon = day => new Date(day + 'T12:00:00').getTime();
  const merge = backup => { mergeBackup(backup); normalize(); };
  const action = (name, id = 'r') => act(name, { dataset: { id } });
  const yesterday = shift(today, -1);
  const interval = { kind: 'interval', n: 3, end: '' };
  const weekly = { kind: 'weekly', wd: weekday(today), end: '' };
  const series = (due, rep = daily()) => task('r', due, { rep });
  const log = () => S.tasks.filter(k => k.repOf === 'r');
  const undoLast = () => check(performUndo(undoStack.at(-1).id), '撤销');
  window.__wbTheme.setSkin('notion');
  Object.assign(ui, { view: 'tasks', taskFilter: 'today' });
  for (const [rep, from, to] of [
    [daily(), -1, 0], [daily(), -3, -2], [daily(), 0, 1], [daily(), 1, 2],
    [interval, -1, 2], [interval, -3, 0], [interval, -8, -5], [interval, 5, 8],
    [weekly, -1, 0], [weekly, -7, 0], [weekly, -14, -7], [weekly, 0, 7],
    [{ ...weekly, wd: weekday(yesterday) }, -1, 6]
  ]) {
    for (const op of ['done', 'repeat-skip']) {
      const due = shift(today, from), name = [rep.kind, from, op].join(' ');
      loadState({ tasks: [series(due, { ...rep })] });
      await action(op);
      const k = tById('r');
      check(k.due === shift(today, to) && !k.done && k.doneAt === null, name + ' 下一期');
      check(overdue().includes(k) === (to < 0) && todayList().includes(k) === (to <= 0)
        && upcoming().includes(k) === (to > 0), name + ' 筛选');
      check(log().length === Number(op === 'done'), name + ' 完成次数');
      if (op === 'done') {
        const record = log()[0];
        check(record.due === due && ds(record.doneAt) === (from < 0 ? due : today)
          && ds(record.createdAt) === today, name + ' 结算日');
        check(todayList().includes(record) === (from >= 0), name + ' 今日完成');
      }
      undoLast();
      check(tById('r').due === due && !log().length, name + ' 撤销还原');
    }
  }

  loadState({ tasks: [series(shift(today, -2), { ...daily(), end: today })] });
  await action('repeat-skip');
  await action('toggle');
  check(tById('r').due === today && !overdue().length && log().length === 1, '逐期追到今天');
  const csv = csvTables(S)[0][1];
  check(csv.includes(today + 'T00:00:00Z,' + yesterday + 'T00:00:00Z,,TRUE,r'), 'CSV 创建日与原计划日');
  const backup = unpackBackup(packBackup(S, 'test'));
  loadState(backup);
  merge({ ...blank(), tasks: [{ ...log()[0], id: 'alias' }] });
  check(log().length === 1 && ds(log()[0].doneAt) === yesterday, '逾期历史还原、合并去重');
  await action('done');
  check(tById('r').repEnded && !tById('r').doneAt && log().length === 2
    && todayList().length === 1 && S.tasks.slice().sort(compareTasks)[0].due === today, '末次完成与排序');
  await action('toggle', log()[0].id);
  await action('repeat-skip');
  check(log().length === 2 && log()[0].done, '历史和结束定义只读');
  undoLast();
  await action('repeat-skip');
  check(tById('r').repEnded && log().length === 1 && !todayList().length, '撤销后跳过末次');
  const deleting = action('del-task');
  click('.modal [data-r="1"]');
  await deleting;
  check(!tById('r') && log().length === 1, '删除定义保留历史');
  undoLast();
  check(tById('r').repEnded && log().length === 1, '恢复结束定义');

  const old = task('old', yesterday, { repOf: 'r', done: true, doneAt: noon(today) });
  loadState({ tasks: [old, series(tomorrow), task('late', yesterday)], meta: { lastOpen: yesterday } });
  check(rollover() === 1 && rollover() === 0 && tById('late').due === yesterday, '跨天只累计一次性顺延');
  check(old.doneAt === noon(today) && todayList().includes(old) && log().length === 1, '旧记录沿用原完成日');
  await action('tomorrow', 'late');
  check(tById('late').due === today && !tById('late').doneAt && tById('late').rolls === 2
    && tById('late').carried === null, '昨天到期的任务顺延到今天，不结算');

  const threeDaysAgo = shift(today, -3);
  loadState({ tasks: [task('once', threeDaysAgo)] });
  for (let step = 1; step <= 3; step++) {
    await action('tomorrow', 'once');
    const k = tById('once');
    check(k.due === shift(threeDaysAgo, step) && k.rolls === step
      && overdue().includes(k) === (step < 3), '一次性连续顺延 ' + step);
  }
  for (const [due, expected] of [
    [today, tomorrow], [tomorrow, shift(today, 2)], ['', tomorrow], ['2025-02-30', tomorrow]
  ]) {
    loadState({ tasks: [task('once', due)] });
    await action('tomorrow', 'once');
    check(tById('once').due === expected && tById('once').rolls === 1, '一次性顺延 ' + (due || '无截止日期'));
  }

  loadState({ tasks: [
    task('early', threeDaysAgo, { rolls: 4, carried: today }), task('late', yesterday, { carried: today }),
    task('today', today), task('future', tomorrow), task('empty', ''),
    task('finished', yesterday, { done: true, doneAt: noon(yesterday) }), series(yesterday), old
  ] });
  const rollAll = async (confirm = true) => {
    const pending = action('roll-all');
    click(confirm ? '.modal [data-r="1"]' : '.modal [data-r="0"]');
    await pending;
  };
  const beforeRoll = JSON.stringify(S.tasks);
  const untouched = JSON.stringify(S.tasks.slice(2));
  await rollAll(false);
  check(JSON.stringify(S.tasks) === beforeRoll && !undoStack.length, '取消批量顺延不修改任务或新增撤销记录');
  await rollAll();
  const early = tById('early'), late = tById('late');
  check(early.due === shift(today, -2) && early.rolls === 5 && early.carried === null
    && late.due === today && late.rolls === 1 && late.carried === null, '批量顺延按各自截止日期推进');
  check(JSON.stringify(S.tasks.slice(2)) === untouched, '批量只处理逾期一次性任务');
  const afterRoll = JSON.stringify(S.tasks);
  await rollAll();
  check(early.due === yesterday && early.rolls === 6 && late.due === today && late.rolls === 1, '再次批量只顺延仍逾期的任务');
  undoLast();
  check(JSON.stringify(S.tasks) === afterRoll, '撤销第二次批量顺延');
  undoLast();
  check(JSON.stringify(S.tasks) === beforeRoll, '撤销第一次批量顺延');

  // 页面停留到周一零点，先确认草稿不被定时刷新清除，再检查跨周统计。
  const RealDate = Date;
  let now = new RealDate('2026-03-08T23:59:59.997').getTime();
  window.Date = class extends RealDate {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
  };
  try {
    const sunday = TODAY();
    loadState({ tasks: [series(sunday), task('once', sunday)] });
    render();
    const change = (id, value) => {
      $(id).value = value;
      $(id).dispatchEvent(new Event('change', { bubbles: true }));
    };
    change('tRepKind', 'interval');
    change('tRepDays', '5');
    change('tRepKind', 'weekly');
    change('tRepWeekday', '2');
    change('tRepEnd', shift(sunday, 7));
    change('tRepKind', '');
    for (const id of ['tRepDays', 'tRepWeekday', 'tRepEnd']) {
      const field = $(id);
      check(field.disabled && field.parentElement.hidden && field.value !== field.dataset.initial, '切回一次性保留禁用字段值 ' + id);
    }
    $('tTitle').value = '草稿';
    $('tTitle').dispatchEvent(new Event('input', { bubbles: true }));
    now += 10;
    refreshCalendar();
    check($('tTitle').value === '草稿', '跨天保留草稿');
    $('tTitle').value = '';
    refreshCalendar();
    check($('tDue')?.value === TODAY() && overdue().length === 2, '禁用的重复字段不阻断跨天刷新');
    await action('toggle', 'once');
    check(ds(tById('once').doneAt) === sunday && !find('#view [data-task-id="once"]'), '逾期一次性移出今日');
    await action('toggle', 'once');
    check(tById('once').doneAt === null && overdue().length === 2, '重开恢复逾期');
    await action('repeat-skip', 'once');
    check(!tById('once').done && tById('once').due === sunday, '一次性不能跳过');
    await action('done', 'once');
    await action('done');
    check(ds(log()[0].doneAt) === sunday && log()[0].doneAt % 1000 === 7, '跨午夜保留毫秒');
    for (const off of [0, -1]) {
      ui.weekOff = off;
      const view = document.createElement('div');
      view.innerHTML = vReview();
      check(view.querySelector('.stat .n').textContent === String(-off)
        && view.textContent.includes(T('repCount', -off)), '跨周统计 ' + off);
    }
    for (const due of ['', TODAY(), shift(TODAY(), 2)]) {
      loadState({ tasks: [task('once', due)] });
      await action('done', 'once');
      check(tById('once').doneAt === now, '非逾期一次性保留实际时间');
    }
  } finally {
    window.Date = RealDate;
    ui.weekOff = 0;
  }

  const legacy = () => task('k1', '2026-12-14', {
    title: '【persist】A', createdAt: noon('2026-12-01'), rolls: 2
  });
  const history = (id, day, offset = 0) => task(id, day, {
    title: '【persist】A', repOf: 'k1', done: true, doneAt: noon(day) + offset
  });
  const migrated = prefix => ({
    tasks: [
      { ...legacy(), rolls: 0, rep: daily() },
      history(prefix + '1', '2026-12-12'), history(prefix + '2', '2026-12-13')
    ],
    notes: [], projects: [], meta: { persistMigrated: 1 }
  });
  const records = () => S.tasks.filter(k => k.repOf === 'k1');
  const checkWeek = name => {
    try {
      check(records().length === 2, name + '历史条数');
      ui.weekOff = dayDiff(weekStart(today), weekStart('2026-12-12')) / 7;
      check(vReview().includes('完成 2 次'), name + '周复盘');
    } finally {
      ui.weekOff = 0;
    }
  };
  const confirmMigration = async count => {
    const pending = migratePersist();
    check(find('.rep-preview b').textContent === String(count), '补录预览行');
    check(find('.rep-preview + strong').textContent === T('repTotal', count), '补录总数');
    click('.modal [data-r="1"]');
    await pending;
    check(find('#toasts .toast:last-child span').textContent === T('repSaved', count), '实际补录数');
    check(tById('k1').rep?.kind === 'daily' && S.meta.persistMigrated, '确认转换定义');
  };

  loadState({ tasks: [legacy()] });
  merge(migrated('a'));
  await confirmMigration(0);
  checkWeek('合并后补录');

  loadState(migrated('b'));
  merge(migrated('a'));
  checkWeek('独立补录后合并');
  merge({ ...blank(), tasks: [
    history('extra', '2026-12-12', 1), history('duplicate', '2026-12-12', 1),
    { ...history('other', '2026-12-12'), repOf: 'k2' }
  ] });
  check(records().length === 3 && tById('extra') && !tById('duplicate'), '保留毫秒差异，去除同批重复');
  check(tById('other'), '保留同一时刻其他系列的完成记录');

  loadState({ tasks: [legacy(), history('early', '2026-12-12', -3600000)] });
  await confirmMigration(1);
  check(records().some(k => k.doneAt === noon('2026-12-13')), '仅补录缺失的日期');
  checkWeek('部分补录');

  loadState({ tasks: [
    task('empty', '', { title: '【persist】A' }),
    task('invalid', '2026-12-32', { title: '【persist】B' }),
    task('imported', '', { rep: daily() }),
    task('orphan', '', { repEnded: true }),
    task('ended', today, { rep: daily(), repEnded: true })
  ] });
  check(tById('imported').due === today, '导入时补齐日期');
  check(!('repEnded' in tById('orphan')) && tById('ended').repEnded, '仅保留有效结束标记');
  const migration = migratePersist();
  click('.modal [data-r="1"]');
  await migration;
  for (const id of ['empty', 'invalid']) {
    const k = tById(id);
    check(k.due === today, '补录时写回日期 ' + id);
    await act('tomorrow', { dataset: { id } });
    check(k.due === today && !S.tasks.some(x => x.repOf === id), '禁用旧顺延');
    await act('done', { dataset: { id } });
    check(k.due === tomorrow && S.tasks.find(x => x.repOf === id)?.due === today, '完成并推进');
    await act('repeat-skip', { dataset: { id } });
    check(k.due === shift(today, 2) && S.tasks.filter(x => x.repOf === id).length === 1, '跳过不补录');
  }

  window.__wbTheme.setSkin('litho');
  Object.assign(ui, { view: 'tasks', taskFilter: 'upcoming' });
  render();
  for (const target of ['.dgroup-h', '.item']) {
    const drag = type => new DragEvent(type, { bubbles: true, cancelable: true });
    find('.item[data-task-id="empty"]').dispatchEvent(drag('dragstart'));
    find('.dgroup[data-due=""] ' + target).dispatchEvent(drag('drop'));
    check(tById('empty').due === shift(today, 2), '禁止拖入未定日期 ' + target);
  }
  const drag = type => new DragEvent(type, { bubbles: true, cancelable: true });
  find('.item[data-task-id="empty"]').dispatchEvent(drag('dragstart'));
  find('.seg button[data-f="today"]').dispatchEvent(drag('drop'));
  check(tById('empty').due === today && tById('empty').rep.kind === 'daily', '拖拽改期保留规则');
  await action('repeat-skip', 'empty');
  check(tById('empty').due === tomorrow, '改期后从新计划日推进');

  window.__wbTheme.setSkin('glassy');
  click('[data-act="glassy-group"][data-g="due"]');
  if (!find('[data-fk="due:__none"].is-open')) click('[data-fk="due:__none"]');
  $('tTitle').value = '日期分组';
  $('tDue').value = '';
  $('tRepKind').value = 'daily';
  $('tRepKind').dispatchEvent(new Event('change'));
  $('taskForm').requestSubmit();
  check(ui.glassyFolder === 'due:' + today && find('.glassy-deck .it-title').textContent === '日期分组', '展开今日文件夹');

  // 等待表单提交后的输入框聚焦完成，仅保留新建的定义，确保抽卡结果固定。
  await new Promise(resolve => setTimeout(resolve, 60));
  S.tasks = [S.tasks[0]];
  // dump-dom 在虚拟时间下不保证连续绘制帧，让动画和焦点回调使用同一个时钟。
  window.requestAnimationFrame = fn => setTimeout(() => fn(performance.now()), 16);
  window.cancelAnimationFrame = clearTimeout;
  openGacha();
  click('[data-g="open"]');
  await new Promise(requestAnimationFrame);
  click('[data-g="all"]');
  click('.gacha-slot');
  click('[data-g="start"]');
  await new Promise(requestAnimationFrame);
  check(document.activeElement.matches('.gacha-hit .rep-actions [data-act="done"]'), '抽卡定位完成按钮');
}

const chrome = process.argv[2] || (process.platform === 'win32'
  ? join(process.env.ProgramFiles, 'Google/Chrome/Application/chrome.exe') : 'google-chrome');
const tmp = mkdtempSync(join(tmpdir(), 'workbench-repeat-'));
try {
  const source = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const page = join(tmp, 'test.html');
  const start = '} else openLocalWorkbench();';
  if (!source.includes(start)) throw new Error('未找到启动入口');
  const run = '} else (' + testRepeat.toString() + ')().then(() => document.body.textContent = "PASS", '
    + 'e => document.body.textContent = "FAIL " + e.message);';
  writeFileSync(page, source.replace(start, () => run));
  const result = execFileSync(chrome, [
    '--headless', '--disable-gpu', '--no-first-run', '--user-data-dir=' + join(tmp, 'profile'),
    '--force-prefers-reduced-motion', '--virtual-time-budget=2000', '--dump-dom', pathToFileURL(page).href
  ], { encoding: 'utf8', timeout: 30000, windowsHide: true, maxBuffer: 4 * 1024 * 1024 });
  const status = result.match(/<body[^>]*>(PASS|FAIL [^<]*)<\/body>/)?.[1];
  if (status !== 'PASS') throw new Error(status || '浏览器测试未完成');
  console.log('持续任务回归 PASS');
} finally {
  rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
}
