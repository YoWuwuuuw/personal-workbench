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
  const merge = backup => { mergeBackup(backup); normalize(); };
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
