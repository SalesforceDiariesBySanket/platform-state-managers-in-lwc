import { LightningElement } from 'lwc';
import loanAppStateManager from 'c/loanAppStateManagerRecord';
import { registerRefreshHandler, unregisterRefreshHandler } from "lightning/refresh";

export default class FinancialInfoStepSM extends LightningElement {
    state = loanAppStateManager(); // Access singleton instance
    refreshHandlerID;

    connectedCallback() {
        this.refreshHandlerID = registerRefreshHandler(this, this.refreshHandler);
        console.log('Financial Info Step SM connected to state manager');
    }

    disconnectedCallback() {
        unregisterRefreshHandler(this.refreshHandlerID);
    }

    refreshHandler() {
        this.state = loanAppStateManager();
        console.log('Financial Info Step SM refreshed state:', this.state);
    }
    
    get stateManagerRecord() {
        // State manager is now a true singleton - returns same instance
        return this.state?.value;
    }

    get applicationRecord() {
        // Helper to access the applicationRecord for updates
        return this.stateManagerRecord?.applicationRecord;
    }

    get isLoading() {
        const status = this.applicationRecord?.status;
        return status === 'loading' || !status;
    }

    get recordData() {
        // Access applicationRecord.data - only available when loaded
        return this.applicationRecord?.data;
    }

    get fields() {
        // Return empty object if still loading or no data
        if (this.isLoading || !this.recordData) {
            return {};
        }
        return this.recordData.fields || {};
    }

    get annualIncome() {
        if (this.isLoading) return 0;
        return this.fields['Annual_Income__c']?.value || 0;
    }

    get otherIncome() {
        return this.fields['Other_Income__c']?.value || 0;
    }

    get monthlyExpenses() {
        return this.fields['Monthly_Expenses__c']?.value || 0;
    }

    get creditScore() {
        return this.fields['Credit_Score__c']?.value || 0;
    }

    get existingDebts() {
        return this.fields['Existing_Debts__c']?.value || 0;
    }

    get checkingBalance() {
        return this.fields['Checking_Balance__c']?.value || 0;
    }

    get savingsBalance() {
        return this.fields['Savings_Balance__c']?.value || 0;
    }

    get investmentsBalance() {
        return this.fields['Investments_Balance__c']?.value || 0;
    }

    get realEstateValue() {
        return this.fields['Real_Estate_Value__c']?.value || 0;
    }
}
