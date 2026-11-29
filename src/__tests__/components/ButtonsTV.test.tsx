import { render, screen, fireEvent } from '@solidjs/testing-library';
import { vi } from 'vitest';
import ButtonsTV from '../../components/ButtonsTV';
import styles from '../../components/ButtonsTV.module.scss';

const tvButtons: RemoAPI.Button[] = [
  { name: "power", image: "ico_io", label: "TV_power" },
  { name: "select-input-src", image: "ico_input", label: "TV_source" },
  { name: "tv-schedule", image: "ico_tv_guide", label: "TV_schedule" },
  { name: "mute", image: "ico_mute", label: "TV_mute" },
  { name: "input-terrestrial", image: "ico_tv", label: "TV_terrestrial" },
  { name: "input-bs", image: "ico_bs", label: "TV_BS" },
  { name: "input-cs", image: "ico_cs", label: "TV_CS" },
  { name: "select-audio", image: "ico_select_audio", label: "TV_select_audio" },
  { name: "ch-1", image: "ico_number_1", label: "TV_1" },
  { name: "ch-2", image: "ico_number_2", label: "TV_2" },
  { name: "ch-3", image: "ico_number_3", label: "TV_3" },
  { name: "ch-4", image: "ico_number_4", label: "TV_4" },
  { name: "ch-5", image: "ico_number_5", label: "TV_5" },
  { name: "ch-6", image: "ico_number_6", label: "TV_6" },
  { name: "ch-7", image: "ico_number_7", label: "TV_7" },
  { name: "ch-8", image: "ico_number_8", label: "TV_8" },
  { name: "ch-9", image: "ico_number_9", label: "TV_9" },
  { name: "ch-10", image: "ico_number_10", label: "TV_10" },
  { name: "ch-11", image: "ico_number_11", label: "TV_11" },
  { name: "ch-12", image: "ico_number_12", label: "TV_12" },
  { name: "back", image: "ico_return", label: "TV_back" },
  { name: "home", image: "ico_home", label: "TV_home" },
  { name: "display", image: "ico_display", label: "TV_display_change" },
  { name: "d", image: "ico_d", label: "TV_data" },
  { name: "ch-up", image: "ico_arrow_top", label: "TV_next_channel" },
  { name: "ch-down", image: "ico_arrow_bottom", label: "TV_previous_channel" },
  { name: "left", image: "ico_arrow_left", label: "TV_left" },
  { name: "up", image: "ico_arrow_top", label: "TV_top" },
  { name: "right", image: "ico_arrow_right", label: "TV_right" },
  { name: "down", image: "ico_arrow_bottom", label: "TV_bottom" },
  { name: "ok", image: "ico_record", label: "TV_ok" },
  { name: "vol-up", image: "ico_plus", label: "TV_volume_up" },
  { name: "vol-down", image: "ico_minus", label: "TV_volume_down" },
  { name: "blue", image: "ico_color_blue", label: "TV_blue" },
  { name: "red", image: "ico_color_red", label: "TV_red" },
  { name: "green", image: "ico_color_green", label: "TV_green" },
  { name: "yellow", image: "ico_color_yellow", label: "TV_yellow" },
  { name: "fast-rewind", image: "ico_backward", label: "TV_fast_rewind" },
  { name: "play", image: "ico_play", label: "TV_play" },
  { name: "record", image: "ico_record", label: "TV_record" },
  { name: "fast-forward", image: "ico_forward", label: "TV_fast_forward" },
  { name: "prev", image: "ico_previous", label: "TV_previous" },
  { name: "pause", image: "ico_pause", label: "TV_pause" },
  { name: "stop", image: "ico_stop", label: "TV_stop" },
  { name: "next", image: "ico_next", label: "TV_next" },
  { name: "rec-list", image: "", label: "TV_rec_list" },
  { name: "subtitle", image: "ico_subtitle", label: "TV_subtitle" },
  { name: "option", image: "ico_option", label: "TV_option" },
];

test('wrong appliance', () => {
  const data: RemoAPI.Appliance = { id: "test", type: "LIGHT", signals: [] };
  render(() => <ButtonsTV appliance={data} />);
  expect(screen.getByText(/Wrong/)).toBeInTheDocument();
});

test('test button', () => {
  const data: RemoAPI.Appliance = {
    id: "test", type: "TV",
    tv: { buttons: [{ image: "ico_timer", name: "Power", label: "電源" }] },
    signals: []
  };
  render(() => <ButtonsTV appliance={data} />);
  expect(screen.getByText("電源")).toBeInTheDocument();
});

test('test buttons count', () => {
  const data: RemoAPI.Appliance = { id: "test", type: "TV", tv: { buttons: tvButtons }, signals: [] };
  const { container } = render(() => <ButtonsTV appliance={data} />);
  expect(container.querySelectorAll('button').length).toBe(48);
});

// 配置の確認は翻訳もアイコンにも依存しないテスト用ラベルで行う
const layoutButtons = (names: string[]): RemoAPI.Button[] =>
  names.map((name) => ({ name, image: "", label: `test_${name}` }));

const renderTV = (buttons: RemoAPI.Button[]) =>
  render(() => <ButtonsTV appliance={{ id: "test", type: "TV", tv: { buttons }, signals: [] }} />);

const groupSize = (container: HTMLElement, group: string) =>
  container.querySelectorAll(`.${group} > div`).length;

// 各ボタンのアイコン (Icons.Text) に描画されたラベル
const labelsIn = (container: HTMLElement, group: string) =>
  Array.from(container.querySelectorAll(`.${group} > div > button svg text`)).map((v) => v.textContent);

test('volume and channel buttons are stacked like a remote', () => {
  // API が違う順で返してもリモコンと同じ順になる
  const { container } = renderTV(layoutButtons(['vol-down', 'ch-down', 'vol-up', 'ch-up']));
  expect(labelsIn(container, styles.volume)).toEqual(['test_vol-up', 'test_vol-down']);
  expect(labelsIn(container, styles.channel)).toEqual(['test_ch-up', 'test_ch-down']);
  // 音量とチャンネルは十字キーの左右に来る
  const main = container.querySelector(`.${styles.main}`)!;
  expect(main.children[0]).toBe(container.querySelector(`.${styles.channel}`));
  expect(main.children[1]).toBe(container.querySelector(`.${styles.direction}`));
  expect(main.children[2]).toBe(container.querySelector(`.${styles.volume}`));
});

test('direction buttons form a cross with ok in the center', () => {
  const { container } = renderTV(layoutButtons(['right', 'down', 'ok', 'left', 'up']));
  const cells = Array.from(container.querySelectorAll(`.${styles.direction} > div`));
  expect(cells.length).toBe(5);
  // 5 つとも十字のマスに配置されている (自動配置に任せていない)
  const arrowCells = [styles.arrow_top, styles.arrow_left, styles.arrow_center, styles.arrow_right, styles.arrow_bottom];
  expect(cells.filter((v) => arrowCells.some((cell) => v.classList.contains(cell))).length).toBe(5);
  arrowCells.forEach((cell) => expect(cells.filter((v) => v.classList.contains(cell)).length).toBe(1));
  // 決定ボタンが十字の中央
  const center = cells.find((v) => v.classList.contains(styles.arrow_center))!;
  expect(center.querySelector('svg text')!.textContent).toBe('test_ok');
});

test('playback buttons are two rows of four', () => {
  // 前・早戻し・早送り・次 / 再生・一時停止・停止・録画。4 列のグリッドなのでこの順で 2 列になる
  const { container } = renderTV(layoutButtons(['stop', 'next', 'record', 'fast-rewind', 'play', 'prev', 'pause', 'fast-forward']));
  expect(labelsIn(container, styles.playback)).toEqual([
    'test_prev', 'test_fast-rewind', 'test_fast-forward', 'test_next',
    'test_play', 'test_pause', 'test_stop', 'test_record',
  ]);
});

test('standard buttons are all placed in the remote layout', () => {
  const data: RemoAPI.Appliance = { id: "test", type: "TV", tv: { buttons: tvButtons }, signals: [] };
  const { container } = render(() => <ButtonsTV appliance={data} />);
  // 全てのボタンがグループのどれかに入り、其它には何も残らない
  const sizes: [string, number][] = [
    [styles.top, 4], [styles.input, 4], [styles.channel, 2], [styles.volume, 2],
    [styles.menu, 7], [styles.colors, 4], [styles.numbers, 12],
    [styles.playback, 8], [styles.direction, 5],
  ];
  sizes.forEach(([group, size]) => expect(groupSize(container, group)).toBe(size));
  expect(container.querySelector(`.${styles.other}`)).toBeNull();
});

test('buttons are grouped by label when the name differs', () => {
  // 機種によってボタン名が変わる場合は label (TV_*) でグループに入る
  const { container } = renderTV([
    { name: "volume_up", image: "", label: "TV_volume_up" },
    { name: "volume_down", image: "", label: "TV_volume_down" },
    { name: "channel_up", image: "", label: "TV_next_channel" },
  ]);
  expect(labelsIn(container, styles.volume)).toEqual(['TV_volume_up', 'TV_volume_down']);
  expect(labelsIn(container, styles.channel)).toEqual(['TV_next_channel']);
});

test('buttons out of the layout are still shown', () => {
  const { container } = renderTV([...tvButtons, { name: "exit", image: "", label: "test_exit" }]);
  expect(groupSize(container, styles.other)).toBe(1);
  expect(labelsIn(container, styles.other)).toEqual(['test_exit']);
});

test('test signals', () => {
  const data: RemoAPI.Appliance = {
    id: "test", type: "TV",
    tv: { buttons: [] },
    signals: [{ id: "test_signal", name: "Signal1", image: "ico_lightdown" }]
  };
  render(() => <ButtonsTV appliance={data} />);
  expect(screen.getByText("Signal1")).toBeInTheDocument();
});

test('test signal click', () => {
  const onSignalClick = vi.fn();
  const data: RemoAPI.Appliance = {
    id: "test", type: "TV",
    tv: { buttons: [] },
    signals: [{ id: "test_signal", name: "Signal1", image: "ico_lightdown" }]
  };
  const { container } = render(() => <ButtonsTV appliance={data} onSignalClick={onSignalClick} />);
  fireEvent.click(container.querySelector('button')!);
  expect(onSignalClick).toHaveBeenCalledTimes(1);
});

test('test signal click without handler', () => {
  const data: RemoAPI.Appliance = {
    id: "test", type: "TV",
    tv: { buttons: [] },
    signals: [{ id: "test_signal", name: "Signal1", image: "ico_lightdown" }]
  };
  const { container } = render(() => <ButtonsTV appliance={data} />);
  expect(() => fireEvent.click(container.querySelector('button')!)).not.toThrow();
});

test('test button click', () => {
  const onButtonClick = vi.fn();
  const data: RemoAPI.Appliance = {
    id: "test", type: "TV",
    tv: { buttons: [{ image: "ico_timer", name: "Power", label: "電源" }] },
    signals: []
  };
  const { container } = render(() => <ButtonsTV appliance={data} onButtonClick={onButtonClick} />);
  fireEvent.click(container.querySelector('button')!);
  expect(onButtonClick).toHaveBeenCalledTimes(1);
});

test('test button click without handler', () => {
  const data: RemoAPI.Appliance = {
    id: "test", type: "TV",
    tv: { buttons: [{ image: "ico_timer", name: "Power", label: "電源" }] },
    signals: []
  };
  const { container } = render(() => <ButtonsTV appliance={data} />);
  expect(() => fireEvent.click(container.querySelector('button')!)).not.toThrow();
});
