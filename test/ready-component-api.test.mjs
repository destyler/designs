import assert from 'node:assert/strict'
import test from 'node:test'
import { mergeDescriptionIds, resolveFieldApi, resolveSingleSelection, toSingleSelection } from '../packages/ready/component-api.ts'

test('field API only routes owned behavioral attributes, including explicit false', () => {
  const model = resolveFieldApi(
    {name:'workspace', required:false, disabled:false, description:'helper', error:'invalid', size:'lg', className:'external', onClick(){}},
    {description:'desc', error:'err', empty:'empty'},
    {required:true, invalid:false, ariaDescribedby:'parent desc'},
    true,
  )
  assert.deepEqual(model.behavior, {name:'workspace', required:false, disabled:false, invalid:true})
  assert.deepEqual(model.accessibility, {required:false, describedBy:'parent desc err empty'})
  assert.deepEqual(model.text, {descriptionId:'desc', errorId:'err', emptyId:'empty', hasDescription:true})
})

test('unprovided values remain unprovided and whitespace descriptions are omitted', () => {
  const model = resolveFieldApi({description:' \t '}, {description:'desc',error:'err'}, {required:true,invalid:true})
  assert.deepEqual(model.behavior, {name:undefined, required:undefined, disabled:undefined, invalid:true})
  assert.deepEqual(model.accessibility, {required:true, describedBy:undefined})
  assert.equal(model.text.hasDescription,false)
  assert.equal(mergeDescriptionIds('  a b  ',undefined,false,'b c'),'a b c')
  assert.equal(mergeDescriptionIds('    ',undefined),undefined)
})

test('single selection preserves a pending controlled key separately from visible/serialized value', () => {
  const options = [{value:'alpha'}]
  assert.deepEqual(resolveSingleSelection('beta',options),{requested:'beta',primitiveValue:['beta'],visibleValue:''})
  assert.deepEqual(resolveSingleSelection('beta',[...options,{value:'beta'}]),{requested:'beta',primitiveValue:['beta'],visibleValue:'beta'})
  assert.deepEqual(resolveSingleSelection('',options),{requested:'',primitiveValue:[],visibleValue:''})
  assert.equal(toSingleSelection([]),'')
  assert.equal(toSingleSelection(['first','second']),'first')
})
