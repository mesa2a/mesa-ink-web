<template>
  <div
    v-if="show"
    :class="[
      'read-badge flex items-center gap-1',
      sizeClasses,
      variantClasses
    ]"
    :title="title"
  >
    <svg class="check-icon" :class="iconSizeClasses" fill="currentColor" viewBox="0 0 20 20">
      <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
    </svg>
    <span v-if="showLabel" class="label" :class="labelSizeClasses">{{ label }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type BadgeSize = 'sm' | 'md' | 'lg'
type BadgeVariant = 'solid' | 'outline' | 'minimal'

interface Props {
  show?: boolean
  label?: string
  showLabel?: boolean
  size?: BadgeSize
  variant?: BadgeVariant
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  show: true,
  label: '読書完了',
  showLabel: true,
  size: 'md',
  variant: 'solid',
  title: '読了済み'
})

const sizeClasses = computed(() => {
  const sizes: Record<BadgeSize, string> = {
    sm: 'px-1.5 py-0.5',
    md: 'px-2 py-1',
    lg: 'px-3 py-1.5'
  }
  return sizes[props.size]
})

const iconSizeClasses = computed(() => {
  const sizes: Record<BadgeSize, string> = {
    sm: 'w-2.5 h-2.5',
    md: 'w-3 h-3',
    lg: 'w-4 h-4'
  }
  return sizes[props.size]
})

const labelSizeClasses = computed(() => {
  const sizes: Record<BadgeSize, string> = {
    sm: 'text-[10px]',
    md: 'text-xs',
    lg: 'text-sm'
  }
  return sizes[props.size]
})

const variantClasses = computed(() => {
  const variants: Record<BadgeVariant, string> = {
    solid: 'bg-rose-500 text-white rounded-full',
    outline: 'border border-rose-500 text-rose-500 rounded-full',
    minimal: 'text-rose-500'
  }
  return variants[props.variant]
})
</script>

<style scoped>
.read-badge {
  font-weight: 500;
}

.label {
  white-space: nowrap;
}
</style>
