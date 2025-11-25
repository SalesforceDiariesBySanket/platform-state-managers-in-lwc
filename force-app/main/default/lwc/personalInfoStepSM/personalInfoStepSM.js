import { LightningElement } from 'lwc';
import loanAppStateManager from 'c/loanAppStateManagerRecord';
import { registerRefreshHandler, unregisterRefreshHandler } from "lightning/refresh";

export default class PersonalInfoStepSM extends LightningElement {
    state = loanAppStateManager(); // Access singleton instance
    refreshHandlerID;

    /*connectedCallback() {
        this.refreshHandlerID = registerRefreshHandler(this, this.refreshHandler);
        console.log('Personal Info Step SM connected to state manager');
    }

    disconnectedCallback() {
        unregisterRefreshHandler(this.refreshHandlerID);
    }

    refreshHandler() {
        this.state = loanAppStateManager();
        console.log('Personal Info Step SM refreshed state:', this.state);
    }*/
    
    get stateManagerRecord() {
        //console.log('Accessing stateManagerRecord in PersonalInfoStepSM',this.state);
        // State manager is now a true singleton - returns same instance
        return this.state?.value;
    }

    get applicationRecord() {
        //console.log('Accessing applicationRecord in PersonalInfoStepSM', this.stateManagerRecord?.applicationRecord);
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

    get firstName() {
        if (this.isLoading) return '';
        return this.fields['First_Name__c']?.value || '';
    }

    get lastName() {
        return this.fields['Last_Name__c']?.value || '';
    }

    get email() {
        return this.fields['Email__c']?.value || '';
    }

    get phone() {
        return this.fields['Phone__c']?.value || '';
    }

    get ssn() {
        return this.fields['SSN__c']?.value || '';
    }

    get dateOfBirth() {
        return this.fields['Date_of_Birth__c']?.value || '';
    }

    get street() {
        return this.fields['Street_Address__c']?.value || '';
    }

    get city() {
        return this.fields['City__c']?.value || '';
    }

    get state() {
        return this.fields['State__c']?.value || '';
    }

    get zipCode() {
        return this.fields['ZIP_Code__c']?.value || '';
    }
}
