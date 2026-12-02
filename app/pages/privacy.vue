<script setup lang="ts">
useHead({
  title: 'プライバシーポリシー・免責事項',
  titleTemplate: (title) => `${title}｜めされよ！`,
  meta: [
    { name: 'description', content: '当サイト「めされよ！」のプライバシーポリシー、著作権・利用規約、個人情報の取り扱い、免責事項について。' },
    { property: 'og:title', content: 'プライバシーポリシー・免責事項｜めされよ！' },
    { property: 'og:description', content: '当サイト「めされよ！」のプライバシーポリシー、著作権・利用規約、個人情報の取り扱い、免責事項について。' },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: 'https://mesa.ink/privacy' },
  ],
  link: [
    { rel: 'canonical', href: 'https://mesa.ink/privacy' }
  ]
})
</script>

<template>
<div class="privacy-page mesa-soft-page">
<div class="max-w-7xl mx-auto px-4 md:px-6 pt-[80px] mb-4">
    <Breadcrumb current="プライバシーポリシー・免責事項" />
</div>
<article class="privacy-article mesa-soft-panel">
    <h1 data-vt-page-title>プライバシーポリシー・免責事項</h1>

    <p>本プライバシーポリシーは、本サイトの利用に関する重要な情報を規定するものです。本サイトをご利用いただくことで、本ポリシーに同意いただいたものとみなします。</p>

    <h2>サイトについて</h2>

    <p>「めされよ！」は、プログラミングやWebの予備知識がない初心者の方を対象に、IT用語をキャラクター会話を交えてわかりやすく解説することを目的とした、個人運営の学習ブログです。</p>

    <p>記事は不定期に更新しており、既存記事についても、内容の改善や情報の補足のため随時加筆・修正を行う場合があります。最終更新日時は各記事のメタ情報に表示されます。</p>

    <h2>記事作成について</h2>

    <p>各記事は、公式ドキュメント・標準仕様（W3C、MDN、ECMAScript仕様書等）・信頼できる技術書籍などの一次資料を参照したうえで、初心者向けに平易な表現に再構成して執筆しています。</p>

    <p>解説の正確性には可能な限り注意を払っていますが、執筆時点の情報に基づくため、技術仕様の更新やサービス側の変更により、内容が古くなる場合があります。実装の際は、必ず公式ドキュメント等の最新情報も併せてご確認ください。</p>

    <p>誤記・事実誤認・古くなった情報をお気づきの場合は、後述のお問い合わせ先までご連絡いただけますと幸いです。確認のうえ、随時修正いたします。</p>

    <h2>著作権および利用規約</h2>

    <p>本サイトのコンテンツ（文章、画像、デザイン等を含むがこれらに限定されない）は、特段の記載がない限り、著作権法および関連法規により保護されています。著作権者の書面による事前の許可なく、これらのコンテンツの複製、転載、改変、再配布等を行うことを禁止します。</p>

    <p>引用に関しては、著作権法第32条に基づく適切な範囲内で、かつ出典を明記することを条件に許可されます。引用の際は、文脈を歪曲することなく、原文の意図を正確に伝えるようお願いいたします。</p>

    <p>本サイトの記事内容は、信頼できる情報源に基づいて作成されておりますが、その正確性、完全性、適時性について保証するものではありません。当サイトの情報に基づいて行動した結果について、当サイトは一切の責任を負いかねます。</p>

    <p>また、事前の予告なくコンテンツの修正、変更、削除を行う場合があります。</p>

    <h2>保存されるデータについて</h2>

    <p>当サイトでは、読了状況、ブックマーク、検索履歴などを、お使いのブラウザのローカルストレージに保存します。これらは端末内で機能を提供するために利用し、当サイトのサーバーへ送信しません。ブラウザのサイトデータを削除すると、保存内容も削除されます。</p>

    <p>現在、Google Analyticsなどの第三者アクセス解析サービスは使用していません。</p>

    <h2>免責事項</h2>

    <p>本サイトからリンクやバナーなどによって他のサイトに移動された場合、移動先サイトで提供される情報、サービス等について一切の責任を負いません。</p>

    <p>本ポリシーは、予告なく変更される場合があります。変更後のご利用は、改訂版のポリシーに同意いただいたものとみなします。</p>

    <h2>お問い合わせ</h2>

    <p>本プライバシーポリシーに関するお問い合わせ、記事の誤記・情報の更新依頼、ご意見・ご感想は、以下の窓口までご連絡ください。</p>

    <ul>
        <li>X（旧Twitter）: <a href="https://x.com/mesa2a" target="_blank" rel="noopener noreferrer">@mesa2a</a></li>
        <li>匿名メッセージ: <a href="https://marshmallow-qa.com/6xvl9qzbcvnnz6x" target="_blank" rel="noopener noreferrer">マシュマロ</a></li>
    </ul>
</article>
</div>
</template>
<style scoped lang="scss">
.privacy-page {
    min-height: 100vh;
    padding-bottom: 2rem;
}

article {
    margin: 1rem auto 2rem;
    padding: 1.25rem;
    padding-bottom: 1.5rem;
    transition: all 0.3s ease;
    max-width: 1280px;

    @media (min-width: 768px) {
        padding: 2rem;
        padding-top: 2rem;
    }

    h1 {
        font-size: 1.75rem;
        font-weight: 700;
        line-height: 1.4;
        color: var(--color-primary);
        margin: 0 0 1.5rem;
        padding-bottom: 0.75rem;
        border-bottom: 1px solid var(--tone-rose-line);

        @media (max-width: 768px) {
            font-size: 1.5rem;
        }
    }

    h2 {
        font-size: 1.5rem;
        font-weight: 700;
        padding: 0.5em 0.7em;
        line-height: 1.5;
        border-left: 5px solid var(--color-primary);
        margin: 2rem 0 1rem;
        background: var(--tone-petal);
        border-radius: 0 8px 8px 0;
    }

    h3 {
        position: relative;
        padding: 0.7em 0.7em 0.4em 0;
        font-size: 1.3rem;
        margin: 30px 0 10px;
        font-weight: 700;

        &:after {
            content: "";
            position: absolute;
            width: 100%;
            height: 3px;
            bottom: 0;
            left: 0;
            background-color: var(--color-primary);
            background-position: bottom left;
            background-size: 30px 6px;
            border-radius: 6px;
        }
    }

    ul,
    ol {
        margin: 10px 30px;
    }

    ol {
        list-style-type: decimal;
    }

    p {
        line-height: 1.8;
    }

    p+p {
        margin-top: 1rem;
    }

    ol {
        margin-left: 2rem;
       
    }
    a {
        color: var(--color-link);
        text-decoration: underline;
      }

}
</style>
