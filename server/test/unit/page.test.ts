import { describe, it, expect } from "vitest"
import { escapeRegex, readSearch, toPositiveInt } from "../../utils/page.ts"

describe("to Positive Int", () => {
    it("casting string to number", () => {
        expect(toPositiveInt("3", 1)).toBe(3)
        expect(toPositiveInt("50", 10)).toBe(50)
    })

    for (const bad of [undefined, "", "abc", "0", "-1", "1.5", "Infinity", "NaN", ["1", "2"]]) {
        it(`${JSON.stringify(bad)} - fallback`, () => {
            expect(toPositiveInt(bad, 7)).toBe(7)
        })
    }
})

describe("escapeRegex",() => {
    it("escapes every regex chars",() => {
        expect(escapeRegex("a.b*c+d?(e)[f]{g}|h^i$j\\k")).toBe("a\\.b\\*c\\+d\\?\\(e\\)\\[f\\]\\{g\\}\\|h\\^i\\$j\\\\k")
    })

    it("the escaped text metch itself and nothing else",() =>{
        const re = new RegExp(escapeRegex("a.b"),"i")
        expect(re.test("A.B")).toBe(true)
        expect(re.test("axb")).toBe(false)
    })
})

describe("readSearch",()=>{
    it("trims",()=>{
        expect(readSearch("   Milk")).toBe("Milk")
    })

    it("keeps at most 100 chars",()=>{
        expect(readSearch("x".repeat(500))).toHaveLength(100)
    })
})