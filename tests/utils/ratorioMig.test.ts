import { describe, it, expect } from 'vitest'
import { compressMigText, encodeUnit, migToNumber, toMig } from '~/utils/ratorioMig'

describe('toMig / migToNumber', () => {
  it('0はlength分ゼロ詰めする', () => {
    expect(toMig(0, 3)).toBe('000')
    expect(toMig(0, 1)).toBe('0')
  })

  it('1桁(0..63)のMIG変換と逆変換が往復する', () => {
    for (let x = 0; x <= 63; x++) {
      expect(migToNumber(toMig(x, 1))).toBe(x)
    }
  })

  it('境界値の文字割り当て', () => {
    expect(toMig(1, 1)).toBe('1')
    expect(toMig(63, 1)).toBe('_')
    expect(toMig(62, 1)).toBe('-')
  })

  it('64以上は桁上がりする', () => {
    expect(toMig(64, 1)).toBe('10')
  })

  it('未知文字は0扱い', () => {
    expect(migToNumber('*')).toBe(0)
  })
})

describe('encodeUnit', () => {
  it('6bit境界ぴったりの値を連結する', () => {
    expect(encodeUnit([[1, 6]])).toBe('1')
    expect(encodeUnit([[1, 6], [1, 6]])).toBe('11')
  })
})

describe('compressMigText', () => {
  it('3個未満のゼロ連続は圧縮しない', () => {
    expect(compressMigText('00')).toBe('00')
  })

  it('3〜63個のゼロ連続は .x へ圧縮', () => {
    expect(compressMigText('000')).toBe('.3')
    expect(compressMigText('0000')).toBe('.4')
  })

  it('64個以上のゼロ連続は ~xx へ圧縮', () => {
    expect(compressMigText('0'.repeat(64))).toBe(`~${toMig(64, 2)}`)
  })
})
