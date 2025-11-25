import { LightningElement } from 'lwc';
import loanAppStateManager from 'c/loanAppStateManagerRecord';
import { registerRefreshHandler, unregisterRefreshHandler } from "lightning/refresh";

export default class EmploymentInfoStepSM extends LightningElement {
    state = loanAppStateManager(); // Access singleton instance
    refreshHandlerID;

    connectedCallback() {
        this.refreshHandlerID = registerRefreshHandler(this, this.refreshHandler);
        console.log('Employment Info Step SM connected to state manager');
    }

    disconnectedCallback() {
        unregisterRefreshHandler(this.refreshHandlerID);
    }

    refreshHandler() {
        this.state = loanAppStateManager();
        console.log('Employment Info Step SM refreshed state:', this.state);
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

    get employerName() {
        if (this.isLoading) return '';
        return this.fields['Employer_Name__c']?.value || '';
    }

    get jobTitle() {
        return this.fields['Job_Title__c']?.value || '';
    }

    get employmentType() {
        return this.fields['Employment_Type__c']?.value || 'full-time';
    }

    get monthlyIncome() {
        return this.fields['Monthly_Income__c']?.value || '';
    }

    get yearsEmployed() {
        return this.fields['Years_Employed__c']?.value || '';
    }

    get employerPhone() {
        return this.fields['Employer_Phone__c']?.value || '';
    }
}
