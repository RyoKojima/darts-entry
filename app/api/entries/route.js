import { NextResponse } from 'next/server';
import { getSheetsClient } from '@/lib/googleSheets';

const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
const SHEET_NAME = process.env.GOOGLE_SHEETS_SHEET_NAME || 'エントリー';

export async function POST(req) {
  try {
    const body = await req.json();
    const { storeInfo, teams } = body;

    if (!storeInfo?.storeName || !storeInfo?.manager || !storeInfo?.phone) {
      return NextResponse.json(
        { message: '店舗情報が不足しています。' },
        { status: 400 }
      );
    }

    if (!Array.isArray(teams) || teams.length === 0) {
      return NextResponse.json(
        { message: 'チーム情報がありません。' },
        { status: 400 }
      );
    }

    if (!SPREADSHEET_ID) {
      return NextResponse.json(
        { message: 'GOOGLE_SHEETS_SPREADSHEET_ID が設定されていません。' },
        { status: 500 }
      );
    }

    const sheets = getSheetsClient();

    // 既存データ取得
    const existingRes = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: `${SHEET_NAME}!A2:Z`
    });

    const existingRows = existingRes.data.values || [];

    // 「店舗名 + プレイヤー1名 + プレイヤー2名」で重複チェック
    const duplicates = [];

    teams.forEach((team, index) => {
      const p1 = team.player1?.name?.trim();
      const p2 = team.player2?.name?.trim();
      const store = storeInfo.storeName.trim();

      if (!p1 || !p2) return;

      const found = existingRows.some((row) => {
        // 期待する列フォーマット:
        // A: Timestamp, B: 店舗名, C: 店舗責任者, D: 電話,
        // E: チーム番号, F: P1名前, J: P2名前
        const rowStoreName = row[1];
        const rowP1Name = row[5];
        const rowP2Name = row[9];

        return rowStoreName === store && rowP1Name === p1 && rowP2Name === p2;
      });

      if (found) {
        duplicates.push({ teamIndex: index + 1, player1: p1, player2: p2 });
      }
    });

    if (duplicates.length > 0) {
      const msg =
        '以下のチームはすでにエントリー済みです：\n' +
        duplicates
          .map((d) => `チーム${d.teamIndex}: ${d.player1} & ${d.player2}`)
          .join('\n');

      return NextResponse.json(
        { message: msg, type: 'duplicate' },
        { status: 409 }
      );
    }

    const timestamp = new Date().toISOString();

    // 追加する行データ（チームごとに1行）
    const values = teams.map((team, index) => {
      const p1 = team.player1;
      const p2 = team.player2;

      return [
        timestamp, // A: Timestamp
        storeInfo.storeName, // B
        storeInfo.manager, // C
        storeInfo.phone, // D
        index + 1, // E: チーム番号
        p1.name,
        p1.gender,
        p1.rating,
        p1.hasSingles ? 'TRUE' : 'FALSE',
        p2.name,
        p2.gender,
        p2.rating,
        p2.hasSingles ? 'TRUE' : 'FALSE',
        team.teamRating
      ];
    });

    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: `${SHEET_NAME}!A:Z`,
      valueInputOption: 'USER_ENTERED',
      requestBody: { values }
    });

    return NextResponse.json(
      { message: 'エントリーを登録しました。' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Sheets API error:', error);
    return NextResponse.json(
      { message: 'サーバーエラーが発生しました。', detail: error?.message },
      { status: 500 }
    );
  }
}