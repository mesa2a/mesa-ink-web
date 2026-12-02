<template>
    <div class="tag-list">
      <span
        class="tag-link"
        v-for="tag in tags"
        :key="tag"
      >
        {{ tag }}
      </span>
    </div>
  </template>
  
  <script setup>
  const props = defineProps({
    tags: {
      type: Array,
      default: () => [],
    },
  })
  </script>
  
  <style scoped lang="scss">
  .tag-list {
    display: flex;
    flex-wrap: wrap;
  }
  .tag-link {
    display: inline-flex;
    color: var(--tone-about-ink, var(--color-text));
    background-color: rgba(255, 169, 190, 0.28);
    border: 1px solid rgba(244, 124, 158, 0.24);
    padding: 0.25rem 1rem;
    font-size: 0.875rem;
    font-weight: 700;
    margin: 0.25rem 0.5rem 0.25rem 0;
    border-radius: 8px;
    &:hover {
      background-color: rgba(255, 212, 81, 0.3);
      border-color: rgba(244, 124, 158, 0.34);
    }
  }
  </style>
