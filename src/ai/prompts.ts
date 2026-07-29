const CANDIDATE_SEPARATOR = '---';

export function buildGeneratePrompt(instruction: string, maxLength: number): string {
  return `次の指示に基づいて、メモの本文を1つ作成してください。${maxLength}文字以内で、本文だけを出力してください（前置きや説明、タイトルは不要です）。

指示: ${instruction}`;
}

export function buildPolishPrompt(draftText: string, maxLength: number): string {
  return `次の雑なメモ書きを、意味を変えずに読みやすく整えてください。${maxLength}文字以内で、整形後の本文だけを出力してください（前置きや説明は不要です）。

---
${draftText}
---`;
}

export function buildMultiGeneratePrompt(instruction: string, count: number, maxLength: number): string {
  return `次のテーマについて、それぞれ独立した短いメモを${count}件作成してください。
各メモは${maxLength}文字以内でまとめてください。
出力は各メモを1つずつ、間に "${CANDIDATE_SEPARATOR}" という区切り行のみを挟んで出力してください。説明文・タイトル・番号付けは不要です。

テーマ: ${instruction}`;
}

export function parseMultiGenerateResponse(responseText: string, maxLength: number): string[] {
  return responseText
    .split(new RegExp(`^\\s*${CANDIDATE_SEPARATOR}\\s*$`, 'm'))
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .map((part) => part.slice(0, maxLength));
}
