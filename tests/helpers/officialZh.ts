import { expect } from 'chai'
import { dict_zh } from 'warframe-public-export-plus'
import { dictZhExtra } from '../../src/warframe/assets'

export function officialZh(key: string): string {
  const text = dict_zh[key] ?? dictZhExtra[key]
  expect(text, key).to.be.a('string').and.not.equal(key)
  return text
}
