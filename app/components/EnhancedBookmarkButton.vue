<!-- components/EnhancedBookmarkButton.vue -->
<template>
  <div class="bookmark-wrapper">
    <!-- メインブックマークボタン -->
    <button
      type="button"
      @click="toggleQuickBookmark"
      class="bookmark-btn"
      :class="{
        'bookmarked': isBookmarked(slug),
        'animate-add': animateAdd,
        'animate-remove': animateRemove
      }"
      :title="isBookmarked(slug) ? 'ブックマーク済み' : 'ブックマークに追加'"
      :aria-pressed="isBookmarked(slug)"
      aria-label="ブックマーク"
    >
      <svg v-if="isBookmarked(slug)" class="bookmark-card-icon" :class="{ 'scale-bounce': animateAdd }" aria-hidden="true" fill="currentColor" viewBox="0 0 20 20">
        <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z"/>
      </svg>
      <svg v-else class="bookmark-card-icon" :class="{ 'scale-bounce': animateRemove }" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
      </svg>
      <span class="bookmark-card-value">{{ isBookmarked(slug) ? '登録済み' : '未登録' }}</span>
    </button>

    <!-- フィードバックメッセージ -->
    <transition name="feedback-fade">
      <div v-if="showFeedback" class="bookmark-feedback" role="status" aria-live="polite">
        {{ feedbackMessage }}
      </div>
    </transition>

    <!-- 詳細設定ボタン（ブックマーク済みの場合のみ表示） -->
    <button 
      v-if="isBookmarked(slug)"
      type="button"
      @click="openEditModal"
      class="bookmark-detail-btn"
      title="ブックマーク詳細設定"
      aria-label="ブックマーク詳細設定"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
      </svg>
    </button>


    <!-- 詳細編集モーダル -->
    <div v-if="showDetailModal" class="modal-overlay" @click.self="closeDetailModal">
      <div
        ref="detailModalRef"
        class="modal-content detail-bookmark"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="detailModalTitleId"
        @keydown.esc.prevent.stop="closeDetailModal"
      >
        <h2 :id="detailModalTitleId" class="modal-title bookmark-modal-title">ブックマーク編集</h2>
        
        <div class="bookmark-info">
          <div class="info-item">
            <span class="label">追加日:</span>
            <span class="value">{{ formatDate(currentBookmark?.addedAt) }}</span>
          </div>
          <div v-if="currentBookmark?.lastVisited" class="info-item">
            <span class="label">最終閲覧:</span>
            <span class="value">{{ formatDate(currentBookmark.lastVisited) }}</span>
          </div>
        </div>

        <div class="form-group">
          <label :for="categoryFieldId">カテゴリ</label>
          <select :id="categoryFieldId" v-model="editBookmark.customCategory" class="form-select">
            <option v-for="category in allCategories" :key="category.id" :value="category.id">
              {{ category.icon }} {{ category.name }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <div :id="priorityLabelId" class="form-label">優先度</div>
          <div class="priority-buttons" role="group" :aria-labelledby="priorityLabelId">
            <button 
              v-for="priority in priorities" 
              :key="priority.value"
              type="button"
              @click="editBookmark.priority = priority.value"
              class="priority-btn"
              :class="{ 'active': editBookmark.priority === priority.value }"
            >
              {{ priority.label }}
            </button>
          </div>
        </div>

        <div class="form-group">
          <label :for="tagFieldId">タグ</label>
          <input 
            :id="tagFieldId"
            v-model="tagInput" 
            @keydown.enter.prevent="addTag"
            class="form-input"
            placeholder="タグを入力してEnter"
          />
          <div class="tags-list">
            <span v-for="tag in editBookmark.tags" :key="tag" class="tag-item">
              {{ tag }}
              <button type="button" @click="removeTag(tag)" class="tag-remove" :aria-label="`${tag}タグを削除`">×</button>
            </span>
          </div>
        </div>

        <div class="form-group">
          <label :for="memoFieldId">メモ</label>
          <textarea 
            :id="memoFieldId"
            v-model="editBookmark.memo" 
            class="form-textarea"
            placeholder="このブックマークについてのメモ..."
            rows="3"
          ></textarea>
        </div>

        <div class="modal-actions">
          <button type="button" @click="removeCurrentBookmark" class="btn-delete">削除</button>
          <button type="button" @click="closeDetailModal" class="btn-cancel">キャンセル</button>
          <button type="button" @click="saveDetailBookmark" class="btn-save">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, useId } from 'vue'

const props = defineProps({
  slug: {
    type: String,
    required: true
  },
  title: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    default: ''
  }
})

const { 
  isBookmarked, 
  getBookmark, 
  addBookmark, 
  removeBookmark, 
  updateBookmark,
  allCategories
} = useBookmarks()

const showDetailModal = ref(false)
const detailModalRef = ref(null)
const componentId = useId()
const detailModalTitleId = `bookmark-modal-title-${componentId}`
const categoryFieldId = `bookmark-category-${componentId}`
const priorityLabelId = `bookmark-priority-${componentId}`
const tagFieldId = `bookmark-tag-${componentId}`
const memoFieldId = `bookmark-memo-${componentId}`
const {
  activate: activateDetailModal,
  deactivate: deactivateDetailModal,
} = useFocusTrap()
const tagInput = ref('')
const animateAdd = ref(false)
const animateRemove = ref(false)
const showFeedback = ref(false)
const feedbackMessage = ref('')

// 優先度はテキストで表現（絵文字撤去）。背景色の濃淡で強弱を示す。
const priorities = [
  { value: 'high', label: '高' },
  { value: 'medium', label: '中' },
  { value: 'low', label: '低' }
]


const editBookmark = ref({
  customCategory: 'favorite',
  priority: 'medium',
  memo: '',
  tags: []
})

const currentBookmark = computed(() => getBookmark(props.slug))

// フィードバック表示関数
const showFeedbackMessage = (message) => {
  feedbackMessage.value = message
  showFeedback.value = true
  setTimeout(() => {
    showFeedback.value = false
  }, 5000)
}

const toggleQuickBookmark = () => {
  if (isBookmarked(props.slug)) {
    // 削除アニメーション
    animateRemove.value = true
    setTimeout(() => {
      animateRemove.value = false
    }, 400)

    // ブックマーク削除
    removeBookmark(props.slug)
    showFeedbackMessage('ブックマークを解除しました')
  } else {
    // 追加アニメーション
    animateAdd.value = true
    setTimeout(() => {
      animateAdd.value = false
    }, 400)

    // 一発ブックマーク追加（デフォルト値で）
    addBookmark({
      slug: props.slug,
      title: props.title,
      category: props.category,
      customCategory: 'favorite',
      priority: 'medium',
      memo: '',
      tags: []
    })
    showFeedbackMessage('ブックマークに追加しました')
  }
}



const openEditModal = () => {
  showDetailModal.value = true
}

const closeDetailModal = () => {
  showDetailModal.value = false
}


const saveDetailBookmark = () => {
  updateBookmark(props.slug, editBookmark.value)
  closeDetailModal()
}

const removeCurrentBookmark = () => {
  if (confirm('このブックマークを削除しますか？')) {
    removeBookmark(props.slug)
    closeDetailModal()
  }
}

const addTag = () => {
  const tag = tagInput.value.trim()
  if (tag && !editBookmark.value.tags.includes(tag)) {
    editBookmark.value.tags.push(tag)
    tagInput.value = ''
  }
}

const removeTag = (tag) => {
  const index = editBookmark.value.tags.indexOf(tag)
  if (index > -1) {
    editBookmark.value.tags.splice(index, 1)
  }
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 詳細モーダルを開く時に現在の値を設定
watch(showDetailModal, async (newValue) => {
  if (newValue) {
    if (currentBookmark.value) {
      editBookmark.value = {
        customCategory: currentBookmark.value.customCategory || 'favorite',
        priority: currentBookmark.value.priority || 'medium',
        memo: currentBookmark.value.memo || '',
        tags: [...(currentBookmark.value.tags || [])]
      }
    }
    await nextTick()
    if (detailModalRef.value) activateDetailModal(detailModalRef.value)
  } else {
    deactivateDetailModal()
  }
})
</script>

<style scoped lang="scss">
.bookmark-wrapper {
  display: flex;
  align-items: center;
  gap: 4px;
  position: relative;
}

.bookmark-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  border: 1px solid rgba(157, 23, 77, 0.2);
  background: rgba(190, 24, 93, 0.08);
  color: #9d174d; /* 4.5:1以上確保 */
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(190, 24, 93, 0.15);
    border-color: rgba(157, 23, 77, 0.3);
  }

  &:focus {
    outline: 2px solid var(--color-secondary, #d65654);
    outline-offset: 2px;
  }

  &:focus:not(:focus-visible) {
    outline: none;
  }

  &:focus-visible {
    outline: 2px solid var(--color-secondary, #d65654);
    outline-offset: 2px;
  }

  &.bookmarked {
    background: rgba(190, 24, 93, 0.15);
    border-color: rgba(131, 24, 67, 0.3);
    color: #831843; /* 4.5:1以上確保 */

    &:hover {
      background: rgba(190, 24, 93, 0.2);
      border-color: rgba(131, 24, 67, 0.4);
    }
  }

  // 追加アニメーション
  &.animate-add {
    animation: bookmarkPop 0.4s ease-out;
  }

  // 削除アニメーション
  &.animate-remove {
    animation: bookmarkShake 0.4s ease-out;
  }
}

.bookmark-card-icon {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
}

.bookmark-card-value {
  font-size: 0.8125rem;
  font-weight: 400;
  white-space: nowrap;
}

// ブックマークアイコンのアニメーション
.bookmark-card-icon.scale-bounce {
  animation: iconBounce 0.4s ease-out;
}

@keyframes bookmarkPop {
  0% { transform: scale(1); }
  30% { transform: scale(1.2); }
  60% { transform: scale(0.95); }
  100% { transform: scale(1); }
}

@keyframes bookmarkShake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-3px); }
  40% { transform: translateX(3px); }
  60% { transform: translateX(-2px); }
  80% { transform: translateX(2px); }
}

@keyframes iconBounce {
  0% { transform: scale(1); }
  50% { transform: scale(1.3); }
  100% { transform: scale(1); }
}

// フィードバックメッセージスタイル
.bookmark-feedback {
  position: absolute;
  top: -2rem;
  left: 50%;
  transform: translateX(-50%);
  padding: 0.375rem 0.75rem;
  background: #1f2937;
  color: white;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
  z-index: 10;

  &::after {
    content: '';
    position: absolute;
    bottom: -4px;
    left: 50%;
    transform: translateX(-50%);
    border-width: 4px 4px 0 4px;
    border-style: solid;
    border-color: #1f2937 transparent transparent transparent;
  }
}

// フィードバックのフェードアニメーション
.feedback-fade-enter-active {
  animation: feedbackSlideIn 0.2s ease-out;
}

.feedback-fade-leave-active {
  animation: feedbackSlideOut 0.2s ease-in;
}

@keyframes feedbackSlideIn {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

@keyframes feedbackSlideOut {
  from {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
  to {
    opacity: 0;
    transform: translateX(-50%) translateY(-5px);
  }
}

.bookmark-detail-btn {
  min-width: 44px;
  min-height: 44px;
  padding: 4px;
  border: none;
  border-radius: 6px;
  background: #f3f4f6;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: #e5e7eb;
    color: #374151;
  }
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999999;
  padding: 20px;
  isolation: isolate;
}

.modal-content {
  background: white;
  border-radius: 12px;
  padding: 16px;
  max-width: 360px;
  width: 100%;
  max-height: 70vh;
  overflow-y: auto;
  position: relative;
  z-index: 999999;


  &.detail-bookmark {
    max-width: 360px;
  }
}

.modal-content .modal-title.bookmark-modal-title {
  font-size: 1.1rem !important;
  font-weight: 600 !important;
  margin-bottom: 12px !important;
  margin-top: 0 !important;
  color: #1f2937 !important;
  line-height: 2 !important;
  padding: 0 !important;
  border: none !important;
  background: none !important;
}

.bookmark-info {
  background: #f9fafb;
  border-radius: 6px;
  padding: 8px;
  margin-bottom: 12px;
  font-size: 0.75rem;

  .info-item {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;

    &:last-child {
      margin-bottom: 0;
    }

    .label {
      font-weight: 500;
      color: #6b7280;
    }

    .value {
      color: #1f2937;
    }
  }
}

.form-group {
  margin-bottom: 12px;

  label,
  .form-label {
    display: block;
    font-weight: 500;
    margin-bottom: 4px;
    color: #374151;
    font-size: 0.875rem;
  }
}

.form-select, .form-input, .form-textarea {
  width: 100%;
  padding: 6px 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  min-height: 44px;
  font-size: 1rem;
  transition: border-color 0.2s ease;

  &:focus {
    outline: none;
    border-color: #3b82f6;
  }
}

.priority-buttons {
  display: flex;
  gap: 8px;
}

.priority-btn {
  flex: 1;
  padding: 6px 8px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
  min-height: 44px;
  font-size: 0.875rem;
  font-weight: 600;

  &:hover {
    border-color: rgba(225, 29, 72, 0.4);
  }

  &.active {
    border-color: #e11d48;
    background: #e11d48;
    color: white;
  }
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.tag-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: #e5e7eb;
  border-radius: 20px;
  font-size: 12px;
  color: #374151;

  .tag-remove {
    min-width: 32px;
    min-height: 32px;
    background: none;
    border: none;
    color: #6b7280;
    cursor: pointer;
    font-size: 14px;
    line-height: 1;

    &:hover {
      color: #ef4444;
    }
  }
}

.modal-actions {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
  margin-top: 16px;
}

.btn-cancel, .btn-save, .btn-delete {
  min-height: 44px;
  padding: 6px 12px;
  border-radius: 6px;
  font-weight: 500;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid;
}

.btn-cancel {
  background: white;
  color: #6b7280;
  border-color: #d1d5db;

  &:hover {
    background: #f9fafb;
    border-color: #9ca3af;
  }
}

.btn-save {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;

  &:hover {
    background: #2563eb;
    border-color: #2563eb;
  }
}

.btn-delete {
  background: #ef4444;
  color: white;
  border-color: #ef4444;

  &:hover {
    background: #dc2626;
    border-color: #dc2626;
  }
}

@media (max-width: 640px) {
  .modal-content {
    margin: 10px;
    padding: 16px;
  }

  .priority-buttons {
    flex-direction: column;
  }

  .modal-actions {
    flex-direction: column-reverse;

    button {
      width: 100%;
    }
  }
}
</style>
