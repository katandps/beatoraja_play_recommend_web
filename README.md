# beatoraja_play_recommend_web

## Android Chrome へのインストール

HTTPS で公開されたサイトを Android の Chrome で開き、メニューから
「アプリをインストール」または「ホーム画面に追加」を選択します。
表示や選択肢は Chrome のバージョンや端末によって異なります。
インストール後はホーム画面などのアイコンから、ブラウザーの通常の画面とは別に起動できます。

Web App Manifest でアプリ名、アイコン、起動 URL、表示方法を設定しています。
Chrome のインストールメニューにはサービスワーカーは不要なため、オフライン対応は
追加していません。利用にはこれまでどおりネットワーク接続が必要です。
変更を公開した後、Android 実機の Chrome でインストールと起動を確認してください。

## Project setup

please install nvm

```sh
nvm install
nvm use
npm install
```

### Compiles and hot-reloads for development

```sh
npm run serve
```

### Compiles and minifies for production

```sh
npm run build
```

### Lints and fixes files

```sh
npm run lint
```

### Customize configuration

See [Configuration Reference](https://cli.vuejs.org/config/).

### Generate API Schema file

```sh
node scripts/generate-types.js
```

## 開発にひつようなもの

### vue-cli

```sh
 npm install -g @vue/cli
```
