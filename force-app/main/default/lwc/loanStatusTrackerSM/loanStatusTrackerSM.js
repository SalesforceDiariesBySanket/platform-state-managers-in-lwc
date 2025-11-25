import { LightningElement } from 'lwc';
import loanAppStateManager from 'c/loanAppStateManagerRecord';
import { registerRefreshHandler, unregisterRefreshHandler } from "lightning/refresh";

export default class LoanStatusTrackerSM extends LightningElement {
    state = loanAppStateManager(); // Access singleton instance
    refreshHandlerID;

    connectedCallback() {
        this.refreshHandlerID = registerRefreshHandler(this, this.refreshHandler);
        console.log('Loan Status Tracker SM connected to state manager');
    }

    disconnectedCallback() {
        unregisterRefreshHandler(this.refreshHandlerID);
    }

    refreshHandler() {
        this.state = loanAppStateManager();
        console.log('Loan Status Tracker SM refreshed state:', this.state);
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

    get hasActiveApplication() {
        if (!this.stateManagerRecord || this.isLoading) return false;
        return !!this.recordData?.id;
    }

    get applicationStatus() {
        if (!this.stateManagerRecord) return undefined;
        // If recordId exists in state, it means the record has been submitted
        const recordId = this.recordData?.id;
        if (recordId) return 'Submitted';
        return this.fields['Status__c']?.value || 'Draft';
    }

    get applicationId() {
        if (!this.stateManagerRecord) return 'N/A';
        return this.recordData?.id || 'N/A';
    }

    get lastModified() {
        if (!this.stateManagerRecord || this.isLoading) return 'N/A';
        const lastModifiedDate = this.fields['LastModifiedDate']?.value;
        if (!lastModifiedDate) return 'N/A';
        
        try {
            const date = new Date(lastModifiedDate);
            return date.toLocaleString();
        } catch (error) {
            return lastModifiedDate;
        }
    }

    get statusMessage() {
        const status = this.applicationStatus;
        // Access computed value - atoms have .value property
        const isCompleteAtom = this.stateManagerRecord?.isApplicationComplete;
        const isComplete = isCompleteAtom?.value;
        
        switch(status) {
            case 'Draft':
                return isComplete ? 'Application ready to submit' : 'Application in progress';
            case 'Submitted':
                return 'Application submitted for review';
            case 'Approved':
                return 'Congratulations! Your loan was approved';
            case 'Rejected':
                return 'Application was not approved';
            default:
                return 'No active application';
        }
    }

    get statusIcon() {
        const status = this.applicationStatus;
        switch(status) {
            case 'Draft': return 'standard:task';
            case 'Submitted': return 'standard:waitlist';
            case 'Approved': return 'standard:success';
            case 'Rejected': return 'standard:error';
            default: return 'standard:record';
        }
    }

    get statusVariant() {
        const status = this.applicationStatus;
        switch(status) {
            case 'Draft':
                return 'warning';
            case 'Submitted':
                return 'info';
            case 'Approved':
                return 'success';
            case 'Rejected':
                return 'error';
            default:
                return 'neutral';
        }
    }

    get progressSteps() {
        if (!this.stateManagerRecord) return [];

        const firstName = this.fields['First_Name__c']?.value || '';
        const lastName = this.fields['Last_Name__c']?.value || '';
        const employerName = this.fields['Employer_Name__c']?.value || '';
        const jobTitle = this.fields['Job_Title__c']?.value || '';
        const annualIncome = this.fields['Annual_Income__c']?.value || '';
        // If recordId exists, it means submitted
        const recordId = this.recordData?.id;
        const isSubmitted = recordId || ['Submitted', 'Approved', 'Rejected'].includes(this.applicationStatus);

        const steps = [
            {
                number: 1,
                label: 'Personal Information',
                completed: isSubmitted || !!(firstName || lastName),
                current: false
            },
            {
                number: 2,
                label: 'Employment Details',
                completed: isSubmitted || !!(employerName || jobTitle),
                current: false
            },
            {
                number: 3,
                label: 'Financial Information',
                completed: isSubmitted || !!annualIncome,
                current: false
            },
            {
                number: 4,
                label: 'Loan Details',
                completed: isSubmitted,
                current: false
            },
            {
                number: 5,
                label: 'Submit Application',
                completed: isSubmitted,
                current: false
            }
        ];

        // Add computed properties for template
        return steps.map((step, index) => ({
            ...step,
            showConnector: index > 0,
            circleClass: `step-circle${step.completed ? ' completed' : ''}${step.current ? ' current' : ''}`
        }));
    }
}
