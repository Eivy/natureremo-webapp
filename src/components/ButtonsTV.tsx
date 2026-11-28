/// <reference path="../schema.d.ts" />
import { For, Show, createMemo } from 'solid-js';
import Button from './Button';
import Signal from './Signal';
import styles from './ButtonsTV.module.scss';

interface Props {
  appliance: RemoAPI.Appliance,
  onButtonClick?: (button: RemoAPI.Button) => void,
  onSignalClick?: (button: RemoAPI.Signal) => void,
}

// 'ch-1'...'ch-12' のような連番のキーを作る
const numberedKeys = (prefix: string, count: number) => Array.from({ length: count }, (_, i) => `${prefix}${i + 1}`);

// 実際のテレビのリモコンに沿った配置。グループ名と並び順は ButtonsTV.module.scss のクラスに対応する。
// 各要素は API のボタン名または label (src/locales/ja.ts・en.ts のキー)。
// 名前も label も機種によって違うことがあるので、両方を見てグループを決める。
const LAYOUT: { [group: string]: string[] } = {
  top: ['power', 'TV_power', 'select-input-src', 'TV_source', 'tv-schedule', 'TV_schedule', 'mute', 'TV_mute'],
  input: ['input-terrestrial', 'TV_terrestrial', 'input-bs', 'TV_BS', 'input-cs', 'TV_CS', 'select-audio', 'TV_select_audio'],
  channel: ['ch-up', 'TV_next_channel', 'ch-down', 'TV_previous_channel'],
  volume: ['vol-up', 'TV_volume_up', 'vol-down', 'TV_volume_down'],
  menu: ['back', 'TV_back', 'home', 'TV_home', 'display', 'TV_display_change', 'd', 'TV_data', 'subtitle', 'TV_subtitle', 'option', 'TV_option', 'rec-list', 'TV_rec_list'],
  colors: ['blue', 'TV_blue', 'green', 'TV_green', 'red', 'TV_red', 'yellow', 'TV_yellow'],
  numbers: [...numberedKeys('ch-', 12), ...numberedKeys('TV_', 12)],
  playback: ['prev', 'TV_previous', 'fast-rewind', 'TV_fast_rewind', 'play', 'TV_play', 'fast-forward', 'TV_fast_forward', 'next', 'TV_next'],
  record: ['record', 'TV_record', 'pause', 'TV_pause', 'stop', 'TV_stop'],
};

// 方向キーは十字に並べ、中央へ決定ボタンを置く。マス名は ButtonsTV.module.scss の grid-area に対応する
const DIRECTION: { [cell: string]: string[] } = {
  arrow_top: ['up', 'TV_top'],
  arrow_left: ['left', 'TV_left'],
  arrow_center: ['ok', 'TV_ok'],
  arrow_right: ['right', 'TV_right'],
  arrow_bottom: ['down', 'TV_bottom'],
};

interface DirectionButton {
  button: RemoAPI.Button,
  cell: string,
}

export default function ButtonsTV(props: Props) {
  const layout = createMemo(() => {
    const buttons = props.appliance.tv?.buttons ?? [];
    const placed = new Set<RemoAPI.Button>();
    // まだ配置していないボタンのうち、name か label が key に一致する物を探す (実際に置くのは呼び出し側)
    const find = (key: string) =>
      buttons.find((button) => !placed.has(button) && (button.name === key || button.label === key));

    const groups: { [group: string]: RemoAPI.Button[] } = {};
    for (const group of Object.keys(LAYOUT)) {
      groups[group] = [];
      for (const key of LAYOUT[group]) {
        const button = find(key);
        // その機種に無いボタンは抜ける
        if (button) {
          placed.add(button);
          groups[group].push(button);
        }
      }
    }

    const direction: DirectionButton[] = [];
    for (const cell of Object.keys(DIRECTION)) {
      for (const key of DIRECTION[cell]) {
        const button = find(key);
        if (!button) continue;
        placed.add(button);
        direction.push({ button, cell });
        break;
      }
    }

    // 上記のどれにも当てはまらなかったボタン (機種固有の物や、同じ名前のボタンが複数ある場合の2つ目) は最後に表示する
    groups.other = buttons.filter((button) => !placed.has(button));
    return { groups, direction };
  });

  const sendButton = (button: RemoAPI.Button) => {
    if (props.onButtonClick) props.onButtonClick(button);
  };

  const renderGroup = (group: string) => (
    <For each={layout().groups[group]}>{(button: RemoAPI.Button) => <Button button={button} onClick={() => sendButton(button)} />}</For>
  );

  return (
    <Show when={props.appliance.type === "TV"} fallback={<div>Wrong appliance!!</div>}>
      <div class={styles.buttons_tv}>
        <div class={styles.buttons}>
          <div class={styles.top}>{renderGroup('top')}</div>
          <div class={styles.input}>{renderGroup('input')}</div>
          <div class={styles.main}>
            <div class={styles.channel}>{renderGroup('channel')}</div>
            <div class={styles.direction}>
              <For each={layout().direction}>
                {(v: DirectionButton) => (
                  <Button
                    button={v.button}
                    wrapperClass={styles[v.cell]}
                    onClick={() => sendButton(v.button)}
                  />
                )}
              </For>
            </div>
            <div class={styles.volume}>{renderGroup('volume')}</div>
          </div>
          <div class={styles.menu}>{renderGroup('menu')}</div>
          <div class={styles.colors}>{renderGroup('colors')}</div>
          <div class={styles.numbers}>{renderGroup('numbers')}</div>
          <div class={styles.playback}>{renderGroup('playback')}</div>
          <div class={styles.record}>{renderGroup('record')}</div>
          <Show when={layout().groups.other.length > 0}>
            <div class={styles.other}>{renderGroup('other')}</div>
          </Show>
        </div>
        <div class={styles.signals}>
          <For each={props.appliance.signals!}>
            {(v: RemoAPI.Signal) => <Signal signal={v} onClick={() => {if (props.onSignalClick) props.onSignalClick(v)}} />}
          </For>
        </div>
      </div>
    </Show>
  );
}
