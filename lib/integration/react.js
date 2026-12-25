"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PersistGate = void 0;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const react_1 = require("react");
const logToNative = (message, data) => {
    if (process.env.NODE_ENV !== 'production') {
        if (data) {
            console.log(`[PersistGate] ${message}`, JSON.stringify(data, null, 2));
        }
        else {
            console.log(`[PersistGate] ${message}`);
        }
    }
};
class PersistGate extends react_1.PureComponent {
    constructor() {
        super(...arguments);
        this.state = {
            bootstrapped: false,
        };
        this.handlePersistorState = () => {
            const { persistor } = this.props;
            const persistorState = persistor.getState();
            logToNative('persistor state:', persistorState);
            // Check if we're already bootstrapped
            if (this.state.bootstrapped) {
                logToNative('already bootstrapped, returning');
                return;
            }
            // Check if registry is empty (all reducers have rehydrated)
            const isBootstrapped = persistorState.registry.length === 0;
            logToNative('isBootstrapped:', isBootstrapped);
            if (isBootstrapped) {
                if (this.props.onBeforeLift) {
                    logToNative('calling onBeforeLift');
                    new Promise(resolve => resolve(this.props.onBeforeLift()))
                        .then(() => {
                        logToNative('onBeforeLift completed');
                        this.setState({ bootstrapped: true });
                    })
                        .catch(error => {
                        logToNative('onBeforeLift failed:', error);
                        // Even if onBeforeLift fails, we should still bootstrap
                        this.setState({ bootstrapped: true });
                    });
                }
                else {
                    logToNative('no onBeforeLift, setting bootstrapped to true');
                    this.setState({ bootstrapped: true });
                }
                if (this._unsubscribe) {
                    logToNative('unsubscribing');
                    this._unsubscribe();
                }
            }
        };
    }
    componentDidMount() {
        logToNative('componentDidMount');
        // Force initial check
        this.handlePersistorState();
        // Subscribe to future changes
        this._unsubscribe = this.props.persistor.subscribe(this.handlePersistorState);
    }
    componentWillUnmount() {
        if (this._unsubscribe) {
            logToNative('componentWillUnmount - unsubscribing');
            this._unsubscribe();
        }
    }
    render() {
        if (process.env.NODE_ENV !== 'production') {
            if (typeof this.props.children === 'function' && this.props.loading)
                logToNative('expects either a function child or loading prop, but not both. The loading prop will be ignored.');
        }
        logToNative('render with bootstrapped = ' + this.state.bootstrapped);
        if (typeof this.props.children === 'function') {
            return this.props.children(this.state.bootstrapped);
        }
        return this.state.bootstrapped ? this.props.children : this.props.loading;
    }
}
exports.PersistGate = PersistGate;
PersistGate.defaultProps = {
    children: null,
    loading: null,
};
