import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import PortalCharacterActor from '../../app/components/PortalCharacterActor.vue'

describe('PortalCharacterActor', () => {
  it('renders character portrait, name badge, live speech bubble, and motion metadata', () => {
    const wrapper = mount(PortalCharacterActor, {
      props: {
        character: 'mesa',
        emotion: 'excited',
        motion: 'bounce',
        line: 'お主、今日も元気じゃな！',
        variant: 'dialogue',
        reducedMotion: false,
      },
    })

    const actor = wrapper.find('[data-portal-actor="mesa"]')
    expect(actor.exists()).toBe(true)
    expect(actor.attributes('data-emotion')).toBe('excited')
    expect(actor.attributes('data-motion')).toBe('bounce')
    expect(wrapper.find('img').attributes('src')).toBe('/character-icons/mesa_excited.png')
    expect(wrapper.text()).toContain('メサニア')
    expect(wrapper.text()).toContain('お主、今日も元気じゃな！')
    expect(wrapper.find('[aria-live="polite"]').exists()).toBe(true)
  })

  it('emits poke event on avatar click and updates cleanly when props change', async () => {
    const wrapper = mount(PortalCharacterActor, {
      props: {
        character: 'cd',
        emotion: 'normal',
        motion: 'idle',
        line: '…ようこそ、らぐなろく側へ。',
        variant: 'stage',
        reducedMotion: false,
      },
    })

    const trigger = wrapper.find('[data-actor-trigger]')
    expect(trigger.exists()).toBe(true)
    await trigger.trigger('click')
    expect(wrapper.emitted('poke')).toHaveLength(1)
    expect(wrapper.emitted('poke')?.[0]).toEqual(['cd'])

    await wrapper.setProps({
      emotion: 'panic',
      motion: 'shake',
      line: 'ちょ、ちょっと落ち着いてください…！',
    })
    expect(wrapper.find('[data-portal-actor="cd"]').attributes('data-emotion')).toBe('panic')
    expect(wrapper.find('img').attributes('src')).toBe('/chara-icon/sticker-bust-display/cd_panic.png')
    expect(wrapper.text()).toContain('ちょ、ちょっと落ち着いてください…！')
  })

  it('still emits poke and updates expressions under reducedMotion mode', async () => {
    const wrapper = mount(PortalCharacterActor, {
      props: {
        character: 'yui',
        emotion: 'panic',
        motion: 'shake',
        line: 'セキュリティ事件、気をつけなきゃ…！',
        variant: 'dialogue',
        reducedMotion: true,
      },
    })

    const actor = wrapper.find('[data-portal-actor="yui"]')
    expect(actor.attributes('data-reduced-motion')).toBe('true')
    expect(wrapper.find('img').attributes('src')).toBe('/character-icons/yui2_panic.png')

    await wrapper.find('[data-actor-trigger]').trigger('click')
    expect(wrapper.emitted('poke')).toHaveLength(1)
    expect(wrapper.emitted('poke')?.[0]).toEqual(['yui'])
  })
})
