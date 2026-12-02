<!-- /ro/blog はnuxt.config.tsのrouteRulesで301リダイレクト -->
<!-- クライアントナビゲーション用のフォールバック -->
<script setup>
definePageMeta({ layout: false })

await navigateTo('/ro', { redirectCode: 301 })
</script>
