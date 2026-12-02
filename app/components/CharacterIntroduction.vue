<template>
  <section>
    <h2 class="text-2xl sm:text-3xl md:text-4xl font-bold mb-12 text-[#e11d48] text-center font-mplus-bold">
      キャラクター紹介
    </h2>

    <div class="space-y-0">
      <div
        v-for="(character, index) in characters"
        :key="character.name"
        :ref="el => { if (el) characterRefs[index] = el }"
        class="character-block relative overflow-hidden min-h-0 sm:min-h-[420px] md:min-h-[480px]"
        :class="index % 2 === 0 ? 'bg-white/40' : 'bg-[#fecdd3]/30'"
      >
        <div
          class="max-w-5xl mx-auto flex relative h-full
                 flex-col items-center sm:flex-row sm:items-end
                 min-h-0 sm:min-h-[420px] md:min-h-[480px]"
          :class="index % 2 === 0 ? 'sm:flex-row' : 'sm:flex-row-reverse'"
        >
          <!-- 立ち絵 -->
          <div
            class="character-image relative sm:absolute sm:bottom-0 w-[180px] sm:w-[260px] md:w-[320px] z-10 mt-8 sm:mt-0"
            :class="index % 2 === 0 ? 'sm:left-0 sm:left-4' : 'sm:right-0 sm:right-4'"
          >
            <img
              :src="character.image"
              :alt="character.name"
              class="w-full h-auto"
              loading="lazy"
            />
          </div>

          <!-- テキスト情報 -->
          <div
            class="character-info relative z-20 py-6 px-5 sm:py-10 sm:px-6 md:px-8
                   text-center sm:text-right max-w-full sm:max-w-[60%]"
            :class="index % 2 === 0
              ? 'sm:ml-auto sm:text-right'
              : 'sm:mr-auto sm:text-left'"
          >
            <!-- ロール -->
            <span class="inline-block text-xs md:text-sm tracking-[0.2em] text-[#e11d48] border border-[#e11d48] px-3 py-1 mb-3">
              {{ character.role }}
            </span>
            <!-- 名前 -->
            <h3 class="text-3xl sm:text-4xl md:text-5xl font-bold text-[#e11d48] mb-4 font-mplus-bold leading-tight">
              {{ character.name }}
            </h3>
            <!-- 装飾線 -->
            <div
              class="w-12 h-[2px] bg-[#e11d48] mb-5 mx-auto sm:mx-0"
              :class="index % 2 === 0 ? 'sm:ml-auto' : 'sm:mr-auto'"
            ></div>
            <!-- セリフ -->
            <p class="text-base md:text-lg text-[#e11d48]/80 font-mplus mb-4 italic">
              「{{ character.quote }}」
            </p>
            <!-- 説明 -->
            <p class="text-sm md:text-base text-[#5a5a5a] font-mplus leading-relaxed">
              {{ character.description }}
            </p>
          </div>
        </div>

        <!-- 背景の大きな名前テキスト -->
        <span
          class="character-bg-text absolute top-1/2 -translate-y-1/2 text-[60px] sm:text-[140px] md:text-[180px] font-bold text-[#e11d48]/[0.04] leading-none pointer-events-none select-none whitespace-nowrap font-mplus-bold hidden sm:block"
          :class="index % 2 === 0 ? 'right-4 md:right-8' : 'left-4 md:left-8'"
        >
          {{ character.nameEn }}
        </span>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'

const { $gsap, $ScrollTrigger } = useNuxtApp()
const characterRevealFloorOpacity = 0.34

const characterRefs = ref([])

const characters = [
  {
    name: 'メサニア',
    nameEn: 'MESANIA',
    role: '解説役',
    image: '/about/about-character-mesania.png',
    quote: '新しい技術を分かりやすく解説していくのじゃ！',
    description: '「おもしろそう！」と思ったら全力で飛び込む、探究心旺盛な性格。みんなの『わからん』を解消するため日々奮闘中！',
  },
  {
    name: 'ユイ',
    nameEn: 'YUI',
    role: 'IT初心者',
    image: '/about/about-character-yui.png',
    quote: '私も一緒に頑張って学んでいきます！',
    description: '技術はまだまだこれからの成長株。本人は超真剣なのに、なぜか質問で周囲を困らせちゃうことが多い（悪気なし）。',
  },
]

onMounted(async () => {
  await nextTick()

  if (!$gsap || !$ScrollTrigger) return

  characterRefs.value.forEach((block, index) => {
    if (!block) return

    const image = block.querySelector('.character-image')
    const info = block.querySelector('.character-info')
    const bgText = block.querySelector('.character-bg-text')
    const isLeft = index % 2 === 0

    // 立ち絵: 左右からスライドイン
    $gsap.fromTo(image,
      { x: isLeft ? -120 : 120, opacity: characterRevealFloorOpacity },
      {
        x: 0,
        opacity: 1,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: block,
          start: 'top 80%',
          once: true,
        },
      }
    )

    // テキスト情報: フェードイン
    $gsap.fromTo(info,
      { y: 40, opacity: characterRevealFloorOpacity },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        delay: 0.3,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: block,
          start: 'top 80%',
          once: true,
        },
      }
    )

    // 背景テキスト: ゆっくりスライド
    if (bgText) {
      $gsap.fromTo(bgText,
        { x: isLeft ? 60 : -60, opacity: characterRevealFloorOpacity },
        {
          x: 0,
          opacity: 1,
          duration: 1.2,
          delay: 0.1,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: block,
            start: 'top 80%',
            once: true,
          },
        }
      )
    }
  })
})
</script>

<style scoped>
.character-image,
.character-info,
.character-bg-text {
  opacity: 0.34;
}

.character-image img {
  border-radius: 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.72);
}

.font-mplus {
  font-family: "M PLUS Rounded 1c", sans-serif;
  font-weight: 400;
}

.font-mplus-bold {
  font-family: "M PLUS Rounded 1c", sans-serif;
  font-weight: 700;
}
</style>
