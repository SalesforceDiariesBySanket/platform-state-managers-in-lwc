import { LightningElement } from 'lwc';
import loanAppStateManager from 'c/loanAppStateManagerRecord';
import { registerRefreshHandler, unregisterRefreshHandler } from "lightning/refresh";

export default class LoanApplicationSummarySM extends LightningElement {
    state = loanAppStateManager(); // Access singleton instance
    refreshHandlerID;

    connectedCallback() {
        this.refreshHandlerID = registerRefreshHandler(this, this.refreshHandler);
        console.log('Loan Application Summary SM connected to state manager');
    }

    disconnectedCallback() {
        unregisterRefreshHandler(this.refreshHandlerID);
    }

    refreshHandler() {
        this.state = loanAppStateManager();
        console.log('Loan Application Summary SM refreshed state LoanApplicationSummarySM:', this.state);
    }
    
    get stateManagerRecord() {
        // State manager is now a true singleton - returns same instance
        return this.state?.value;
    }

    get applicationRecord() {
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

    get recordId() {
        if (this.isLoading) return 'Loading...';
        return this.recordData?.id || 'Not provided';
    }

    get applicantName() {
        const firstName = this.fields['First_Name__c']?.value || '';
        const lastName = this.fields['Last_Name__c']?.value || '';
        return firstName && lastName ? `${firstName} ${lastName}` : 'Not provided';
    }

    get email() {
        return this.fields['Email__c']?.value || 'Not provided';
    }

    get phone() {
        return this.fields['Phone__c']?.value || 'Not provided';
    }

    get loanAmount() {
        const amount = this.fields['Loan_Amount__c']?.value;
        return amount ? `$${amount.toLocaleString()}` : '$0';
    }

    get monthlyPayment() {
        // Access computed value - atoms have .value property
        const monthlyPaymentAtom = this.stateManagerRecord?.monthlyPayment;
        const payment = monthlyPaymentAtom?.value;
        return payment ? `$${payment.toFixed(2)}` : '$0';
    }

    get totalAssets() {
        // Access computed value - atoms have .value property
        const totalAssetsAtom = this.stateManagerRecord?.totalAssets;
        const assets = totalAssetsAtom?.value;
        return assets ? `$${assets.toLocaleString()}` : '$0';
    }

    get debtToIncomeRatio() {
        // Access computed value - atoms have .value property
        const debtToIncomeAtom = this.stateManagerRecord?.debtToIncomeRatio;
        const ratio = debtToIncomeAtom?.value;
        return ratio ? `${ratio.toFixed(1)}%` : '0%';
    }

    get applicationStatus() {
        // If recordId exists in state, it means the record has been submitted
        const recordId = this.recordData?.id;
        if (recordId) return 'Submitted';
        return this.fields['Status__c']?.value || 'Draft';
    }

    get completionPercentage() {
        // If recordId exists, it means the record has been submitted - show 100%
        const recordId = this.recordData?.id;
        if (recordId) return 100;
        // Access computed value - atoms have .value property
        const isCompleteAtom = this.stateManagerRecord?.isApplicationComplete;
        const isComplete = isCompleteAtom?.value;
        return isComplete ? 100 : 0;
    }

    get statusVariant() {
        const status = this.applicationStatus;
        switch(status) {
            case 'Draft': return 'warning';
            case 'Submitted': return 'info';
            case 'Approved': return 'success';
            case 'Rejected': return 'error';
            default: return 'neutral';
        }
    }
}
