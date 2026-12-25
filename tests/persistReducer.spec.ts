import test from 'ava'
import sinon from 'sinon'

import persistReducer from '../src/persistReducer'
import createMemoryStorage from './utils/createMemoryStorage'
import { PERSIST } from '../src/constants'
import sleep from './utils/sleep'

const reducer = () => ({})
const config = {
  key: 'persist-reducer-test',
  version: 1,
  storage: createMemoryStorage()
}

test('persistedReducer does not automatically set _persist state', t => {
  const persistedReducer = persistReducer(config, reducer)
  const state = persistedReducer({}, {type: "UNDEFINED"})
  console.log('state', state)
  t.is(undefined, state._persist)
})

test('persistedReducer does returns versioned, rehydrate tracked _persist state upon PERSIST', t => {
  const persistedReducer = persistReducer(config, reducer)
  const register = sinon.spy()
  const rehydrate = sinon.spy()
  const state = persistedReducer({}, { type: PERSIST, register, rehydrate })
  t.deepEqual({ version: 1, rehydrated: false}, state._persist)
})

test('persistedReducer calls register and rehydrate after PERSIST', async (t) => {
  const persistedReducer = persistReducer(config, reducer)
  const register = sinon.spy()
  const rehydrate = sinon.spy()
  persistedReducer({}, { type: PERSIST, register, rehydrate })
  await sleep(5000)
  t.is(register.callCount, 1)
  t.is(rehydrate.callCount, 1)
})

test('persistedReducer rehydrates immediately when storage is empty', async (t) => {
  const persistedReducer = persistReducer(
    { key: 'empty-storage-test', storage: createMemoryStorage(), timeout: 100 },
    reducer
  )
  const register = sinon.spy()
  const args = await new Promise<any[]>(resolve => {
    persistedReducer({}, { type: PERSIST, register, rehydrate: (...a: any[]) => resolve(a) })
  })
  // err is set only when rehydration was triggered by the timeout
  t.deepEqual(args, ['empty-storage-test', undefined, undefined])
})
