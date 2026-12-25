/* eslint-disable @typescript-eslint/no-explicit-any */
import test from 'ava'
import Module from 'module'

// react is not a dependency of this package, so provide the only export PersistGate needs
const moduleWithLoad = Module as any
const originalLoad = moduleWithLoad._load
moduleWithLoad._load = function (request: string, ...args: any[]) {
  if (request === 'react') {
    return { PureComponent: class { constructor(public props: any) {} } }
  }
  return originalLoad.call(this, request, ...args)
}
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { PersistGate } = require('../src/integration/react')

const mountGate = async (onBeforeLift: () => unknown) => {
  const persistor = {
    getState: () => ({ registry: [], bootstrapped: true }),
    subscribe: () => () => {},
  }
  const gate = new PersistGate({ persistor, onBeforeLift })
  gate.setState = (next: any) => Object.assign(gate.state, next)
  gate.componentDidMount()
  await new Promise(resolve => setImmediate(resolve))
  return gate
}

test('PersistGate lifts after onBeforeLift', async t => {
  const gate = await mountGate(() => {})
  t.true(gate.state.bootstrapped)
})

test('PersistGate lifts when onBeforeLift rejects', async t => {
  const gate = await mountGate(() => Promise.reject(new Error('async')))
  t.true(gate.state.bootstrapped)
})

test('PersistGate lifts when onBeforeLift throws synchronously', async t => {
  const gate = await mountGate(() => {
    throw new Error('sync')
  })
  t.true(gate.state.bootstrapped)
})
