import { LightningElement } from 'lwc';
import loanAppStateManager from 'c/loanAppStateManagerRecord';
import { registerRefreshHandler, unregisterRefreshHandler } from "lightning/refresh";

export default class ReviewSubmitStepSM extends LightningElement {
    state = loanAppStateManager(); // Access singleton instance
    refreshHandlerID;

    connectedCallback() {
        this.refreshHandlerID = registerRefreshHandler(this, this.refreshHandler);
        console.log('Review Submit Step SM connected to state manager');
    }

    disconnectedCallback() {
        unregisterRefreshHandler(this.refreshHandlerID);
    }

    refreshHandler() {
        this.state = loanAppStateManager();
        console.log('Review Submit Step SM refreshed state:', this.state);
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

    get applicantName() {
        if (this.isLoading) return 'Loading...';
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

    get address() {
        const street = this.fields['Street_Address__c']?.value || '';
        const city = this.fields['City__c']?.value || '';
        const state = this.fields['State__c']?.value || '';
        const zipCode = this.fields['ZIP_Code__c']?.value || '';
        return `${street}, ${city}, ${state} ${zipCode}`;
    }

    get employerInfo() {
        const jobTitle = this.fields['Job_Title__c']?.value || '';
        const employerName = this.fields['Employer_Name__c']?.value || '';
        return jobTitle && employerName ? `${jobTitle} at ${employerName}` : 'Not provided';
    }

    get monthlyIncome() {
        const monthlyIncome = this.fields['Monthly_Income__c']?.value;
        return monthlyIncome ? `$${monthlyIncome.toLocaleString()}` : '$0';
    }

    get annualIncome() {
        const annualIncome = this.fields['Annual_Income__c']?.value;
        return annualIncome ? `$${annualIncome.toLocaleString()}` : '$0';
    }

    get creditScore() {
        const creditScore = this.fields['Credit_Score__c']?.value;
        return creditScore ? creditScore : 'Not provided';
    }

    get loanAmount() {
        const amount = this.fields['Loan_Amount__c']?.value;
        return amount ? `$${amount.toLocaleString()}` : '$0';
    }

    get loanPurpose() {
        return this.fields['Loan_Purpose__c']?.value || 'Not provided';
    }

    get loanTerm() {
        return this.fields['Loan_Term__c']?.value || 'Not provided';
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
        return this.fields['Status__c']?.value || 'Draft';
    }

    get statusBadgeVariant() {
        const status = this.applicationStatus;
        switch(status) {
            case 'Submitted': return 'success';
            case 'Approved': return 'success';
            case 'Rejected': return 'error';
            default: return 'default';
        }
    }

    handleSubmit() {
        try {
            if (this.stateManagerRecord) {
                // Use state manager action to update fields
                this.stateManagerRecord.updateRecordFields({
                    'Loan_Application__c.Status__c': 'Submitted'
                });
            }
        } catch (error) {
            console.error('Error submitting application:', error);
        }
    }
}
