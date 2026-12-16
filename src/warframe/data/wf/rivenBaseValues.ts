import { rivenPublicExport } from '../../assets/index'
import { adaptRivenDefinitions } from '../../infrastructure/wf/riven-export-adapter'

export type RivenAttrValueDict = Record<string, Record<string, number>>

// Rank 8 percentages from the 2026-10-09 Public Export. The pre-Tau bases
// differed by category and cannot be recovered by dividing every roll by 1.5.
export function preTauPhysicalBase(type: string, gameRef: string): number | undefined {
  if (!['WeaponImpactDamageMod', 'WeaponArmorPiercingDamageMod', 'WeaponSlashDamageMod'].includes(gameRef))
    return undefined
  if (type === 'Archgun')
    return 89.9999982
  if (type === 'Melee' || type === 'Zaw')
    return 119.7
  return gameRef === 'WeaponArmorPiercingDamageMod' ? 119.97 : 119.997
}

export const rivenStatsByType = adaptRivenDefinitions(rivenPublicExport.upgrades)
export const rivenAttributes = [...new Map(Object.values(rivenStatsByType).flat().map(stat => [stat.gameRef, stat])).values()]
export const rivenAttrValueDict: RivenAttrValueDict = Object.fromEntries(
  Object.entries(rivenStatsByType).map(([type, stats]) => [
    type,
    Object.fromEntries(stats.filter(stat => stat.verified).map(stat => [stat.key, stat.baseValue])),
  ]),
)
