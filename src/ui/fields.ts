export type T = (key: string) => string
export function fields(t: T) {
  return {
    range: (id: string, n: number, min: number, max: number, step: number) =>
      `<label>${t(id)}<input name="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${n}"></label>`,
    check: (id: string, value: boolean) =>
      `<label>${t(id)}<input type="checkbox" name="${id}" ${value ? 'checked' : ''}></label>`,
    select: (id: string, value: string, values: string[]) =>
      `<label>${t(id)}<select name="${id}">${values.map((k) => `<option value="${k}" ${k === value ? 'selected' : ''}>${t(k)}</option>`).join('')}</select></label>`,
  }
}
