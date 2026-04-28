import { Action, AnyAction, Reducer } from 'redux';
import type { PersistConfig, PersistState, KeyAccessState } from './types';
type PersistPartial = {
    _persist: PersistState;
} | any;
export default function persistReducer<S extends KeyAccessState, A extends Action>(config: PersistConfig<S>, baseReducer: Reducer<S, A>): Reducer<S & PersistPartial, AnyAction>;
export {};
