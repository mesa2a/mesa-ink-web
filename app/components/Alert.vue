<template>
    <div :class="[type]" class="alert">
        <slot />
    </div>
</template>

<script setup>
defineProps(['type'])
</script>

<style>
.alert {
    display: flex;
    align-items: center;
    padding: 2rem;
    margin-bottom: 1rem;
    gap: 0.5rem;
    line-height: 1.5;
    border-radius: var(--radius-sm);
    margin: 2rem 0;
}
.error {
    background-color: var(--color-error-bg);
}

.warning {
    background-color: var(--color-warning-bg);
}

.info {
    background-color: var(--color-info-bg);
}
</style>