/**
 * 構造化データ（JSON-LD）を <script> の innerHTML として安全に埋め込むためのシリアライザ。
 *
 * JSON.stringify はそのままでは "</script>" や HTML 特殊文字をエスケープしないため、
 * 値に "</script>" が含まれると script 要素をブレイクアウトされる恐れがある。
 * <, >, & と行区切り文字(U+2028 / U+2029)を Unicode エスケープして無害化する。
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(new RegExp(String.fromCharCode(0x2028), 'g'), '\\u2028')
    .replace(new RegExp(String.fromCharCode(0x2029), 'g'), '\\u2029')
}
