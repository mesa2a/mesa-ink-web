import { computed, ref, watch, type Ref } from 'vue'
import { EQUIP_SLOTS, type SlotKey } from '~/utils/equipSlotInference'
import {
  createRatorioUrl,
  RATORIO_DEFAULT_JOB_ID,
  RATORIO_JOB_GROUPS,
  type RatorioBuildSlotInput,
  type RatorioIdMap,
} from '~/utils/ratorioUrl'

export interface RatorioBuildLike {
  slots: Partial<Record<SlotKey, {
    equipName: string
    cards?: string[]
    enchants?: string[]
    transcendStage?: number
  } | null>>
  jobId?: number
}

/**
 * ROラトリオHub連携URL生成・職業選択・コピー操作の状態を管理するコンポーザブル
 */
export function useRatorioExport({
  build,
  ratorioIdMap,
}: {
  build: Ref<RatorioBuildLike>
  ratorioIdMap: Ref<RatorioIdMap | null>
}) {
  const ratorioCopyMessage = ref('')

  const ratorioExportSlots = computed<RatorioBuildSlotInput[]>(() => {
    const list: RatorioBuildSlotInput[] = []
    for (const s of EQUIP_SLOTS) {
      const slot = build.value.slots[s.key]
      if (!slot || slot.equipName === '（使用しない）') continue
      list.push({
        slotKey: s.key,
        slotLabel: s.label,
        equipName: slot.equipName,
        cards: slot.cards || [],
        enchants: slot.enchants || [],
        transcendStage: slot.transcendStage || 0,
      })
    }
    return list
  })

  const ratorioExportHasBuild = computed(() => ratorioExportSlots.value.length > 0)

  const selectedRatorioJobId = computed<number | ''>({
    get: () => build.value.jobId ?? '',
    set: (value: number | '') => {
      if (value === '') {
        delete build.value.jobId
        return
      }
      build.value.jobId = value
    },
  })

  const ratorioJobId = computed<number>({
    get: () => build.value.jobId ?? RATORIO_DEFAULT_JOB_ID,
    set: (value: number) => { build.value.jobId = value },
  })

  const ratorioJobLabel = computed(() => {
    if (selectedRatorioJobId.value === '') return '指定なし（ドラゴンナイトで開く）'

    for (const group of RATORIO_JOB_GROUPS) {
      const job = group.jobs.find(job => job.id === selectedRatorioJobId.value)
      if (job) return job.label
    }

    return '指定なし（ドラゴンナイトで開く）'
  })

  const ratorioExport = computed(() => createRatorioUrl(
    ratorioExportSlots.value,
    ratorioIdMap.value,
    { jobId: ratorioJobId.value },
  ))

  const ratorioExportWarnings = computed(() => [
    ...ratorioExport.value.unmappedItems,
    ...ratorioExport.value.unmappedCards,
    ...ratorioExport.value.unmappedEnchants,
  ])

  function guardRatorioLink(event: MouseEvent) {
    if (ratorioExport.value.url) return
    event.preventDefault()
    ratorioCopyMessage.value = '対応できる装備がまだありません'
  }

  async function copyRatorioUrl() {
    if (!import.meta.client || !ratorioExport.value.url) return
    try {
      await navigator.clipboard.writeText(ratorioExport.value.url)
      ratorioCopyMessage.value = 'コピーしました'
    } catch {
      ratorioCopyMessage.value = 'コピーできませんでした'
    }
  }

  watch(ratorioExportSlots, () => {
    ratorioCopyMessage.value = ''
  }, { deep: true })

  return {
    ratorioExportHasBuild,
    selectedRatorioJobId,
    ratorioJobLabel,
    ratorioExport,
    ratorioExportWarnings,
    ratorioCopyMessage,
    guardRatorioLink,
    copyRatorioUrl,
  }
}
