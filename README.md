# Hit Color Code Game

## 1. このアプリは何か

表示された色をもとに、その色のカラーコードを推測するブラウザゲームです。  
回答は `#` に続く英数字6桁（0〜9、A〜F）の16進カラーコード形式で行います。

## 2. どうやって遊ぶのか

1. トップページで「ゲームスタート」を押します。
2. 表示された色を見て、カラーコードを6桁入力します。入力欄に `#A1B2C3` のように貼り付けることもできます。
3. 「回答する」を押して判定を確認します。

- **HIT**: 入力したカラーコードが正解と完全に一致
- **BLOW**: 正解と一致する桁がある、または正解に含まれる文字が別の桁にある
- **MISS**: 正解に一致する桁・文字がない

正解するか、回答回数が10回に達するとゲーム終了です。終了後は正解のカラーコードが表示されます。未完了のゲームはブラウザに保存され、「続きから遊ぶ」から再開できます。

## 3. どうやって動かすのか

### 必要な環境

- Docker Desktop
- Node.js と npm

### 1. DBとバックエンドの起動

プロジェクトのルートで、Docker Composeを使ってPostgreSQLとバックエンドを起動します。

```powershell
docker compose -f dockerfile-compose.yaml up -d
```

バックエンドの起動確認は `http://localhost:8000/` で行えます。

Pythonでバックエンドを直接起動する場合は、まずプロジェクトのルートでPostgreSQLを起動します。

```powershell
docker compose -f dockerfile-compose.yaml up -d db
```

次に別のターミナルで `backend` ディレクトリへ移動して実行します。プロジェクトのルートではなく、`app` ディレクトリがある場所から起動してください。

```powershell
cd backend
uvicorn app.main:app --reload --port 8000
```

### 2. フロントエンドの起動

別のターミナルでフロントエンドの依存パッケージをインストールし、開発サーバーを起動します。

```powershell
cd frontend
npm install
npm run dev
```

ブラウザで `http://localhost:3000` を開きます。

### 3. 停止

DBとバックエンドを停止する場合は、次のコマンドを実行します。

```powershell
docker compose -f dockerfile-compose.yaml down
```
