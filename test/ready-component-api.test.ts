import assert from "node:assert/strict"
import test from "node:test"
import {
  mergeDescriptionIds,
  resolveFieldApi,
} from "../artifacts/ready-source/react/hooks/field-api.ts"
import {
  resolveSingleSelection,
  toSingleSelection,
} from "../artifacts/ready-source/react/components/select/model.ts"
import {
  resolveRootApi,
  attachRootRef,
} from "../artifacts/ready-source/react/hooks/dom-ref.ts"
import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../artifacts/ready-source/system/src/recipe-contract.ts"

test("field API only routes owned behavioral attributes, including explicit false", () => {
  const model = resolveFieldApi(
    {
      name: "workspace",
      required: false,
      disabled: false,
      description: "helper",
      error: "invalid",
      size: "lg",
      className: "external",
      onClick() {},
    },
    { description: "desc", error: "err", empty: "empty" },
    { required: true, invalid: false, ariaDescribedby: "parent desc" },
    true,
  )
  assert.deepEqual(model.behavior, {
    name: "workspace",
    required: false,
    disabled: false,
    invalid: true,
  })
  assert.deepEqual(model.accessibility, {
    required: false,
    describedBy: "parent desc err empty",
  })
  assert.deepEqual(model.text, {
    descriptionId: "desc",
    errorId: "err",
    emptyId: "empty",
    hasDescription: true,
  })
})

test("unprovided values remain unprovided and whitespace descriptions are omitted", () => {
  const model = resolveFieldApi(
    { description: " \t " },
    { description: "desc", error: "err" },
    { required: true, invalid: true },
  )
  assert.deepEqual(model.behavior, {
    name: undefined,
    required: undefined,
    disabled: undefined,
    invalid: true,
  })
  assert.deepEqual(model.accessibility, {
    required: true,
    describedBy: undefined,
  })
  assert.equal(model.text.hasDescription, false)
  assert.equal(mergeDescriptionIds("  a b  ", undefined, false, "b c"), "a b c")
  assert.equal(mergeDescriptionIds("    ", undefined), undefined)
})

test("single selection preserves a pending controlled key separately from visible/serialized value", () => {
  const options = [{ value: "alpha" }]
  assert.deepEqual(resolveSingleSelection("beta", options), {
    requested: "beta",
    primitiveValue: ["beta"],
    visibleValue: "",
  })
  assert.deepEqual(
    resolveSingleSelection("beta", [...options, { value: "beta" }]),
    { requested: "beta", primitiveValue: ["beta"], visibleValue: "beta" },
  )
  assert.deepEqual(resolveSingleSelection("", options), {
    requested: "",
    primitiveValue: [],
    visibleValue: "",
  })
  assert.equal(toSingleSelection([]), "")
  assert.equal(toSingleSelection(["first", "second"]), "first")
})

test("root prop router preserves the wrapper class and excludes primitive state or arbitrary attributes", () => {
  assert.deepEqual(
    resolveRootApi({
      id: "wrapper",
      title: "Title",
      className: " custom ",
      data: {
        testid: "root",
        count: 2,
        visible: false,
        scope: "bad",
        part: "bad",
        state: "bad",
        "rd-theme": "bad",
        BAD: "bad",
        ignored: undefined,
      },
      role: "button",
      onClick() {},
    }),
    {
      attributes: {
        id: "wrapper",
        title: "Title",
        "data-testid": "root",
        "data-count": "2",
        "data-visible": "false",
      },
      className: "rd-component custom",
    },
  )
  assert.deepEqual(resolveRootApi(), {
    attributes: {},
    className: "rd-component",
  })
})
test("root ref attaches to its wrapper and cleans up with null", () => {
  const events = [],
    node = { tagName: "DIV" }
  const dispose = attachRootRef((value) => events.push(value), node)
  assert.deepEqual(events, [node])
  dispose()
  assert.deepEqual(events, [node, null])
  assert.equal(
    attachRootRef((value) => events.push(value), null),
    undefined,
  )
})

test("visual slot classes preserve required CSS hooks without routing behavior attributes", () => {
  const slots = {
    control: { className: " consumer ", role: "button", disabled: true },
    label: { className: "  " },
  }
  assert.equal(
    resolveSlotClass(slots, "control", "rd-control"),
    "rd-control consumer",
  )
  assert.equal(resolveSlotClass(slots, "label", "rd-label"), "rd-label")
  assert.equal(resolveSlotClass(undefined, "control"), undefined)
  assert.equal(
    resolveSlotClass({ control: { className: 42 } }, "control"),
    undefined,
  )
})

test("recipe routes finite visual props without leaking behavior and falls back for unsupported runtime values", () => {
  assert.deepEqual(
    resolveRecipeApi("checkbox", { size: "sm", checked: true, slotProps: {} }),
    {
      "data-rd-recipe": "checkbox",
      "data-rd-size": "sm",
      "data-rd-variant": "solid",
    },
  )
  assert.deepEqual(resolveRecipeApi("dialog", { size: "lg" }), {
    "data-rd-recipe": "dialog",
    "data-rd-size": "lg",
  })
  assert.deepEqual(resolveRecipeApi("select", {}), {
    "data-rd-recipe": "select",
    "data-rd-size": "md",
    "data-rd-variant": "outline",
  })
  assert.deepEqual(resolveRecipeApi("switch", { size: "xl" }), {
    "data-rd-recipe": "switch",
    "data-rd-size": "md",
  })
})
