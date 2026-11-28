import { render, screen } from '@solidjs/testing-library';
import Button from '../../components/Button';

const data: RemoAPI.Button = {
  image: "ico_lightup",
  label: "明るく",
  name: "lightup",
};

test('label text', () => {
  render(() => <Button button={data} />);
  expect(screen.getByText(data.label!)).toBeInTheDocument();
});

test('svg alt text', () => {
  render(() => <Button button={data} />);
  expect(screen.getByText("LightUp")).toBeInTheDocument();
});

test('renders text icon for unknown image', () => {
  const unknown: RemoAPI.Button = { image: "something", label: "明るく", name: "lightup" };
  render(() => <Button button={unknown} />);
  // label appears in SVG <text> element and in <div class="label">
  expect(screen.getAllByText(unknown.label!).length).toBeGreaterThanOrEqual(1);
});

test('keeps the label in the icon when its translation is empty', () => {
  const unknownIcon: RemoAPI.Button = { image: "ico_channel_up", label: "TV_next_channel", name: "ch-up" };
  const { container } = render(() => <Button button={unknownIcon} />);
  // 翻訳が空のキーでもアイコンには label を出す (ボタンが空白にならない)
  expect(container.querySelector('svg text')!.textContent).toBe('TV_next_channel');
  // ラベル欄は今までどおり空
  const wrapper = container.querySelector('div > div')!;
  expect(wrapper.lastElementChild!.textContent).toBe('');
});
