# 窓辺 / Madobe

風景の上に今日のタスクと集中タイマーを表示する、ブラウザ内で完結するWebアプリです。

```sh
npm ci
npm run dev
```

公開用ファイルは `npm run build` で `dist/` に生成されます。プレビューは `npm run preview` で起動できます。
[GitHub Pages](https://hachiwarele.github.io/glass/) は `main` のルートから配信します。アプリを変更したら `npm run pages:prepare` を実行し、生成された公開ファイルも一緒にコミットしてください。GitHub Actions がビルドとの一致を検証します。

- 集中25分・小休憩5分・長休憩15分。計測は終了時刻を基準にし、ページを再読み込みしても継続します。
- タスクは端末の現地日付ごとに保存されます。タスク、背景設定、タイマーは同じブラウザのローカルストレージを使います。
- 背景は本アプリ用に生成した架空の湖の風景です。同じ画像を3種類の配色で表示しています。

## Liquid Glass UI

2枚のカードに [Liquid Glass UI の GlassCard](https://liquidglass.onemorethink.dev/docs/card) を使用しています。公式の [Card レジストリ](https://liquidglass.onemorethink.dev/r/card.json) から取得した4ファイルを `app/src/components/liquid-glass/` に収録しています。WebGL2が利用できない環境ではCSSのガラス表現に切り替わります。動きを減らす設定では、ライブラリがガラスの動きを抑えます。

Liquid Glass UI は [MITライセンス](https://github.com/bilalgursen/liquid-glass/blob/main/LICENSE) です。著作権表示と許諾文は [app/public/liquid-glass-LICENSE.txt](app/public/liquid-glass-LICENSE.txt) にあり、ビルドにも含まれます。

取り込んだコードで参照されている Glisse、Glass HQ Liquid Glass、Liquid Glass Studio のMITライセンスも `app/public/licenses/` に収録しています。
