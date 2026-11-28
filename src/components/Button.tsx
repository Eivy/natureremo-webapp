import styles from './Button.module.scss';
import * as Icons from './Icons';
import { components } from './ButtonIconSet';
import i18n from '../i18n';

interface Props {
  button: RemoAPI.Button,
  onClick?: (event: any) => void,
  // ボタン要素につけるクラス
  class?: string,
  // 配置 (グリッドのマスなど) を決めるための外側要素のクラス
  wrapperClass?: string,
  children?: any,
}

export default function Button(props: Props) {
  // アイコンだけ (label の翻訳が空) のボタンは、翻訳が無ければ label をそのままアイコンにする
  const iconLabel = () => i18n.t(props.button.label!) || props.button.label!;
  const icon = () =>
    components.hasOwnProperty(props.button.image!)
      ? components[props.button.image as string]()
      : <Icons.Text value={iconLabel()} />;
  return (
    <div class={[styles.button, props.wrapperClass].filter((v) => v).join(' ')}>
      <button class={props.class} onClick={(e) => props.onClick?.(e)}>{icon()}</button>
      <div class={styles.label}>{i18n.t(props.button.label!)}</div>
    </div>
  );
}
