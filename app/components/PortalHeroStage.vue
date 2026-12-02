<template>
  <section
    ref="stageRef"
    data-portal-stage
    :data-scene="activeScene"
    :data-focus="focus"
    :data-transition="sceneTransition"
    :data-reduced-motion="String(isReducedMotion)"
    class="washi-hub"
    :class="{ 'is-dragging': isDragging }"
    aria-label="めされよ！総合入口"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
    @click="onStageClick"
    @wheel="onStageWheel"
  >
    <!-- 1. ゼロ暗転 60fps スムーズカメラコンテナ（シーン切替とマウス視差を滑らかに補間） -->
    <div class="hub-camera" :style="cameraStyle">
      <!-- 背面：IT / TECH 世界（左：メサニア） -->
      <div class="world-layer world-layer--tech">
        <img
          src="/hero.webp"
          alt=""
          class="world-visual world-visual--tech"
          width="2944"
          height="1664"
          fetchpriority="high"
          decoding="async"
        />
        <div class="world-sayagata" aria-hidden="true"></div>
        <div class="world-wash world-wash--tech" aria-hidden="true"></div>
        <span
          class="world-watermark world-watermark--tech"
          :class="{ 'is-emphasized': focus === 'tech', 'is-receded': focus === 'ro' }"
          aria-hidden="true"
        >IT / TECH</span>
      </div>

      <!-- 前面：RAGNAROK ONLINE 世界（右：動くカーディナル） -->
      <div class="world-layer world-layer--ro" :style="{ clipPath: geometry.clipPath }">
        <video
          ref="roVideoRef"
          class="world-visual world-visual--ro"
          poster="/top-hero-desk-poster.webp"
          :autoplay="!isReducedMotion ? true : undefined"
          loop
          muted
          playsinline
          preload="metadata"
        >
          <source src="/top-hero-desk.mp4" type="video/mp4" />
        </video>
        <div class="world-wash world-wash--ro" aria-hidden="true"></div>

        <!-- 星ヘイロー着想 SVG 魔法陣 -->
        <svg viewBox="0 0 600 600" class="world-halo-ring" aria-hidden="true" fill="none" stroke="currentColor">
          <circle cx="300" cy="300" r="236" stroke-width="1.3" stroke-dasharray="8 6" />
          <circle cx="300" cy="300" r="190" stroke-width="1.2" class="world-halo-ring__gold" />
          <polygon points="300,72 496,412 104,412" stroke-width="1.15" />
          <polygon points="300,528 104,188 496,188" stroke-width="1.15" class="world-halo-ring__gold" />
        </svg>

        <span
          class="world-watermark world-watermark--ro"
          :class="{ 'is-emphasized': focus === 'ro', 'is-receded': focus === 'tech' }"
          aria-hidden="true"
        >RAGNAROK</span>
      </div>
    </div>

    <!-- 和紙のふんわり環境ヴェール（見開き奥付シーンで背景の可読性を上げる） -->
    <div class="world-ambient-veil" :style="{ opacity: ambientVeilOpacity }" aria-hidden="true"></div>

    <!-- 2. 和モダン角飾り ＆ 柔らかい和紙ヴィネット -->
    <div class="washi-frame" aria-hidden="true">
      <span class="washi-corner washi-corner--tl"></span>
      <span class="washi-corner washi-corner--tr"></span>
      <span class="washi-corner washi-corner--bl"></span>
      <span class="washi-corner washi-corner--br"></span>
    </div>

    <!-- 3. Canvas 2D: カーソルインク/星屑リボン ＋ クリック波紋魔法陣 ＋ 境界軌跡 ＋ 浮遊粒子 -->
    <canvas ref="canvasRef" class="hub-canvas" aria-hidden="true"></canvas>

    <!-- 4. 斜めスラッシュ光筆致ライン ＆ ドラッグ可能バトンハンドル -->
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="hub-slash-svg" aria-hidden="true">
      <defs>
        <linearGradient id="hub-slash-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#e11d48" />
          <stop offset="50%" stop-color="#ffd451" />
          <stop offset="100%" stop-color="#38bdf8" />
        </linearGradient>
      </defs>
      <line
        :x1="geometry.topX"
        y1="0"
        :x2="geometry.bottomX"
        y2="100"
        stroke="url(#hub-slash-grad)"
        :stroke-width="1.7 + slashEnergy * 1.8"
        stroke-linecap="round"
        :style="{ opacity: slashGlowBackOpacity }"
      />
      <line
        :x1="geometry.topX"
        y1="0"
        :x2="geometry.bottomX"
        y2="100"
        stroke="url(#hub-slash-grad)"
        :stroke-width="0.6 + slashEnergy * 0.45"
        :style="{ opacity: boundaryGlowOpacity }"
      />
    </svg>

    <button
      type="button"
      role="slider"
      class="hub-baton-handle"
      :class="{ 'is-dragging': isDragging, 'is-portal': activeScene === 'portal', 'is-avoiding-spread': activeScene === 'about' }"
      aria-label="ITとROの世界切替スライダー"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="Math.round(targetRatio * 100)"
      :style="{ left: `clamp(26px, ${geometry.midX.toFixed(2)}%, calc(100% - 26px))`, opacity: activeScene === 'portal' || isDragging ? 1 : 0.8 }"
      @pointerdown="onHandlePointerDown"
      @keydown="onHandleKeydown"
    >
      <span aria-hidden="true" class="hub-baton-handle__glyph">⇄</span>
      <span v-if="activeScene === 'portal' && !hasInteracted" class="baton-hint" aria-hidden="true">
        ドラッグ・スクロールでページ交代
      </span>
    </button>

    <!-- 5. 3D「二世界の書（和綴じ本 ⇄ 星屑の魔導書）」センターピース＆コンテンツ舞台 -->
    <div
      data-grimoire
      :data-book-mode="bookPose.spread"
      class="grimoire-stage"
    >
      <!-- ページめくり時に空間を横切る 3D ページリーフ -->
      <div
        v-if="flipAnim !== 'none'"
        :key="flipPulse"
        class="grimoire-flip-leaf"
        :class="`is-${flipAnim}`"
        aria-hidden="true"
        @animationend="flipAnim = 'none'"
      ></div>

      <Transition name="portal-scene">
        <!-- 玄関 (portal / closed): ライブ反応する二世界のキャスト ＋ 下部中央の3D閉本＆しおり翼 -->
        <div v-if="activeScene === 'portal'" key="portal" class="scene-layer scene-layer--portal">
          <div class="portal-cast-row">
            <PortalCharacterActor
              :character="portalActors.mesa.character"
              :emotion="portalActors.mesa.emotion"
              :motion="portalActors.mesa.motion"
              :line="portalActors.mesa.line"
              :pulse="actorPulses.mesa"
              :emphasized="portalHoverSide === 'tech'"
              :reduced-motion="isReducedMotion"
              variant="stage"
              align="left"
              @poke="onActorPoke"
            />
            <PortalCharacterActor
              :character="portalActors.cd.character"
              :emotion="portalActors.cd.emotion"
              :motion="portalActors.cd.motion"
              :line="portalActors.cd.line"
              :pulse="actorPulses.cd"
              :emphasized="portalHoverSide === 'ro'"
              :reduced-motion="isReducedMotion"
              variant="stage"
              align="right"
              @poke="onActorPoke"
            />
          </div>

          <div class="grimoire-pedestal" :style="closedBookStyle">
            <button
              type="button"
              data-world-card="tech"
              class="ribbon-wing ribbon-wing--tech"
              @click="selectScene('tech')"
              @pointerenter="onPortalWingHover('tech')"
              @pointerleave="onPortalWingLeave"
              @focus="onPortalWingHover('tech')"
            >
              <img :src="mesaWingIcon" alt="" class="ribbon-wing__avatar" width="44" height="44" />
              <span class="ribbon-wing__body">
                <span class="ribbon-wing__tag ribbon-wing__tag--tech">IT / TECH</span>
                <strong class="ribbon-wing__title">朱の頁をひらく</strong>
                <small>やさしいIT用語・CSS図鑑</small>
              </span>
              <ArrowRight :size="16" class="ribbon-wing__arrow" aria-hidden="true" />
            </button>

            <div class="grimoire-tome" aria-hidden="true">
              <span class="grimoire-tome__spine">
                <i v-for="n in 4" :key="n" class="grimoire-tome__stitch"></i>
              </span>
              <div class="grimoire-tome__cover">
                <span class="grimoire-tome__frame"></span>
                <img src="/logo.webp" alt="" class="grimoire-tome__logo" width="120" height="28" />
                <div class="grimoire-tome__seals">
                  <span class="tome-seal tome-seal--tech">技</span>
                  <span class="tome-seal__amp">⇄</span>
                  <span class="tome-seal tome-seal--ro">星</span>
                </div>
                <span class="grimoire-tome__caption">二世界の書</span>
              </div>
              <span class="grimoire-tome__pages"></span>
            </div>

            <button
              type="button"
              data-world-card="ro"
              class="ribbon-wing ribbon-wing--ro"
              @click="selectScene('ro')"
              @pointerenter="onPortalWingHover('ro')"
              @pointerleave="onPortalWingLeave"
              @focus="onPortalWingHover('ro')"
            >
              <img :src="cdWingIcon" alt="" class="ribbon-wing__avatar ribbon-wing__avatar--sticker" width="48" height="48" />
              <span class="ribbon-wing__body">
                <span class="ribbon-wing__tag ribbon-wing__tag--ro">RAGNAROK</span>
                <strong class="ribbon-wing__title">蒼の頁をひらく</strong>
                <small>エンチャント支援・MAP・攻略</small>
              </span>
              <ArrowRight :size="16" class="ribbon-wing__arrow" aria-hidden="true" />
            </button>
          </div>
        </div>

        <!-- IT解説 (tech): 右空間の「和綴じ和紙書見台」 -->
        <div v-else-if="activeScene === 'tech'" key="tech" class="scene-layer scene-layer--folio">
          <article
            class="folio-page folio-page--tech"
            @pointermove="onCardPointerMove"
            @pointerleave="onCardPointerLeave"
          >
            <!-- 左端の四つ目和綴じ背表紙 -->
            <div class="folio-stitch-spine" aria-hidden="true">
              <span v-for="n in 4" :key="n" class="folio-stitch-tie"></span>
            </div>
            <span class="folio-seal folio-seal--tech" aria-hidden="true">技</span>

            <div class="folio-content">
              <header class="folio-header">
                <img src="/logo.webp" alt="めされよ！" class="folio-logo" width="144" height="32" />
                <span class="folio-badge folio-badge--tech">和綴じ・IT解説</span>
              </header>

              <PortalCharacterActor
                :character="techReaction.character"
                :emotion="techReaction.emotion"
                :motion="techReaction.motion"
                :line="techReaction.line"
                :pulse="actorPulses[techReaction.character]"
                :reduced-motion="isReducedMotion"
                variant="dialogue"
                @poke="onActorPoke"
              />

              <div class="folio-tanzaku-grid" aria-label="ITコンテンツ一覧">
                <NuxtLink
                  to="/article/it-term/"
                  data-reaction-card="it-term"
                  class="tanzaku-card tanzaku-card--tech"
                  @pointerenter="onCardReaction('it-term')"
                  @focus="onCardReaction('it-term')"
                >
                  <span class="tanzaku-card__kicker">基礎解説</span>
                  <strong class="tanzaku-card__title">ITことば帖</strong>
                  <small>身近なたとえで理解</small>
                </NuxtLink>

                <NuxtLink
                  to="/article/name-origin/"
                  data-reaction-card="name-origin"
                  class="tanzaku-card tanzaku-card--tech"
                  @pointerenter="onCardReaction('name-origin')"
                  @focus="onCardReaction('name-origin')"
                >
                  <span class="tanzaku-card__kicker">豆知識</span>
                  <strong class="tanzaku-card__title">語源ものがたり</strong>
                  <small>名前の由来を辿る</small>
                </NuxtLink>

                <NuxtLink
                  to="/article/security-incident/"
                  data-reaction-card="security-incident"
                  class="tanzaku-card tanzaku-card--tech"
                  @pointerenter="onCardReaction('security-incident')"
                  @focus="onCardReaction('security-incident')"
                >
                  <span class="tanzaku-card__kicker">実例学ぶ</span>
                  <strong class="tanzaku-card__title">セキュリティ事件簿</strong>
                  <small>仕組みから防ぐコツ</small>
                </NuxtLink>

                <NuxtLink
                  to="/motion/"
                  data-motion-preview
                  data-reaction-card="motion"
                  class="tanzaku-card tanzaku-card--motion"
                  @pointerenter="onCardReaction('motion')"
                  @focus="onCardReaction('motion')"
                >
                  <div class="tanzaku-card__motion-head">
                    <span class="tanzaku-card__kicker">動く図鑑</span>
                    <svg viewBox="0 0 64 20" class="tanzaku-card__spark" aria-hidden="true">
                      <path d="M 4 14 Q 20 3 34 11 T 60 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" class="tanzaku-card__stroke" />
                    </svg>
                  </div>
                  <strong class="tanzaku-card__title">CSSアニメ図鑑</strong>
                  <small>動く見本とコード</small>
                </NuxtLink>
              </div>

              <div v-if="latestTechArticles.length > 0" class="folio-toc">
                <div class="folio-toc__label">新着のIT記事</div>
                <ul>
                  <li v-for="article in latestTechArticles" :key="article.path">
                    <NuxtLink
                      :to="article.path"
                      data-reaction-card="tech-article"
                      class="folio-toc__link"
                      @pointerenter="onCardReaction('tech-article', { title: article.title })"
                      @focus="onCardReaction('tech-article', { title: article.title })"
                    >
                      <span class="folio-toc__title">{{ article.title }}</span>
                      <time v-if="article.created_at" class="folio-toc__date">{{ formatToJapaneseDate(article.created_at) }}</time>
                    </NuxtLink>
                  </li>
                </ul>
              </div>

              <div class="folio-actions">
                <NuxtLink to="/tech" class="folio-ribbon-cta folio-ribbon-cta--tech">
                  <span>ITブログへ進む</span>
                  <ArrowRight :size="16" aria-hidden="true" />
                </NuxtLink>
              </div>
            </div>

            <!-- めくれる右下ページ角（RO魔導書へバトン交代） -->
            <button
              type="button"
              data-page-flip
              class="page-curl page-curl--br"
              aria-label="ページをめくってらぐなろくへ"
              @click="selectScene('ro')"
            >
              <span class="page-curl__label">めくってROへ ⇄</span>
            </button>
          </article>
        </div>

        <!-- らぐなろく (ro): 左空間の「星屑の魔導書」 -->
        <div v-else-if="activeScene === 'ro'" key="ro" class="scene-layer scene-layer--folio">
          <article
            class="folio-page folio-page--ro"
            @pointermove="onCardPointerMove"
            @pointerleave="onCardPointerLeave"
          >
            <div class="folio-leather-spine" aria-hidden="true"></div>
            <span class="folio-seal folio-seal--ro" aria-hidden="true">星</span>

            <div class="folio-content">
              <header class="folio-header">
                <div class="scene-ro-brand">
                  <h2 class="sr-only">めされよ！ - らぐなろく -</h2>
                  <img src="/logo.webp" alt="めされよ！" class="scene-ro-brand__main" width="130" height="30" />
                  <img src="/logo2.webp" alt="- らぐなろく -" class="scene-ro-brand__sub" width="122" height="26" />
                </div>
                <span class="folio-badge folio-badge--ro">星屑魔導書・RO</span>
              </header>

              <PortalCharacterActor
                :character="roReaction.character"
                :emotion="roReaction.emotion"
                :motion="roReaction.motion"
                :line="roReaction.line"
                :pulse="actorPulses[roReaction.character]"
                :reduced-motion="isReducedMotion"
                variant="dialogue"
                @poke="onActorPoke"
              />

              <div class="folio-tablet-grid" aria-label="RO公開ツール">
                <NuxtLink
                  v-for="tool in publicTools"
                  :key="tool.path"
                  :to="tool.path"
                  data-reaction-card="ro-tool"
                  class="tablet-card"
                  @pointerenter="onCardReaction('ro-tool', { title: tool.title })"
                  @focus="onCardReaction('ro-tool', { title: tool.title })"
                >
                  <strong class="tablet-card__title">{{ tool.title }}</strong>
                  <small v-if="tool.description" class="tablet-card__desc">{{ tool.description }}</small>
                </NuxtLink>
                <NuxtLink
                  to="/ro/tool"
                  data-reaction-card="ro-tool-all"
                  class="tablet-card tablet-card--all"
                  @pointerenter="onCardReaction('ro-tool-all')"
                  @focus="onCardReaction('ro-tool-all')"
                >
                  <strong class="tablet-card__title">ツール一覧 ↗</strong>
                  <small class="tablet-card__desc">公開ツールをすべて見る</small>
                </NuxtLink>
              </div>

              <div v-if="latestRoArticles.length > 0" class="folio-toc">
                <div class="folio-toc__label">新着のRO記事</div>
                <ul>
                  <li v-for="article in latestRoArticles" :key="article.path">
                    <NuxtLink
                      :to="article.path"
                      data-reaction-card="ro-article"
                      class="folio-toc__link"
                      @pointerenter="onCardReaction('ro-article', { title: article.title })"
                      @focus="onCardReaction('ro-article', { title: article.title })"
                    >
                      <span class="folio-toc__title">{{ article.title }}</span>
                      <time v-if="article.created_at" class="folio-toc__date">{{ formatToJapaneseDate(article.created_at) }}</time>
                    </NuxtLink>
                  </li>
                </ul>
              </div>

              <div class="folio-actions">
                <NuxtLink to="/ro" class="folio-ribbon-cta folio-ribbon-cta--ro">
                  <span>ROサイトへ進む</span>
                  <ArrowRight :size="16" aria-hidden="true" />
                </NuxtLink>
              </div>
            </div>

            <!-- めくれる左下ページ角（IT和綴じ書へバトン交代） -->
            <button
              type="button"
              data-page-flip
              class="page-curl page-curl--bl"
              aria-label="ページをめくってIT解説へ"
              @click="selectScene('tech')"
            >
              <span class="page-curl__label">⇄ めくってITへ</span>
            </button>
          </article>
        </div>

        <!-- 案内 (about): 中央の「2ページ見開き奥付」 -->
        <div v-else-if="activeScene === 'about'" key="about" class="scene-layer scene-layer--folio">
          <article
            class="folio-spread"
            @pointermove="onCardPointerMove"
            @pointerleave="onCardPointerLeave"
          >
            <div class="folio-spread__crease" aria-hidden="true"></div>

            <div class="folio-spread__grid">
              <section class="spread-leaf spread-leaf--left">
                <header class="spread-leaf__head">
                  <span class="folio-badge folio-badge--tech">左頁・IT解説</span>
                  <h2 class="spread-leaf__title">このサイトについて</h2>
                </header>
                <p class="spread-leaf__desc">
                  初心者向けのやさしいIT用語解説ブログ（メサニア＆ユイ）と、ラグナロクオンライン攻略・自作ツール（カーディナル）をひとつの書に綴じた個人サイトです。
                </p>
                <button
                  type="button"
                  data-reaction-card="about-mesa"
                  class="spread-cast-btn spread-cast-btn--tech"
                  @click="selectScene('tech')"
                  @pointerenter="onCardReaction('about-mesa')"
                  @focus="onCardReaction('about-mesa')"
                >
                  <img src="/character-icons/mesa_happy.png" alt="メサニア" width="44" height="44" />
                  <div>
                    <strong>メサニア</strong>
                    <small>IT用語・CSS図鑑の頁をひらく →</small>
                  </div>
                </button>
              </section>

              <section class="spread-leaf spread-leaf--right">
                <header class="spread-leaf__head">
                  <span class="folio-badge folio-badge--ro">右頁・らぐなろく</span>
                  <span class="folio-seal folio-seal--inline" aria-hidden="true">奥</span>
                </header>
                <p class="spread-leaf__desc">
                  画面上のどこをクリックしても和紙のインクや星の波紋が広がり、ドラッグ・ホイール・ページめくり角で二人の世界をシームレスに行き来できます。
                </p>
                <button
                  type="button"
                  data-reaction-card="about-cd"
                  class="spread-cast-btn spread-cast-btn--ro"
                  @click="selectScene('ro')"
                  @pointerenter="onCardReaction('about-cd')"
                  @focus="onCardReaction('about-cd')"
                >
                  <img src="/chara-icon/sticker-bust-display/cd_normal.png" alt="カーディナル" width="44" height="44" class="is-sticker" />
                  <div>
                    <strong>カーディナル</strong>
                    <small>RO攻略・公開ツールの頁をひらく →</small>
                  </div>
                </button>
              </section>
            </div>

            <div class="folio-spread__live-actor">
              <PortalCharacterActor
                :character="aboutReaction.character"
                :emotion="aboutReaction.emotion"
                :motion="aboutReaction.motion"
                :line="aboutReaction.line"
                :pulse="actorPulses[aboutReaction.character]"
                :reduced-motion="isReducedMotion"
                variant="dialogue"
                @poke="onActorPoke"
              />
            </div>

            <footer class="folio-spread__colophon">
              <NuxtLink to="/about" class="colophon-link colophon-link--tech">ITサイトについて</NuxtLink>
              <NuxtLink to="/ro/about" class="colophon-link colophon-link--ro">ROサイトについて</NuxtLink>
              <NuxtLink to="/privacy" class="colophon-link colophon-link--tech">プライバシー</NuxtLink>
              <a href="https://x.com/mesa2a" target="_blank" rel="noopener noreferrer" class="colophon-link colophon-link--tech">X: @mesa2a</a>
              <a href="https://x.com/kado_mesa" target="_blank" rel="noopener noreferrer" class="colophon-link colophon-link--ro">X: @kado_mesa</a>
            </footer>
          </article>
        </div>
      </Transition>
    </div>

    <!-- 6. 外周 UI：カラーロゴ ＋ 演出モード切替 ＋ 効果音スイッチ ＋ 交代ピル ＋ 栞ドック -->
    <div class="corner corner--tl">
      <button type="button" class="portal-logo-btn" @click="selectScene('portal')" aria-label="めされよ！玄関へ戻る">
        <h1 class="portal-logo-heading">
          <img src="/logo.webp" alt="めされよ！" class="portal-logo-img" width="140" height="32" />
        </h1>
      </button>
      <button
        type="button"
        data-motion-toggle
        class="corner-mode-btn"
        :class="{ 'is-reduced': isReducedMotion }"
        :aria-pressed="isReducedMotion"
        @click="toggleMotionMode"
      >
        {{ isReducedMotion ? '演出: 控えめ' : '演出: フル' }}
      </button>
    </div>

    <div class="corner corner--tr">
      <button
        type="button"
        data-sound-toggle
        class="corner-sound-btn"
        :class="{ 'is-on': isSoundEnabled }"
        :aria-pressed="isSoundEnabled"
        aria-label="効果音のオン・オフを切り替え"
        @click="toggleSound"
      >
        <Volume2 v-if="isSoundEnabled" :size="14" aria-hidden="true" />
        <VolumeX v-else :size="14" aria-hidden="true" />
        <span>{{ isSoundEnabled ? '音 ON' : '音 OFF' }}</span>
      </button>

      <button type="button" data-baton-swap class="baton-pill" @click="swapBaton">
        <img src="/character-icons/mesa_happy.png" alt="" class="baton-pill__face" :class="{ 'is-lead': focus !== 'ro' }" width="26" height="26" />
        <span class="baton-pill__label">
          交代
          <span
            data-baton-glyph
            class="baton-pill__glyph"
            :style="{ transform: `rotate(${batonSpinCount * 180}deg)` }"
            aria-hidden="true"
          >⇄</span>
        </span>
        <img src="/chara-icon/sticker-bust-display/cd_normal.png" alt="" class="baton-pill__face baton-pill__face--ro" :class="{ 'is-lead': focus === 'ro' }" width="26" height="26" />
      </button>
      <div class="corner-direct-links">
        <NuxtLink to="/tech" class="corner-mini-link">ITへ</NuxtLink>
        <NuxtLink to="/ro" class="corner-mini-link corner-mini-link--ro">ROへ</NuxtLink>
      </div>
    </div>

    <!-- 画面下中央：和紙ピル型「栞（しおり）ドック」＋ 連続ページ進行トラック -->
    <nav class="bookmark-dock-wrap" aria-label="めされよ！案内タブ">
      <div ref="dockRef" class="bookmark-dock" :class="{ 'has-slider': dockIndicator.ready }">
        <span
          data-dock-slider
          class="bookmark-dock__slider"
          :class="`is-accent-${activeSceneConfig.accent}`"
          :style="dockSliderStyle"
          aria-hidden="true"
        ></span>
        <ul class="bookmark-dock__list">
          <li
            v-for="scene in PORTAL_SCENES"
            :key="scene.id"
            :class="{ 'is-separated': scene.id === 'about' }"
          >
            <button
              :ref="(el) => setTabRef(scene.id, el)"
              type="button"
              :data-scene-nav="scene.id"
              class="bookmark-tab"
              :class="[`is-accent-${scene.accent}`, { 'is-active': activeScene === scene.id }]"
              @click="selectScene(scene.id)"
            >
              <span class="bookmark-tab__dot" aria-hidden="true"></span>
              <span class="bookmark-tab__text">{{ scene.label }}</span>
              <svg v-if="activeScene === scene.id" viewBox="0 0 60 8" class="bookmark-tab__brush" aria-hidden="true">
                <path d="M 3 5 Q 28 2 57 5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
              </svg>
            </button>
          </li>
        </ul>
        <div class="bookmark-dock__track" aria-hidden="true">
          <span class="bookmark-dock__track-thumb" :style="{ left: `${(currentRatio * 100).toFixed(1)}%` }"></span>
        </div>
      </div>
    </nav>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ArrowRight, Volume2, VolumeX } from 'lucide-vue-next'
import PortalCharacterActor from './PortalCharacterActor.vue'
import { formatToJapaneseDate } from '~/utils/dateFormat'
import { createPortalAudioEngine } from '~/utils/portalAudio'
import {
  getCardHoverReaction,
  getDefaultReaction,
  getPointerFocusReaction,
  getPokeReaction,
  getStageEventReaction,
  resolvePortalCharacterAsset,
  type PortalCharacterId,
  type PortalCharacterReaction,
  type PortalReactionCardId,
  type PortalStageReactionEvent,
} from '~/utils/portalCharacter'
import {
  PORTAL_SCENES,
  WHEEL_COOLDOWN_MS,
  clampSplitRatio,
  computeBookPose,
  computeSlashGeometry,
  getNextBatonScene,
  getPortalScene,
  resolvePortalFocus,
  resolveSceneFromRatio,
  resolveSceneTransition,
  resolveSnapRatio,
  resolveWheelNextScene,
  stepSpring,
  type PortalSceneAccent,
  type PortalSceneId,
  type PortalSceneTransition,
} from '~/utils/portalStage'

export interface PortalArticleSummary {
  path: string
  title: string
  created_at?: string | Date
}

export interface PortalToolLink {
  path: string
  title: string
  description?: string
}

defineProps<{
  latestTechArticles: PortalArticleSummary[]
  latestRoArticles: PortalArticleSummary[]
  publicTools: PortalToolLink[]
}>()

// ユーザー選択に基づき初期からフル演出を ON にし、左上のトグルで控えめ演出へ切替可能にする
const isReducedMotion = ref<boolean>(false)
const isSoundEnabled = ref<boolean>(false)
const audio = createPortalAudioEngine()

const stageRef = ref<HTMLElement | null>(null)
const dockRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const roVideoRef = ref<HTMLVideoElement | null>(null)

const activeScene = ref<PortalSceneId>('portal')
const sceneTransition = ref<PortalSceneTransition>('instant')
const batonSpinCount = ref<number>(0)
const slashEnergy = ref<number>(0)
const hasInteracted = ref<boolean>(false)
const flipAnim = ref<'none' | 'ltr' | 'rtl'>('none')
const flipPulse = ref<number>(0)

// ライブキャラクターリアクション状態
const portalHoverSide = ref<'tech' | 'ro' | null>(null)
const portalActors = ref<{ mesa: PortalCharacterReaction; cd: PortalCharacterReaction }>({
  mesa: getDefaultReaction('portal'),
  cd: {
    character: 'cd',
    emotion: 'normal',
    motion: 'float',
    line: '…ようこそ。星屑の魔導書、いつでも開けますよ。',
  },
})
const techReaction = ref<PortalCharacterReaction>(getDefaultReaction('tech'))
const roReaction = ref<PortalCharacterReaction>(getDefaultReaction('ro'))
const aboutReaction = ref<PortalCharacterReaction>(getDefaultReaction('about'))
const actorPulses = ref<Record<PortalCharacterId, number>>({ mesa: 0, yui: 0, cd: 0 })
const pokeCounters = new Map<PortalCharacterId, { count: number; lastAt: number }>()
let lastFastDragReactAt = 0

const mesaWingIcon = computed(() =>
  resolvePortalCharacterAsset('mesa', portalActors.value.mesa.emotion)
)
const cdWingIcon = computed(() =>
  resolvePortalCharacterAsset('cd', portalActors.value.cd.emotion)
)

function applyCharacterReaction(
  reaction: PortalCharacterReaction,
  options?: { sceneScope?: PortalSceneId; playSound?: boolean; burst?: boolean }
) {
  const scope = options?.sceneScope ?? activeScene.value
  actorPulses.value[reaction.character] += 1

  if (scope === 'portal') {
    if (reaction.character === 'cd') {
      portalActors.value = { ...portalActors.value, cd: reaction }
    } else {
      portalActors.value = { ...portalActors.value, mesa: reaction }
    }
  } else if (scope === 'tech') {
    techReaction.value = reaction
  } else if (scope === 'ro') {
    roReaction.value = reaction
  } else {
    aboutReaction.value = reaction
  }

  if (options?.playSound) {
    audio.playVoiceChime(reaction.character, reaction.emotion)
  }
  if (options?.burst && !isReducedMotion.value) {
    const xNorm = reaction.character === 'cd' ? 0.78 : 0.22
    const accent: PortalSceneAccent = reaction.character === 'cd' ? 'ice' : 'rose'
    spawnBatonBurst(xNorm, accent)
    ensureLoopRunning()
  }
}

function onPortalWingHover(side: 'tech' | 'ro') {
  portalHoverSide.value = side
  setHoverNudge(side === 'tech' ? -0.09 : 0.09)
  applyCharacterReaction(getPointerFocusReaction(side), { sceneScope: 'portal' })
}

function onPortalWingLeave() {
  portalHoverSide.value = null
  setHoverNudge(0)
}

function onCardReaction(cardId: PortalReactionCardId, meta?: { title?: string }) {
  const reaction = getCardHoverReaction(cardId, meta)
  applyCharacterReaction(reaction, { playSound: false })
}

function onActorPoke(character: PortalCharacterId) {
  hasInteracted.value = true
  const now = Date.now()
  const prev = pokeCounters.get(character)
  const nextCount = prev && now - prev.lastAt < 4500 ? prev.count + 1 : 1
  pokeCounters.set(character, { count: nextCount, lastAt: now })
  const reaction = getPokeReaction(character, nextCount)
  applyCharacterReaction(reaction, { playSound: true, burst: true })
}

function applyStageEventReaction(event: PortalStageReactionEvent, playSound = false) {
  const reaction = getStageEventReaction(event)
  applyCharacterReaction(reaction, { playSound })
}

const tabButtonRefs = new Map<PortalSceneId, HTMLElement>()
const dockIndicator = ref<{ left: number; width: number; ready: boolean }>({
  left: 0,
  width: 0,
  ready: false,
})

const targetRatio = ref<number>(0.5)
const currentRatio = ref<number>(0.5)
const hoverNudge = ref<number>(0)
let velocity = 0
let lastWheelAt = -WHEEL_COOLDOWN_MS
const isDragging = ref<boolean>(false)

const pointer = ref({ x: 0.5, y: 0.5, vx: 0, vy: 0, lastX: 0.5, lastY: 0.5 })
const camState = ref({ scale: 1.02, x: 0, y: 0, blur: 0 })

const activeSceneConfig = computed(() => getPortalScene(activeScene.value))
const focus = computed(() => resolvePortalFocus(targetRatio.value))
const geometry = computed(() => computeSlashGeometry(currentRatio.value, 7))
const bookPose = computed(() => computeBookPose(currentRatio.value, activeScene.value))

const boundaryGlowOpacity = computed(() => {
  const r = currentRatio.value
  if (r <= 0.02 || r >= 0.98) return 0
  return Math.min(1, 0.85 + slashEnergy.value * 0.15)
})

const slashGlowBackOpacity = computed(() => {
  const r = currentRatio.value
  if (r <= 0.02 || r >= 0.98) return 0
  const speedBoost = Math.min(0.55, Math.abs(velocity) * 7)
  return Math.min(0.9, 0.18 + slashEnergy.value * 0.58 + speedBoost)
})

const ambientVeilOpacity = computed(() => {
  if (activeScene.value === 'about') return 0.34
  return 0
})

const dockSliderStyle = computed(() => {
  if (!dockIndicator.value.ready) {
    return { opacity: 0 }
  }
  return {
    opacity: 1,
    width: `${dockIndicator.value.width}px`,
    transform: `translate3d(${dockIndicator.value.left}px, 0, 0)`,
  }
})

const closedBookStyle = computed(() => {
  if (isReducedMotion.value) return {}
  const rx = ((0.5 - pointer.value.y) * 9).toFixed(2)
  const ry = ((pointer.value.x - 0.5) * 14 + bookPose.value.spineTiltY * 0.8).toFixed(2)
  return {
    transform: `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg)`,
  }
})

const cameraStyle = computed(() => {
  const cfg = activeSceneConfig.value
  if (isReducedMotion.value) {
    return {
      filter: cfg.blurPx > 0 ? `blur(${Math.min(2, cfg.blurPx)}px)` : 'none',
    }
  }
  return {
    transform: `scale(${camState.value.scale.toFixed(4)}) translate3d(${camState.value.x.toFixed(2)}%, ${camState.value.y.toFixed(2)}%, 0)`,
    filter: camState.value.blur > 0.08 ? `blur(${camState.value.blur.toFixed(2)}px)` : 'none',
  }
})

function setTabRef(id: PortalSceneId, el: unknown) {
  if (el instanceof HTMLElement) {
    tabButtonRefs.set(id, el)
  } else {
    tabButtonRefs.delete(id)
  }
}

function updateDockIndicator() {
  const btn = tabButtonRefs.get(activeScene.value)
  const dockEl = dockRef.value
  if (!btn || !dockEl) return
  const btnRect = btn.getBoundingClientRect()
  const dockRect = dockEl.getBoundingClientRect()
  if (btnRect.width > 0 && dockRect.width > 0) {
    dockIndicator.value = {
      left: btnRect.left - dockRect.left + dockEl.scrollLeft,
      width: btnRect.width,
      ready: true,
    }
  } else if (btn.offsetWidth > 0) {
    dockIndicator.value = {
      left: btn.offsetLeft,
      width: btn.offsetWidth,
      ready: true,
    }
  }
}

function setHoverNudge(nudge: number) {
  if (activeScene.value !== 'portal' || isDragging.value || isReducedMotion.value) return
  hoverNudge.value = nudge
  ensureLoopRunning()
}

function triggerBookFlip(transition: PortalSceneTransition) {
  if (isReducedMotion.value || transition === 'instant') return
  flipAnim.value = transition === 'from-left' ? 'ltr' : 'rtl'
  flipPulse.value += 1
}

function toggleMotionMode() {
  isReducedMotion.value = !isReducedMotion.value
  if (!isReducedMotion.value) {
    roVideoRef.value?.play?.()?.catch?.(() => {})
    ensureLoopRunning()
  } else {
    hoverNudge.value = 0
    slashEnergy.value = 0
    flipAnim.value = 'none'
    trailPoints.length = 0
    roVideoRef.value?.pause?.()
    drawCanvasFrame()
  }
}

function toggleSound() {
  isSoundEnabled.value = audio.toggle()
  applyStageEventReaction(
    { type: 'sound-toggle', enabled: isSoundEnabled.value, scene: activeScene.value },
    isSoundEnabled.value
  )
  if (isSoundEnabled.value) {
    audio.playRipple(focus.value === 'ro' ? 'ro' : 'tech')
  }
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rot: number
  vRot: number
  label: string
  isAccent: boolean
}

interface BurstDot {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
  size: number
}

interface TrailPoint {
  x: number
  y: number
  age: number
}

interface StageRipple {
  x: number
  y: number
  progress: number
  side: 'tech' | 'ro'
}

const techWords = ['API', 'DNS', 'CSS', 'TLS']
const particles: Particle[] = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 0.137) % 1,
  y: (i * 0.293) % 1,
  vx: ((i % 5) - 2) * 0.00018,
  vy: 0.00042 + (i % 4) * 0.00014,
  size: 4.5 + (i % 4) * 1.3,
  rot: (i * 0.7) % (Math.PI * 2),
  vRot: ((i % 3) - 1) * 0.018,
  label: techWords[i % techWords.length] ?? 'API',
  isAccent: i % 4 === 0,
}))
const bursts: BurstDot[] = []
const trailPoints: TrailPoint[] = []
const ripples: StageRipple[] = []

let rafId: number | null = null

const paletteByAccent: Record<PortalSceneAccent, readonly [string, string, string]> = {
  rose: ['#e11d48', '#fb7185', '#ffd451'],
  honey: ['#f59e0b', '#ffd451', '#fb7185'],
  ice: ['#0284c7', '#38bdf8', '#ffd451'],
}

function spawnBatonBurst(xNorm: number, accent: PortalSceneAccent = 'rose') {
  if (isReducedMotion.value) return
  const palette = paletteByAccent[accent]
  for (let i = 0; i < 20; i++) {
    const angle = (Math.PI * 2 * i) / 20
    const speed = 0.0022 + (i % 3) * 0.0014
    bursts.push({
      x: xNorm,
      y: 0.5,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      color: palette[i % 3] ?? '#ffd451',
      size: 2.8 + (i % 3) * 1.2,
    })
  }
}

function spawnSlashTrail(count = 2) {
  if (isReducedMotion.value || bursts.length > 76) return
  const geo = geometry.value
  const colors = ['#fb7185', '#ffd451', '#38bdf8']
  for (let i = 0; i < count; i++) {
    const yNorm = 0.08 + Math.random() * 0.84
    const xNorm = (geo.topX + (geo.bottomX - geo.topX) * yNorm) / 100
    if (xNorm <= 0.01 || xNorm >= 0.99) continue
    bursts.push({
      x: xNorm,
      y: yNorm,
      vx: (Math.random() - 0.5) * 0.0034,
      vy: (Math.random() - 0.5) * 0.0024,
      life: 0.9,
      color: colors[Math.floor(Math.random() * colors.length)] ?? '#ffd451',
      size: 2.2 + Math.random() * 2.2,
    })
  }
}

function spawnClickRipple(xNorm: number, yNorm: number) {
  const geo = geometry.value
  const boundaryNorm = (geo.topX + (geo.bottomX - geo.topX) * yNorm) / 100
  const side: 'tech' | 'ro' = xNorm >= boundaryNorm ? 'ro' : 'tech'
  audio.playRipple(side)
  applyStageEventReaction({ type: 'ripple', side })
  if (isReducedMotion.value) return

  ripples.push({ x: xNorm, y: yNorm, progress: 0, side })

  for (const p of particles) {
    const dx = p.x - xNorm
    const dy = p.y - yNorm
    const dist = Math.hypot(dx, dy)
    if (dist < 0.25 && dist > 0.005) {
      const push = (0.25 - dist) * 0.025
      p.vx += (dx / dist) * push
      p.vy += (dy / dist) * push
    }
  }
  ensureLoopRunning()
}

function applyRatio(next: number, emitBurst: boolean, accent: PortalSceneAccent = activeSceneConfig.value.accent) {
  const clamped = clampSplitRatio(next)
  const diff = Math.abs(targetRatio.value - clamped)
  targetRatio.value = clamped
  hoverNudge.value = 0
  if (!isReducedMotion.value && emitBurst && (diff > 0.05 || slashEnergy.value > 0.5)) {
    spawnBatonBurst(geometry.value.midX / 100, accent)
  }
  ensureLoopRunning()
}

function syncSceneFromRatio(ratio: number) {
  const nextScene = resolveSceneFromRatio(ratio)
  if (nextScene === activeScene.value) return
  const prev = activeScene.value
  const nextTransition = resolveSceneTransition(prev, nextScene, isReducedMotion.value)
  sceneTransition.value = nextTransition
  activeScene.value = nextScene
  hasInteracted.value = true
  audio.playPageFlip(nextScene)
  triggerBookFlip(nextTransition)
  if (!isReducedMotion.value) {
    slashEnergy.value = 1
    const cfg = getPortalScene(nextScene)
    spawnBatonBurst(geometry.value.midX / 100, cfg.accent)
  }
  ensureLoopRunning()
}

function selectScene(id: PortalSceneId) {
  const prev = activeScene.value
  const cfg = getPortalScene(id)
  const nextTransition = resolveSceneTransition(prev, cfg.id, isReducedMotion.value)
  sceneTransition.value = nextTransition
  activeScene.value = cfg.id
  hasInteracted.value = true
  const changed = prev !== cfg.id
  if (changed) {
    audio.playPageFlip(cfg.id)
    triggerBookFlip(nextTransition)
    if (!isReducedMotion.value) {
      slashEnergy.value = 1
    }
  }
  applyRatio(cfg.ratio, changed, cfg.accent)
}

function swapBaton() {
  batonSpinCount.value += 1
  const nextScene = getNextBatonScene(focus.value)
  selectScene(nextScene)
  if (nextScene === 'tech' || nextScene === 'ro') {
    applyStageEventReaction({ type: 'baton-swap', nextScene }, true)
  }
}

function onPointerMove(event: PointerEvent) {
  const el = stageRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return

  const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
  const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
  pointer.value = {
    x: nx,
    y: ny,
    vx: Math.max(-0.04, Math.min(0.04, nx - pointer.value.lastX)),
    vy: Math.max(-0.04, Math.min(0.04, ny - pointer.value.lastY)),
    lastX: nx,
    lastY: ny,
  }

  if (!isReducedMotion.value) {
    trailPoints.push({ x: nx, y: ny, age: 1 })
    if (trailPoints.length > 22) {
      trailPoints.shift()
    }
  }

  if (isDragging.value) {
    const draggedRatio = clampSplitRatio(1 - nx)
    targetRatio.value = draggedRatio
    currentRatio.value = draggedRatio
    velocity = 0
    hoverNudge.value = 0
    syncSceneFromRatio(draggedRatio)
    if (!isReducedMotion.value) {
      slashEnergy.value = Math.max(slashEnergy.value, 0.72)
      spawnSlashTrail(3)
    }
    const now = Date.now()
    if (Math.abs(pointer.value.vx) > 0.025 && now - lastFastDragReactAt > 900) {
      lastFastDragReactAt = now
      applyStageEventReaction({
        type: 'fast-drag',
        side: draggedRatio >= 0.5 ? 'ro' : 'tech',
      })
    }
  } else if (activeScene.value === 'portal' && !portalHoverSide.value) {
    // 玄関でカーソルが左右へ寄ると、近づいた側のキャラをそっと強調する
    if (nx < 0.36) portalHoverSide.value = 'tech'
    else if (nx > 0.64) portalHoverSide.value = 'ro'
  }
}

function onPointerLeave() {
  pointer.value = { ...pointer.value, x: 0.5, y: 0.5, vx: 0, vy: 0 }
  portalHoverSide.value = null
}

function onStageClick(event: MouseEvent) {
  const target = event.target instanceof Element ? event.target : null
  if (target?.closest('button, a, [role="slider"]')) return
  const el = stageRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return
  const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
  const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
  hasInteracted.value = true
  spawnClickRipple(nx, ny)
}

function onCardPointerMove(event: PointerEvent) {
  if (isReducedMotion.value) return
  if (!(event.currentTarget instanceof HTMLElement)) return
  const rect = event.currentTarget.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return
  const x = ((event.clientX - rect.left) / rect.width) * 100
  const y = ((event.clientY - rect.top) / rect.height) * 100
  event.currentTarget.style.setProperty('--card-mx', `${x.toFixed(1)}%`)
  event.currentTarget.style.setProperty('--card-my', `${y.toFixed(1)}%`)
}

function onCardPointerLeave(event: PointerEvent) {
  if (!(event.currentTarget instanceof HTMLElement)) return
  event.currentTarget.style.removeProperty('--card-mx')
  event.currentTarget.style.removeProperty('--card-my')
}

function onHandlePointerDown(event: PointerEvent) {
  isDragging.value = true
  hasInteracted.value = true
  audio.playTick()
  const target = event.currentTarget as HTMLElement | null
  if (target && typeof target.setPointerCapture === 'function') {
    try {
      target.setPointerCapture(event.pointerId)
    } catch {
      // jsdom 等未実装環境では無視
    }
  }
}

function onGlobalPointerUp() {
  if (!isDragging.value) return
  isDragging.value = false
  const snapped = resolveSnapRatio(currentRatio.value)
  syncSceneFromRatio(snapped)
  applyRatio(snapped, false)
}

function onHandleKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    const next = clampSplitRatio(targetRatio.value - 0.18)
    audio.playTick()
    syncSceneFromRatio(next)
    applyRatio(next, false)
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    const next = clampSplitRatio(targetRatio.value + 0.18)
    audio.playTick()
    syncSceneFromRatio(next)
    applyRatio(next, false)
  }
}

function canScrollInsideBook(target: EventTarget | null, deltaY: number): boolean {
  if (!(target instanceof Element)) return false
  const scrollable = target.closest('.folio-content, .folio-spread')
  if (!(scrollable instanceof HTMLElement)) return false
  if (scrollable.scrollHeight <= scrollable.clientHeight + 2) return false
  if (deltaY > 0 && scrollable.scrollTop + scrollable.clientHeight < scrollable.scrollHeight - 2) return true
  if (deltaY < 0 && scrollable.scrollTop > 2) return true
  return false
}

function onStageWheel(event: WheelEvent) {
  const rawDelta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
  if (Math.abs(rawDelta) < 12) return
  if (Math.abs(event.deltaY) >= Math.abs(event.deltaX) && canScrollInsideBook(event.target, event.deltaY)) {
    return
  }

  event.preventDefault()
  const now = Date.now()
  if (now - lastWheelAt < WHEEL_COOLDOWN_MS) return

  const nextScene = resolveWheelNextScene(activeScene.value, rawDelta)
  if (nextScene !== activeScene.value) {
    lastWheelAt = now
    selectScene(nextScene)
  }
}

function onGlobalKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
  const index = ['1', '2', '3', '4'].indexOf(event.key)
  if (index >= 0 && PORTAL_SCENES[index]) {
    selectScene(PORTAL_SCENES[index]!.id)
  }
}

function drawFourPointStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.35
    const angle = (Math.PI * i) / 4
    const x = Math.cos(angle) * rad
    const y = Math.sin(angle) * rad
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
}

function drawCanvasFrame() {
  const canvas = canvasRef.value
  const stage = stageRef.value
  if (!canvas || !stage) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const rect = stage.getBoundingClientRect()
  const w = Math.max(1, Math.floor(rect.width))
  const h = Math.max(1, Math.floor(rect.height))
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  ctx.clearRect(0, 0, w, h)

  if (isReducedMotion.value) return

  const geo = geometry.value
  pointer.value.vx *= 0.9
  pointer.value.vy *= 0.9

  // 1. 浮遊パーティクル（IT側: 花びら＆用語タグ / RO側: 星結晶）
  for (const p of particles) {
    const dx = p.x - pointer.value.x
    const dy = p.y - pointer.value.y
    const dist = Math.hypot(dx, dy)
    if (dist < 0.18) {
      p.vx += pointer.value.vx * 0.05 + (dx / Math.max(0.02, dist)) * 0.00018
      p.vy += pointer.value.vy * 0.04
    }
    p.vx = p.vx * 0.98 + Math.sin(p.y * 9 + p.rot) * 0.00003
    p.vy = p.vy * 0.98 + 0.000018
    p.x += p.vx
    p.y += p.vy
    p.rot += p.vRot
    if (p.y > 1.04) {
      p.y = -0.04
      p.x = (p.x + 0.37) % 1
    }
    if (p.x < -0.04) p.x = 1.04
    if (p.x > 1.04) p.x = -0.04

    const boundaryNorm = (geo.topX + (geo.bottomX - geo.topX) * p.y) / 100
    const isInRo = p.x >= boundaryNorm

    ctx.save()
    ctx.translate(p.x * w, p.y * h)
    ctx.rotate(p.rot)
    if (isInRo) {
      ctx.fillStyle = p.isAccent ? 'rgba(255, 212, 81, 0.78)' : 'rgba(56, 189, 248, 0.52)'
      ctx.beginPath()
      ctx.moveTo(0, -p.size * 0.72)
      ctx.lineTo(p.size * 0.48, 0)
      ctx.lineTo(0, p.size * 0.72)
      ctx.lineTo(-p.size * 0.48, 0)
      ctx.closePath()
      ctx.fill()
    } else if (p.isAccent) {
      ctx.font = '700 10px "M PLUS Rounded 1c", sans-serif'
      ctx.fillStyle = 'rgba(225, 29, 72, 0.36)'
      ctx.fillText(p.label, 0, 0)
    } else {
      ctx.fillStyle = 'rgba(251, 113, 133, 0.4)'
      ctx.beginPath()
      ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  // 2. カーソル追従の二世界リボン軌跡（左: 朱インク筆致 / 右: 氷青星屑トレイル）
  for (let i = trailPoints.length - 1; i >= 0; i--) {
    const pt = trailPoints[i]
    if (!pt) continue
    pt.age -= 0.04
    if (pt.age <= 0) {
      trailPoints.splice(i, 1)
    }
  }

  if (trailPoints.length > 1) {
    ctx.lineCap = 'round'
    for (let i = 1; i < trailPoints.length; i++) {
      const p0 = trailPoints[i - 1]!
      const p1 = trailPoints[i]!
      const boundaryNorm = (geo.topX + (geo.bottomX - geo.topX) * p1.y) / 100
      const inRo = p1.x >= boundaryNorm

      ctx.strokeStyle = inRo
        ? `rgba(56, 189, 248, ${(p1.age * 0.45).toFixed(3)})`
        : `rgba(225, 29, 72, ${(p1.age * 0.36).toFixed(3)})`
      ctx.lineWidth = Math.max(1.2, p1.age * 6.5)
      ctx.beginPath()
      ctx.moveTo(p0.x * w, p0.y * h)
      ctx.lineTo(p1.x * w, p1.y * h)
      ctx.stroke()

      if (inRo && i % 4 === 0 && p1.age > 0.35) {
        ctx.save()
        ctx.translate(p1.x * w, p1.y * h)
        ctx.fillStyle = `rgba(255, 212, 81, ${(p1.age * 0.8).toFixed(3)})`
        drawFourPointStar(ctx, 4.5 * p1.age)
        ctx.fill()
        ctx.restore()
      }
    }
  }

  // 3. クリック／タップ波紋（IT: 二重水彩リング / RO: 回転星魔法陣）
  for (let i = ripples.length - 1; i >= 0; i--) {
    const rp = ripples[i]
    if (!rp) continue
    rp.progress += 0.025
    if (rp.progress >= 1) {
      ripples.splice(i, 1)
      continue
    }
    const alpha = 1 - rp.progress
    const radius = 14 + rp.progress * 110
    ctx.save()
    ctx.translate(rp.x * w, rp.y * h)
    if (rp.side === 'tech') {
      ctx.strokeStyle = `rgba(225, 29, 72, ${(alpha * 0.45).toFixed(3)})`
      ctx.lineWidth = 2.2 * alpha
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, Math.PI * 2)
      ctx.stroke()

      ctx.strokeStyle = `rgba(251, 113, 133, ${(alpha * 0.35).toFixed(3)})`
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.arc(0, 0, radius * 0.65, 0, Math.PI * 2)
      ctx.stroke()
    } else {
      ctx.rotate(rp.progress * 1.4)
      ctx.strokeStyle = `rgba(56, 189, 248, ${(alpha * 0.5).toFixed(3)})`
      ctx.lineWidth = 1.8 * alpha
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, Math.PI * 2)
      ctx.stroke()

      ctx.strokeStyle = `rgba(255, 212, 81, ${(alpha * 0.65).toFixed(3)})`
      ctx.lineWidth = 1.4
      const sideLen = radius * 0.72
      ctx.strokeRect(-sideLen, -sideLen, sideLen * 2, sideLen * 2)
      ctx.rotate(Math.PI / 4)
      ctx.strokeRect(-sideLen, -sideLen, sideLen * 2, sideLen * 2)
    }
    ctx.restore()
  }

  // 4. バトン・境界バースト粒子
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i]
    if (!b) continue
    b.x += b.vx
    b.y += b.vy
    b.life -= 0.03
    if (b.life <= 0) {
      bursts.splice(i, 1)
      continue
    }
    ctx.globalAlpha = b.life
    ctx.fillStyle = b.color
    ctx.beginPath()
    ctx.arc(b.x * w, b.y * h, b.size, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
  }
}

function tick() {
  rafId = null
  if (typeof document !== 'undefined' && document.hidden) return

  const reduced = isReducedMotion.value
  let springSettled = true

  if (!isDragging.value) {
    const effectiveTarget = clampSplitRatio(targetRatio.value + (reduced ? 0 : hoverNudge.value))
    const step = stepSpring(
      currentRatio.value,
      effectiveTarget,
      velocity,
      reduced ? 0.16 : 0.14,
      reduced ? 0.82 : 0.74
    )
    currentRatio.value = step.value
    velocity = step.velocity
    springSettled = step.settled
    if (!reduced && Math.abs(velocity) > 0.004) {
      spawnSlashTrail(2)
    }
  }

  if (!reduced) {
    if (slashEnergy.value > 0) {
      slashEnergy.value = slashEnergy.value < 0.01 ? 0 : slashEnergy.value * 0.9
    }

    const cfg = activeSceneConfig.value
    const px = (pointer.value.x - 0.5) * -1.8
    const py = (pointer.value.y - 0.5) * -1.3
    const dragCamX = isDragging.value ? (currentRatio.value - 0.5) * 4.4 : cfg.cameraX
    const dragScale = isDragging.value ? 1.02 + Math.abs(currentRatio.value - 0.5) * 0.08 : cfg.cameraScale
    const lerp = 0.14
    camState.value = {
      scale: camState.value.scale + (dragScale - camState.value.scale) * lerp,
      x: camState.value.x + ((dragCamX + px) - camState.value.x) * lerp,
      y: camState.value.y + ((cfg.cameraY + py) - camState.value.y) * lerp,
      blur: camState.value.blur + (cfg.blurPx - camState.value.blur) * lerp,
    }
  } else {
    slashEnergy.value = 0
  }

  drawCanvasFrame()

  const keepGoing = !reduced || !springSettled
  if (keepGoing && typeof requestAnimationFrame === 'function') {
    rafId = requestAnimationFrame(tick)
  }
}

function ensureLoopRunning() {
  if (rafId !== null || typeof requestAnimationFrame !== 'function') return
  rafId = requestAnimationFrame(tick)
}

function handleVisibilityChange() {
  if (typeof document === 'undefined') return
  if (document.hidden) {
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  } else if (!isReducedMotion.value) {
    ensureLoopRunning()
  }
}

watch(activeScene, () => {
  nextTick(updateDockIndicator)
})

onMounted(() => {
  window.addEventListener('pointerup', onGlobalPointerUp)
  window.addEventListener('keydown', onGlobalKeydown)
  window.addEventListener('resize', updateDockIndicator)
  document.addEventListener('visibilitychange', handleVisibilityChange)
  nextTick(updateDockIndicator)

  const nuxtApp = typeof useNuxtApp === 'function' ? (useNuxtApp() as { $gsap?: any }) : null
  if (!isReducedMotion.value && nuxtApp?.$gsap && stageRef.value) {
    try {
      const chrome = stageRef.value.querySelectorAll('.corner, .bookmark-dock-wrap, .grimoire-pedestal')
      if (chrome.length > 0 && typeof nuxtApp.$gsap.fromTo === 'function') {
        nuxtApp.$gsap.fromTo(
          chrome,
          { opacity: 0.25, y: 14 },
          { opacity: 1, y: 0, duration: 0.65, stagger: 0.07, ease: 'power2.out', clearProps: 'transform,opacity' }
        )
      }
    } catch {
      // テスト環境等で失敗しても続行
    }
  }

  if (!isReducedMotion.value) {
    ensureLoopRunning()
  }
})

onBeforeUnmount(() => {
  audio.dispose()
  if (rafId !== null && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  if (typeof window !== 'undefined') {
    window.removeEventListener('pointerup', onGlobalPointerUp)
    window.removeEventListener('keydown', onGlobalKeydown)
    window.removeEventListener('resize', updateDockIndicator)
  }
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }
})
</script>

<style scoped lang="scss">
.washi-hub {
  position: relative;
  height: 100dvh;
  min-height: 540px;
  width: 100%;
  overflow: hidden;
  background: #fffaf7;
  isolation: isolate;
  color: #2b2528;
  font-family: 'M PLUS Rounded 1c', 'Noto Sans JP', sans-serif;
  --scene-enter-x: 0px;
  --scene-leave-x: 0px;
  --scene-enter-y: 36px;
  --scene-leave-y: -24px;
  --scene-enter-ry: 0deg;
  --scene-leave-ry: 0deg;
  --scene-enter-scale: 0.92;
  --scene-leave-scale: 0.95;
  --scene-blur: 8px;

  &[data-transition='from-right'] {
    --scene-enter-x: 110px;
    --scene-leave-x: -76px;
    --scene-enter-y: 14px;
    --scene-leave-y: -8px;
    --scene-enter-ry: -7deg;
    --scene-leave-ry: 5deg;
  }

  &[data-transition='from-left'] {
    --scene-enter-x: -110px;
    --scene-leave-x: 76px;
    --scene-enter-y: 14px;
    --scene-leave-y: -8px;
    --scene-enter-ry: 7deg;
    --scene-leave-ry: -5deg;
  }

  &[data-transition='bloom'] {
    --scene-enter-x: 0px;
    --scene-leave-x: 0px;
    --scene-enter-y: 44px;
    --scene-leave-y: -28px;
  }

  &[data-reduced-motion='true'] {
    --scene-enter-y: 16px;
    --scene-leave-y: -12px;
    --scene-enter-ry: 0deg;
    --scene-leave-ry: 0deg;
    --scene-enter-scale: 0.97;
    --scene-leave-scale: 0.98;
    --scene-blur: 0px;

    &[data-transition='from-right'] {
      --scene-enter-x: 36px;
      --scene-leave-x: -26px;
    }

    &[data-transition='from-left'] {
      --scene-enter-x: -36px;
      --scene-leave-x: 26px;
    }
  }
}

.hub-camera {
  position: absolute;
  inset: -4%;
  will-change: transform, filter;
}

.world-layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.world-layer--tech {
  z-index: 1;
  background: #fffaf7;
}

.world-layer--ro {
  z-index: 2;
  background: #f5fbff;
}

.world-visual {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;

  &--tech {
    object-position: 18% center;
    transform-origin: 25% 50%;
  }
  &--ro { object-position: 82% center; }
}

.washi-hub[data-reduced-motion='false'] .world-visual--tech {
  animation: techAmbientBreath 12s ease-in-out infinite;
}

@keyframes techAmbientBreath {
  0%, 100% { transform: scale(1) translate3d(0, 0, 0); }
  50% { transform: scale(1.018) translate3d(0, -4px, 0); }
}

.world-sayagata {
  position: absolute;
  inset: 0;
  opacity: 0.08;
  background-image: url('/sayagata.svg');
  background-size: 320px;
  mix-blend-mode: multiply;
}

.world-wash {
  position: absolute;
  inset: 0;

  &--tech {
    background: linear-gradient(
      90deg,
      rgba(255, 250, 247, 0.04) 0%,
      rgba(255, 241, 242, 0.32) 45%,
      rgba(255, 250, 247, 0.78) 100%
    );
  }

  &--ro {
    background: linear-gradient(
      90deg,
      rgba(245, 251, 255, 0.82) 0%,
      rgba(224, 242, 254, 0.35) 52%,
      rgba(245, 251, 255, 0.05) 100%
    );
  }
}

.world-halo-ring {
  position: absolute;
  right: -6rem;
  top: -6rem;
  width: clamp(250px, 32vw, 440px);
  height: clamp(250px, 32vw, 440px);
  color: rgba(56, 189, 248, 0.32);
  pointer-events: none;
  animation: haloSpin 36s linear infinite;

  &__gold {
    stroke: rgba(255, 212, 81, 0.48);
  }
}

@keyframes haloSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.world-watermark {
  position: absolute;
  font-size: clamp(3.2rem, 10vw, 8.2rem);
  font-weight: 900;
  letter-spacing: 0.08em;
  line-height: 1;
  pointer-events: none;
  user-select: none;
  opacity: 0.075;
  transition: opacity 0.6s ease, transform 0.75s cubic-bezier(0.16, 1, 0.3, 1);

  &--tech { left: 4%; bottom: 18%; color: #e11d48; }
  &--ro { right: 4%; bottom: 18%; color: #0284c7; }

  &.is-emphasized {
    opacity: 0.14;
    transform: translate3d(0, -10px, 0) scale(1.04);
  }

  &.is-receded {
    opacity: 0.025;
    transform: translate3d(0, 8px, 0) scale(0.96);
  }
}

.world-ambient-veil {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background: radial-gradient(circle at 50% 45%, rgba(255, 250, 247, 0.76), rgba(255, 241, 242, 0.52));
  transition: opacity 0.55s ease;
}

.washi-frame {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  box-shadow: inset 0 0 68px rgba(255, 250, 247, 0.55);
}

.washi-corner {
  position: absolute;
  width: 22px;
  height: 22px;
  border-color: rgba(225, 29, 72, 0.28);

  &--tl { top: 0.75rem; left: 0.75rem; border-top: 2px solid; border-left: 2px solid; border-top-left-radius: 6px; }
  &--tr { top: 0.75rem; right: 0.75rem; border-top: 2px solid; border-right: 2px solid; border-top-right-radius: 6px; border-color: rgba(2, 132, 199, 0.28); }
  &--bl { bottom: 0.75rem; left: 0.75rem; border-bottom: 2px solid; border-left: 2px solid; border-bottom-left-radius: 6px; }
  &--br { bottom: 0.75rem; right: 0.75rem; border-bottom: 2px solid; border-right: 2px solid; border-bottom-right-radius: 6px; border-color: rgba(2, 132, 199, 0.28); }
}

.hub-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 4;
  pointer-events: none;
}

.hub-slash-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 5;
  pointer-events: none;
}

.hub-baton-handle {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 12;
  width: 2.7rem;
  height: 2.7rem;
  border-radius: 9999px;
  border: 2px solid rgba(255, 255, 255, 0.96);
  background: linear-gradient(135deg, #e11d48, #f59e0b 50%, #0284c7);
  color: #fff;
  font-weight: 900;
  font-size: 0.95rem;
  display: grid;
  place-items: center;
  box-shadow: 0 10px 26px rgba(43, 37, 40, 0.24);
  cursor: ew-resize;
  touch-action: none;
  transition: top 0.42s cubic-bezier(0.22, 1, 0.36, 1), transform 0.24s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease, box-shadow 0.24s ease;

  &.is-avoiding-spread {
    top: 4.6rem;
  }

  &.is-portal::after {
    content: '';
    position: absolute;
    inset: -6px;
    border-radius: 9999px;
    border: 2px solid rgba(255, 212, 81, 0.65);
    animation: batonPulseRing 2.4s cubic-bezier(0.16, 1, 0.3, 1) infinite;
    pointer-events: none;
  }

  &:hover {
    transform: translate(-50%, -50%) scale(1.12);
  }

  &.is-dragging {
    transform: translate(-50%, -50%) scale(1.22);
    box-shadow:
      0 0 0 10px rgba(255, 212, 81, 0.32),
      0 16px 36px rgba(43, 37, 40, 0.32);
  }

  &:focus-visible {
    outline: 3px solid #ffd451;
    outline-offset: 3px;
  }
}

.baton-hint {
  position: absolute;
  top: calc(100% + 10px);
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  padding: 0.24rem 0.65rem;
  border-radius: 9999px;
  background: rgba(255, 250, 247, 0.94);
  border: 1px solid rgba(225, 29, 72, 0.22);
  color: #4a3f45;
  font-size: 0.68rem;
  font-weight: 800;
  box-shadow: 0 6px 16px rgba(43, 37, 40, 0.12);
  pointer-events: none;
  animation: batonHintFloat 2.4s ease-in-out infinite;
}

@keyframes batonPulseRing {
  0% { transform: scale(0.92); opacity: 0.85; }
  100% { transform: scale(1.55); opacity: 0; }
}

@keyframes batonHintFloat {
  0%, 100% { transform: translateX(-50%) translateY(0); }
  50% { transform: translateX(-50%) translateY(-4px); }
}

/* ===== 3D 二世界の書 ステージ ===== */
.grimoire-stage {
  position: absolute;
  inset: 0;
  z-index: 9;
  perspective: 1400px;
  pointer-events: none;
}

.grimoire-flip-leaf {
  position: absolute;
  left: 50%;
  top: 15%;
  bottom: 18%;
  width: min(36vw, 420px);
  margin-left: -2px;
  border-radius: 4px 16px 16px 4px;
  background: linear-gradient(90deg, rgba(225, 29, 72, 0.12) 0%, rgba(255, 252, 246, 0.92) 22%, rgba(255, 249, 238, 0.95) 88%, rgba(217, 119, 6, 0.22) 100%);
  border: 1.5px solid rgba(217, 119, 6, 0.42);
  box-shadow: 0 24px 48px rgba(43, 37, 40, 0.2);
  transform-origin: left center;
  z-index: 14;
  pointer-events: none;

  &.is-rtl {
    animation: flipPageRtl 0.56s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }

  &.is-ltr {
    animation: flipPageLtr 0.56s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
}

@keyframes flipPageRtl {
  0% { opacity: 0; transform: rotateY(0deg) scale(0.96); }
  25% { opacity: 0.92; }
  100% { opacity: 0; transform: rotateY(-172deg) scale(0.98); }
}

@keyframes flipPageLtr {
  0% { opacity: 0; transform: rotateY(-172deg) scale(0.96); }
  25% { opacity: 0.92; }
  100% { opacity: 0; transform: rotateY(0deg) scale(0.98); }
}

.scene-layer {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4.5rem clamp(1rem, 4vw, 3.2rem) 5.8rem;
  pointer-events: none;

  &--portal {
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    gap: clamp(0.65rem, 1.8vh, 1.15rem);
    padding-bottom: 5.5rem;
  }
}

.portal-cast-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  width: min(100%, 66rem);
  pointer-events: none;
}

.folio-spread__live-actor {
  margin-top: 0.85rem;
}

@media (max-width: 768px) {
  .portal-cast-row {
    justify-content: center;
    gap: 0.6rem;
  }
}

.portal-scene-enter-active {
  transition:
    opacity 0.54s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.58s cubic-bezier(0.16, 1, 0.3, 1),
    filter 0.52s ease;
}

.portal-scene-leave-active {
  transition:
    opacity 0.36s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.38s cubic-bezier(0.4, 0, 0.2, 1),
    filter 0.36s ease;
}

.portal-scene-enter-from {
  opacity: 0;
  transform: translate3d(var(--scene-enter-x), var(--scene-enter-y), 0) scale(var(--scene-enter-scale)) rotateY(var(--scene-enter-ry));
  filter: blur(var(--scene-blur));
}

.portal-scene-leave-to {
  opacity: 0;
  transform: translate3d(var(--scene-leave-x), var(--scene-leave-y), 0) scale(var(--scene-leave-scale)) rotateY(var(--scene-leave-ry));
  filter: blur(var(--scene-blur));
}

.washi-hub[data-transition='instant'] .portal-scene-enter-active,
.washi-hub[data-transition='instant'] .portal-scene-leave-active {
  transition: none;
}

@keyframes hudChildReveal {
  from { opacity: 0; transform: translate3d(0, 22px, 0) scale(0.98); }
  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}

@keyframes avatarPop {
  from { opacity: 0; transform: scale(0.65) rotate(-8deg); }
  to { opacity: 1; transform: scale(1) rotate(0deg); }
}

@keyframes tomeFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

/* ===== 玄関: 3D 閉本＋左右しおり翼 ===== */
.grimoire-pedestal {
  pointer-events: auto;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: clamp(0.65rem, 2.2vw, 1.5rem);
  width: min(100%, 62rem);
  transform-style: preserve-3d;
  transition: transform 0.18s ease-out;
}

.grimoire-tome {
  position: relative;
  width: 172px;
  height: 206px;
  flex-shrink: 0;
  display: flex;
  transform-style: preserve-3d;
  filter: drop-shadow(0 24px 32px rgba(43, 37, 40, 0.25));
  animation: tomeFloat 4.2s ease-in-out infinite;

  &__spine {
    width: 18px;
    height: 100%;
    border-radius: 6px 0 0 6px;
    background: linear-gradient(90deg, #881337 0%, #be123c 65%, #e11d48 100%);
    display: flex;
    flex-direction: column;
    justify-content: space-evenly;
    align-items: center;
    padding: 16px 0;
  }

  &__stitch {
    display: block;
    width: 10px;
    height: 2.5px;
    background: #fff7ed;
    border-radius: 2px;
  }

  &__cover {
    position: relative;
    flex: 1;
    border-radius: 0 12px 12px 0;
    background: linear-gradient(155deg, #fffdf9 0%, #fff1f2 48%, #e0f2fe 100%);
    border: 2px solid rgba(217, 119, 6, 0.45);
    border-left: 0;
    padding: 1rem 0.7rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
  }

  &__frame {
    position: absolute;
    inset: 7px;
    border-radius: 8px;
    border: 1px solid rgba(217, 119, 6, 0.38);
    pointer-events: none;
  }

  &__logo {
    width: 112px;
    height: auto;
    position: relative;
    z-index: 1;
  }

  &__seals {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    position: relative;
    z-index: 1;
  }

  &__caption {
    font-size: 0.7rem;
    font-weight: 900;
    letter-spacing: 0.14em;
    color: #5c4f55;
    position: relative;
    z-index: 1;
  }

  &__pages {
    position: absolute;
    right: -5px;
    top: 6px;
    bottom: 6px;
    width: 7px;
    border-radius: 0 4px 4px 0;
    background: repeating-linear-gradient(180deg, #fffaf0 0 2px, #e7d8c5 2px 4px);
    border: 1px solid rgba(180, 140, 90, 0.45);
  }
}

.tome-seal {
  width: 28px;
  height: 28px;
  border-radius: 7px;
  display: grid;
  place-items: center;
  font-size: 0.8rem;
  font-weight: 900;
  color: #fff;

  &--tech {
    background: #e11d48;
    box-shadow: 0 4px 10px rgba(225, 29, 72, 0.35);
    transform: rotate(-4deg);
  }

  &--ro {
    background: #0284c7;
    border-radius: 9999px;
    box-shadow: 0 4px 10px rgba(2, 132, 199, 0.35);
  }

  &__amp {
    font-size: 0.78rem;
    font-weight: 900;
    color: #d97706;
  }
}

.ribbon-wing {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  max-width: 17.5rem;
  padding: 0.62rem 0.9rem 0.62rem 0.65rem;
  border-radius: 1.15rem;
  border: 1.5px solid rgba(255, 255, 255, 0.94);
  background: rgba(255, 252, 249, 0.9);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 18px 38px rgba(43, 37, 40, 0.16);
  text-align: left;
  color: #2b2528;
  cursor: pointer;
  transition: transform 0.36s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease, border-color 0.25s ease;

  &:hover {
    transform: translateY(-6px) scale(1.03);

    .ribbon-wing__arrow {
      transform: translateX(4px);
    }
  }

  &--tech:hover {
    border-color: rgba(225, 29, 72, 0.5);
    box-shadow: 0 22px 44px rgba(225, 29, 72, 0.22);
  }

  &--ro:hover {
    border-color: rgba(2, 132, 199, 0.5);
    box-shadow: 0 22px 44px rgba(2, 132, 199, 0.22);
  }

  &__avatar {
    width: 44px;
    height: 44px;
    border-radius: 9999px;
    object-fit: cover;
    flex-shrink: 0;
    border: 2px solid rgba(225, 29, 72, 0.25);
    background: #fff;

    &--sticker {
      width: 48px;
      height: 48px;
      border: 0;
      border-radius: 0;
      background: transparent;
      object-fit: contain;
      filter:
        drop-shadow(1.5px 0 0 rgba(255, 255, 252, 0.98))
        drop-shadow(-1.5px 0 0 rgba(255, 255, 252, 0.98))
        drop-shadow(0 1.5px 0 rgba(255, 255, 252, 0.98))
        drop-shadow(0 -1.5px 0 rgba(255, 255, 252, 0.98));
    }
  }

  &__body {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.08rem;
  }

  &__tag {
    align-self: flex-start;
    font-size: 0.6rem;
    font-weight: 900;
    letter-spacing: 0.06em;
    padding: 0.06rem 0.42rem;
    border-radius: 9999px;

    &--tech { background: #fff1f2; color: #be123c; }
    &--ro { background: #e0f2fe; color: #0369a1; }
  }

  &__title {
    font-size: 0.88rem;
    font-weight: 900;
    line-height: 1.25;
  }

  small {
    font-size: 0.66rem;
    color: #5c4f55;
    font-weight: 600;
  }

  &__arrow {
    flex-shrink: 0;
    color: #5c4f55;
    transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
}

/* ===== 和綴じ書見台 (tech) ＆ 星屑魔導書 (ro) ===== */
.folio-page {
  position: relative;
  pointer-events: auto;
  width: min(100%, 33.5rem);
  max-height: calc(100dvh - 10.5rem);
  display: flex;
  overflow: hidden;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  --card-mx: 50%;
  --card-my: 30%;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(380px circle at var(--card-mx) var(--card-my), rgba(225, 29, 72, 0.09), transparent 70%);
    opacity: 0;
    transition: opacity 0.3s ease;
    z-index: 2;
  }

  &:hover::before {
    opacity: 1;
  }

  &--tech {
    margin-left: auto;
    border-radius: 6px 22px 22px 6px;
    background: linear-gradient(90deg, #fff3ef 0%, rgba(255, 252, 248, 0.94) 10%, rgba(255, 251, 247, 0.92) 100%);
    border: 1.5px solid rgba(225, 29, 72, 0.24);
    box-shadow:
      -10px 18px 46px rgba(43, 37, 40, 0.18),
      6px 6px 0 rgba(255, 240, 232, 0.85);
  }

  &--ro {
    margin-right: auto;
    flex-direction: row-reverse;
    border-radius: 22px 6px 6px 22px;
    background: linear-gradient(270deg, #e8f4fc 0%, rgba(250, 253, 255, 0.94) 12%, rgba(255, 252, 246, 0.92) 100%);
    border: 2px solid rgba(217, 119, 6, 0.35);
    box-shadow:
      10px 18px 46px rgba(15, 23, 42, 0.18),
      inset 0 0 0 4px rgba(56, 189, 248, 0.12);

    &::before {
      background: radial-gradient(380px circle at var(--card-mx) var(--card-my), rgba(56, 189, 248, 0.15), transparent 70%);
    }
  }
}

.folio-stitch-spine {
  width: 22px;
  flex-shrink: 0;
  background: linear-gradient(90deg, #9f1239 0%, #e11d48 75%, rgba(225, 29, 72, 0.25) 100%);
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  align-items: center;
  padding: 1.2rem 0;
}

.folio-stitch-tie {
  width: 14px;
  height: 3.5px;
  border-radius: 2px;
  background: #fff7ed;
  box-shadow: 0 1px 2px rgba(43, 37, 40, 0.28);
}

.folio-leather-spine {
  width: 22px;
  flex-shrink: 0;
  background: linear-gradient(270deg, #075985 0%, #0284c7 65%, rgba(217, 119, 6, 0.45) 100%);
  box-shadow: inset 3px 0 6px rgba(255, 212, 81, 0.35);
}

.folio-seal {
  position: absolute;
  top: 0.7rem;
  z-index: 3;
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  font-size: 0.72rem;
  font-weight: 900;
  pointer-events: none;

  &--tech {
    right: 0.8rem;
    border-radius: 5px;
    border: 1.5px solid #e11d48;
    color: #e11d48;
    background: rgba(255, 255, 255, 0.7);
    transform: rotate(-6deg);
  }

  &--ro {
    left: 0.8rem;
    border-radius: 9999px;
    border: 1.5px solid #d97706;
    color: #0369a1;
    background: rgba(254, 243, 199, 0.85);
  }

  &--inline {
    position: static;
    border-radius: 5px;
    border: 1.5px solid #d97706;
    color: #b45309;
    background: #fffbeb;
  }
}

.folio-content {
  position: relative;
  z-index: 1;
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  padding: 1.25rem 1.35rem 2.15rem;

  & > * {
    animation: hudChildReveal 0.56s cubic-bezier(0.16, 1, 0.3, 1) both;
  }

  & > *:nth-child(1) { animation-delay: 40ms; }
  & > *:nth-child(2) { animation-delay: 100ms; }
  & > *:nth-child(3) { animation-delay: 160ms; }
  & > *:nth-child(4) { animation-delay: 220ms; }
  & > *:nth-child(5) { animation-delay: 280ms; }
}

.folio-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  padding-right: 1.8rem;
  margin-bottom: 0.8rem;

  .folio-page--ro & {
    padding-right: 0;
    padding-left: 1.8rem;
  }
}

.folio-logo {
  height: 32px;
  width: auto;
  display: block;
}

.scene-ro-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  flex-wrap: wrap;

  &__main { height: 29px; width: auto; display: block; }
  &__sub { height: 22px; width: auto; display: block; }
}

.folio-badge {
  padding: 0.2rem 0.68rem;
  border-radius: 9999px;
  font-size: 0.7rem;
  font-weight: 800;
  white-space: nowrap;

  &--tech { background: #fff1f2; color: #be123c; border: 1px solid rgba(225, 29, 72, 0.25); }
  &--ro { background: #e0f2fe; color: #0369a1; border: 1px solid rgba(2, 132, 199, 0.25); }
}

.scene-dialogue {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.85rem;
}

.scene-dialogue__avatar {
  width: 52px;
  height: 52px;
  border-radius: 9999px;
  object-fit: cover;
  border: 2px solid rgba(225, 29, 72, 0.28);
  background: #fff;
  flex-shrink: 0;
  animation: avatarPop 0.56s cubic-bezier(0.34, 1.56, 0.64, 1) 80ms both;

  &--sticker {
    width: 56px;
    height: 56px;
    border: 0;
    background: transparent;
    object-fit: contain;
    filter:
      drop-shadow(1.5px 0 0 rgba(255, 255, 252, 0.98))
      drop-shadow(-1.5px 0 0 rgba(255, 255, 252, 0.98))
      drop-shadow(0 1.5px 0 rgba(255, 255, 252, 0.98))
      drop-shadow(0 -1.5px 0 rgba(255, 255, 252, 0.98));
  }
}

.scene-dialogue__bubble {
  padding: 0.58rem 0.85rem;
  font-size: 0.79rem;
  line-height: 1.55;

  p { margin: 0; }

  &--it {
    background: #fff;
    border: 1.5px solid rgba(225, 29, 72, 0.2);
    border-radius: 14px;
  }

  &--ro {
    border: 1.5px solid rgba(58, 50, 48, 0.75);
    border-radius: 1.2em 1.45em 1.15em 1.35em / 1em 1.15em 0.96em 1.1em;
    background:
      repeating-linear-gradient(135deg, rgba(126, 202, 192, 0.2) 0 1.5px, transparent 1.5px 9px),
      rgba(255, 255, 252, 0.97);
    transform: rotate(0.35deg);
  }
}

.scene-dialogue__name {
  display: block;
  font-size: 0.69rem;
  font-weight: 800;
  margin-bottom: 0.08rem;
  color: #be123c;

  .scene-dialogue__bubble--ro & { color: #0369a1; }
}

.folio-tanzaku-grid,
.folio-tablet-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.48rem;
  margin-bottom: 0.85rem;
}

.tanzaku-card {
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
  padding: 0.52rem 0.7rem;
  border-radius: 0.7rem;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(225, 29, 72, 0.2);
  border-left: 3px solid #e11d48;
  text-decoration: none;
  color: #2b2528;
  transition: transform 0.26s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.24s ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 20px rgba(225, 29, 72, 0.14);
  }

  &__kicker { font-size: 0.6rem; font-weight: 800; color: #be123c; }
  &__title { font-size: 0.81rem; font-weight: 900; line-height: 1.25; }
  small { font-size: 0.65rem; color: #6b5b63; font-weight: 600; }

  &--motion {
    background: linear-gradient(145deg, #fffbeb 0%, #fff1f2 100%);
    border-left-color: #d97706;

    .tanzaku-card__kicker { color: #b45309; }

    &:hover {
      box-shadow: 0 10px 22px rgba(245, 158, 11, 0.22);
    }
  }

  &__motion-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.35rem;
  }

  &__spark { width: 42px; height: 14px; color: #e11d48; }
  &__stroke {
    stroke-dasharray: 80;
    animation: previewStroke 2s ease-in-out infinite alternate;
  }
}

@keyframes previewStroke {
  from { stroke-dashoffset: 80; }
  to { stroke-dashoffset: 0; }
}

.tablet-card {
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
  padding: 0.52rem 0.7rem;
  border-radius: 0.75rem;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(2, 132, 199, 0.24);
  border-top: 2px solid rgba(217, 119, 6, 0.55);
  text-decoration: none;
  color: #0f172a;
  transition: transform 0.26s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.24s ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 20px rgba(2, 132, 199, 0.16);
  }

  &__title { font-size: 0.79rem; font-weight: 900; color: #075985; }
  &__desc { font-size: 0.65rem; color: #475569; font-weight: 600; line-height: 1.3; }

  &--all { background: linear-gradient(145deg, #f0f9ff 0%, #e0f2fe 100%); }
}

.folio-toc {
  padding: 0.6rem 0.78rem;
  border-radius: 0.8rem;
  background: rgba(255, 255, 255, 0.72);
  border: 1px dashed rgba(43, 37, 40, 0.14);
  margin-bottom: 0.85rem;

  &__label { font-size: 0.67rem; font-weight: 800; color: #6b5b63; margin-bottom: 0.32rem; }
  ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.28rem; }

  &__link {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    font-size: 0.77rem;
    font-weight: 600;
    color: #2b2528;
    text-decoration: none;
    transition: transform 0.2s ease, color 0.2s ease;

    &:hover {
      color: #e11d48;
      transform: translateX(4px);
      text-decoration: underline;
    }
  }

  &__title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  &__date { flex-shrink: 0; font-size: 0.69rem; color: #6b5b63; }
}

.folio-actions {
  display: flex;
}

.folio-ribbon-cta {
  position: relative;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  padding: 0.65rem 1.32rem;
  border-radius: 9999px;
  color: #fff;
  font-size: 0.85rem;
  font-weight: 800;
  text-decoration: none;
  box-shadow: 0 12px 24px rgba(43, 37, 40, 0.18);
  transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);

  &:hover { transform: translateY(-2px) scale(1.02); }
  &--tech { background: linear-gradient(135deg, #e11d48, #fb7185); }
  &--ro { background: linear-gradient(135deg, #0284c7, #38bdf8); }
}

/* 本物の紙角めくりボタン */
.page-curl {
  position: absolute;
  bottom: 0;
  z-index: 4;
  border: 0;
  padding: 0.42rem 0.85rem;
  font-size: 0.7rem;
  font-weight: 800;
  cursor: pointer;
  transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), padding 0.25s ease;

  &--br {
    right: 0;
    border-radius: 14px 0 20px 0;
    background: linear-gradient(135deg, #ffe4e6 0%, #fff1f2 55%, #ffd451 100%);
    color: #9f1239;
    box-shadow: -3px -3px 10px rgba(43, 37, 40, 0.1);

    &:hover {
      transform: translate(-3px, -3px) scale(1.05);
    }
  }

  &--bl {
    left: 0;
    border-radius: 0 14px 0 20px;
    background: linear-gradient(225deg, #e0f2fe 0%, #f0f9ff 55%, #ffd451 100%);
    color: #075985;
    box-shadow: 3px -3px 10px rgba(15, 23, 42, 0.1);

    &:hover {
      transform: translate(3px, -3px) scale(1.05);
    }
  }
}

/* ===== 案内: 2ページ見開き奥付 ===== */
.folio-spread {
  position: relative;
  pointer-events: auto;
  width: min(100%, 46rem);
  max-height: calc(100dvh - 10.5rem);
  overflow-y: auto;
  border-radius: 18px;
  background: linear-gradient(90deg, rgba(255, 250, 247, 0.94) 0%, #fdf8f4 49%, #ece0d3 50%, #f8fbff 51%, rgba(244, 250, 255, 0.94) 100%);
  border: 1.5px solid rgba(217, 119, 6, 0.34);
  box-shadow: 0 28px 60px rgba(43, 37, 40, 0.2);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  padding: 1.3rem 1.5rem 1.15rem;

  &__crease {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    width: 14px;
    transform: translateX(-50%);
    background: linear-gradient(90deg, transparent, rgba(43, 37, 40, 0.1) 50%, transparent);
    pointer-events: none;
  }

  &__grid {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.8rem;
    margin-bottom: 1rem;
  }

  &__colophon {
    position: relative;
    z-index: 1;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.45rem;
    padding-top: 0.8rem;
    border-top: 1px dashed rgba(43, 37, 40, 0.14);
  }
}

.spread-leaf {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  &__title {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 900;
  }

  &__desc {
    margin: 0;
    font-size: 0.77rem;
    line-height: 1.6;
    color: #4a3f45;
  }
}

.spread-cast-btn {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.58rem 0.75rem;
  border-radius: 0.95rem;
  border: 1px solid rgba(43, 37, 40, 0.14);
  background: rgba(255, 255, 255, 0.9);
  text-align: left;
  color: #2b2528;
  cursor: pointer;
  transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.22s ease, box-shadow 0.24s ease;

  &:hover { transform: translateY(-3px); }
  &--tech:hover { border-color: rgba(225, 29, 72, 0.45); box-shadow: 0 10px 20px rgba(225, 29, 72, 0.14); }
  &--ro:hover { border-color: rgba(2, 132, 199, 0.45); box-shadow: 0 10px 20px rgba(2, 132, 199, 0.14); }

  img {
    width: 44px;
    height: 44px;
    border-radius: 9999px;
    object-fit: cover;
    flex-shrink: 0;

    &.is-sticker { border-radius: 0; object-fit: contain; }
  }

  strong { display: block; font-size: 0.82rem; }
  small { display: block; font-size: 0.68rem; color: #5c4f55; }
}

.colophon-link {
  padding: 0.28rem 0.72rem;
  border-radius: 9999px;
  font-size: 0.73rem;
  font-weight: 700;
  text-decoration: none;
  transition: transform 0.22s ease, background-color 0.2s ease, color 0.2s ease;

  &:hover { transform: translateY(-2px); }

  &--tech {
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(225, 29, 72, 0.24);
    color: #9f1239;

    &:hover { background: #e11d48; color: #fff; }
  }

  &--ro {
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(2, 132, 199, 0.24);
    color: #075985;

    &:hover { background: #0284c7; color: #fff; }
  }
}

/* ===== 外周 UI ===== */
.corner {
  position: absolute;
  z-index: 15;
  display: flex;
  align-items: center;
  gap: 0.45rem;

  &--tl { top: clamp(0.85rem, 2vw, 1.35rem); left: clamp(0.85rem, 2.5vw, 1.75rem); }
  &--tr { top: clamp(0.85rem, 2vw, 1.35rem); right: clamp(0.85rem, 2.5vw, 1.75rem); }
}

.portal-logo-btn {
  border: 1px solid rgba(225, 29, 72, 0.16);
  border-radius: 9999px;
  padding: 0.35rem 0.9rem;
  background: rgba(255, 250, 247, 0.9);
  backdrop-filter: blur(12px);
  box-shadow: 0 8px 20px rgba(43, 37, 40, 0.08);
  cursor: pointer;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);

  &:hover { transform: translateY(-2px); }
}

.portal-logo-heading { margin: 0; display: block; }
.portal-logo-img { height: 28px; width: auto; display: block; }

.corner-mode-btn,
.corner-sound-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  border: 1px solid rgba(43, 37, 40, 0.14);
  border-radius: 9999px;
  padding: 0.34rem 0.72rem;
  background: rgba(255, 250, 247, 0.9);
  backdrop-filter: blur(12px);
  box-shadow: 0 8px 18px rgba(43, 37, 40, 0.08);
  font-size: 0.7rem;
  font-weight: 800;
  color: #4a3f45;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 0.22s ease, background-color 0.22s ease, color 0.22s ease, border-color 0.22s ease;

  &:hover { transform: translateY(-1px); }
}

.corner-mode-btn {
  background: linear-gradient(135deg, #fff1f2, #fef3c7);
  border-color: rgba(225, 29, 72, 0.25);
  color: #be123c;

  &.is-reduced {
    background: rgba(255, 250, 247, 0.9);
    border-color: rgba(43, 37, 40, 0.18);
    color: #5c4f55;
  }
}

.corner-sound-btn.is-on {
  background: #e0f2fe;
  border-color: rgba(2, 132, 199, 0.35);
  color: #0369a1;
}

.baton-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.22rem 0.48rem;
  border-radius: 9999px;
  border: 1px solid rgba(43, 37, 40, 0.14);
  background: rgba(255, 250, 247, 0.9);
  backdrop-filter: blur(12px);
  box-shadow: 0 8px 20px rgba(43, 37, 40, 0.12);
  cursor: pointer;
  transition: transform 0.26s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.24s ease;

  &:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(43, 37, 40, 0.16); }
  &:active { transform: scale(0.96); }

  &__face {
    width: 26px;
    height: 26px;
    border-radius: 9999px;
    object-fit: cover;
    opacity: 0.52;
    transition: opacity 0.28s ease, transform 0.34s cubic-bezier(0.34, 1.56, 0.64, 1);

    &--ro { object-fit: contain; border-radius: 0; }
    &.is-lead { opacity: 1; transform: scale(1.14); }
  }

  &__label {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    font-size: 0.75rem;
    font-weight: 800;
    color: #2b2528;
    padding: 0 0.15rem;
  }

  &__glyph {
    display: inline-block;
    transition: transform 0.54s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
}

.corner-direct-links {
  display: flex;
  gap: 0.25rem;
}

.corner-mini-link {
  padding: 0.34rem 0.65rem;
  border-radius: 9999px;
  background: rgba(255, 250, 247, 0.86);
  border: 1px solid rgba(225, 29, 72, 0.2);
  font-size: 0.72rem;
  font-weight: 800;
  color: #be123c;
  text-decoration: none;
  transition: transform 0.22s ease, background-color 0.2s ease, color 0.2s ease;

  &:hover { transform: translateY(-1px); background: #e11d48; color: #fff; }

  &--ro {
    border-color: rgba(2, 132, 199, 0.24);
    color: #0369a1;

    &:hover { background: #0284c7; color: #fff; }
  }
}

/* ===== 栞ドック ===== */
.bookmark-dock-wrap {
  position: absolute;
  left: 50%;
  bottom: clamp(0.85rem, 2.2vw, 1.35rem);
  transform: translateX(-50%);
  z-index: 15;
  max-width: calc(100% - 1.5rem);
}

.bookmark-dock {
  position: relative;
  padding: 0.4rem 0.55rem 0.52rem;
  border-radius: 9999px;
  background: rgba(255, 250, 247, 0.92);
  border: 1.5px solid rgba(225, 29, 72, 0.16);
  box-shadow: 0 16px 36px rgba(43, 37, 40, 0.16);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  overflow-x: auto;

  &__list {
    position: relative;
    z-index: 1;
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    align-items: center;
    gap: 0.22rem;

    li.is-separated {
      position: relative;
      margin-left: 0.55rem;

      &::before {
        content: '';
        position: absolute;
        left: -0.36rem;
        top: 22%;
        bottom: 22%;
        width: 1px;
        background: rgba(43, 37, 40, 0.16);
      }
    }
  }

  &__slider {
    position: absolute;
    top: 0.4rem;
    bottom: 0.52rem;
    left: 0;
    border-radius: 9999px;
    z-index: 0;
    pointer-events: none;
    background: #fff1f2;
    transition:
      transform 0.48s cubic-bezier(0.16, 1, 0.3, 1),
      width 0.48s cubic-bezier(0.16, 1, 0.3, 1),
      background-color 0.32s ease,
      opacity 0.2s ease;

    &.is-accent-honey { background: #fef3c7; }
    &.is-accent-ice { background: #e0f2fe; }
  }

  &__track {
    position: absolute;
    left: 1.4rem;
    right: 1.4rem;
    bottom: 0.22rem;
    height: 2.5px;
    border-radius: 9999px;
    background: linear-gradient(90deg, rgba(225, 29, 72, 0.22), rgba(255, 212, 81, 0.28), rgba(2, 132, 199, 0.22));
    pointer-events: none;
  }

  &__track-thumb {
    position: absolute;
    top: 50%;
    width: 18px;
    height: 4px;
    border-radius: 9999px;
    transform: translate(-50%, -50%);
    background: linear-gradient(90deg, #e11d48, #f59e0b, #0284c7);
    box-shadow: 0 0 8px rgba(245, 158, 11, 0.45);
  }
}

.bookmark-tab {
  position: relative;
  z-index: 1;
  border: 0;
  background: transparent;
  border-radius: 9999px;
  padding: 0.4rem 0.85rem 0.46rem;
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  font-size: 0.78rem;
  font-weight: 800;
  color: #5c4f55;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.24s ease, background-color 0.24s ease, transform 0.18s ease;

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: 9999px;
    background: #e11d48;
    opacity: 0.45;
    transition: opacity 0.24s ease, transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  &.is-accent-honey &__dot { background: #d97706; }
  &.is-accent-ice &__dot { background: #0284c7; }

  &:hover { color: #2b2528; background: rgba(43, 37, 40, 0.04); }
  &:active { transform: scale(0.95); }

  &.is-active {
    color: #be123c;

    .bookmark-tab__dot { opacity: 1; transform: scale(1.25); }
  }

  &.is-active.is-accent-honey { color: #92400e; }
  &.is-active.is-accent-ice { color: #075985; }

  .bookmark-dock:not(.has-slider) &.is-active { background: #fff1f2; }
  .bookmark-dock:not(.has-slider) &.is-active.is-accent-honey { background: #fef3c7; }
  .bookmark-dock:not(.has-slider) &.is-active.is-accent-ice { background: #e0f2fe; }

  &__brush {
    position: absolute;
    left: 20%;
    right: 20%;
    bottom: 2px;
    width: 60%;
    height: 6px;
    pointer-events: none;

    path {
      stroke-dasharray: 64;
      animation: bookmarkBrushDraw 0.42s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
  }
}

@keyframes bookmarkBrushDraw {
  from { stroke-dashoffset: 64; opacity: 0.35; }
  to { stroke-dashoffset: 0; opacity: 1; }
}

@media (max-width: 820px) {
  .grimoire-tome {
    display: none;
  }
}

@media (max-width: 720px) {
  .corner-direct-links {
    display: none;
  }

  .hub-baton-handle {
    top: 4.5rem;
  }

  .grimoire-pedestal {
    flex-direction: column;
    align-items: stretch;
    gap: 0.55rem;
  }

  .ribbon-wing {
    max-width: none;
  }

  .folio-tanzaku-grid,
  .folio-tablet-grid,
  .folio-spread__grid {
    grid-template-columns: 1fr;
    gap: 0.6rem;
  }

  .folio-spread__crease {
    display: none;
  }

  .bookmark-tab {
    padding: 0.36rem 0.64rem 0.42rem;
    font-size: 0.72rem;
  }
}

/* ユーザーが「演出: 控えめ」を選択した場合のみ、ループを抑えつつ操作遷移は穏やかに保つ */
.washi-hub[data-reduced-motion='true'] {
  .world-halo-ring,
  .tanzaku-card__stroke,
  .hub-baton-handle.is-portal::after,
  .baton-hint,
  .grimoire-tome {
    animation: none;
  }

  .portal-scene-enter-active {
    transition: opacity 0.36s cubic-bezier(0.22, 1, 0.36, 1), transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .portal-scene-leave-active {
    transition: opacity 0.26s ease, transform 0.28s ease;
  }

  .bookmark-dock__slider {
    transition:
      transform 0.36s cubic-bezier(0.22, 1, 0.36, 1),
      width 0.36s cubic-bezier(0.22, 1, 0.36, 1),
      background-color 0.26s ease,
      opacity 0.2s ease;
  }

  .baton-pill__glyph {
    transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
  }
}
</style>
