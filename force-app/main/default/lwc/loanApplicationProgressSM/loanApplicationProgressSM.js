import { LightningElement } from 'lwc';
import loanAppStateManager from 'c/loanAppStateManagerRecord';
import { registerRefreshHandler, unregisterRefreshHandler } from "lightning/refresh";
export default class LoanApplicationProgressSM extends LightningElement {
    state = loanAppStateManager(); // Store state as component property for reactivity
    totalSteps = 4;
    refreshHandlerID;
    connectedCallback() {
        this.refreshHandlerID = registerRefreshHandler(this, this.refreshHandler);
        console.log('Loan Application Progress SM connected to state manager');
        // if the component runs in an org with Lightning Locker instead of Lightning Web Security (LWS), use
        // this.refreshHandlerID = registerRefreshHandler(this.template.host, this.refreshHandler.bind(this));
    }
    disconnectedCallback() {
        unregisterRefreshHandler(this.refreshHandlerID);
    }
    refreshHandler() {
        this.state = loanAppStateManager();
        //this.steps = JSON.parse(JSON.stringify(this.steps)); // Force reactivity
        console.log('Loan Application Progress SM refreshed state:', this.state);
    }

    get stateValue() {
        console.log('Accessing stateValue in Progress SM', this.state?.value);
        // Access the wrapped value from defineState
        return this.state?.value;
    }

    get currentStep() {
        // Access the atom's .value property to get the actual primitive value
        // Atoms in @lwc/state have a .value property that holds the actual data
        const atom = this.stateValue?.currentStep;
        console.log('Current Step Atom Value:', atom);
        return this.stateValue?.currentStep || 1;
    }

    steps = [
        { label: 'Personal Info', value: 'step-1' },
        { label: 'Employment', value: 'step-2' },
        { label: 'Financial', value: 'step-3' },
        { label: 'Review', value: 'step-4' }
    ];

    get currentStepValue() {
        console.log('Current Step Value:', `step-${this.currentStep}`);
        return `step-${this.currentStep}`;
    }

    get completionPercentage() {
        const currentStep = this.currentStep;
        return Math.round((currentStep / this.totalSteps) * 100);
    }
}
